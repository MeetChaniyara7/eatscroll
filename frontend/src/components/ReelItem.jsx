import React, { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import CommentsDrawer from './CommentsDrawer'
import ReviewsDrawer from './ReviewsDrawer'
import ReportDialog from './ReportDialog'
import toast from 'react-hot-toast'
import { recordView } from '../api/food'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

// a view is counted after this many seconds of watching
const SECONDS_FOR_A_VIEW = 3

// descriptions longer than this get a "...more" button
const SHORT_DESCRIPTION_LENGTH = 80

// one full-screen food video in the feed
// Props:
// - item: { _id, name, video, description, price, category, likeCount, savesCount, isLiked, isSaved, foodPartner: { _id, name } }
// - isMuted / onToggleMute: sound on or off (shared by all reels)
// - onLike / onSave: called with the item
// - videoRef: lets ReelFeed play / pause this video when it is on screen
const ReelItem = ({ item, isMuted, onToggleMute, onLike, onSave, videoRef }) => {
  const [ progress, setProgress ] = useState(0)           // 0 to 100 (%)
  const [ showHeart, setShowHeart ] = useState(false)     // big heart after double tap
  const [ showSoundIcon, setShowSoundIcon ] = useState(false)
  const [ isExpanded, setIsExpanded ] = useState(false)   // full description shown?
  const [ isCommentsOpen, setIsCommentsOpen ] = useState(false)
  const [ commentsCount, setCommentsCount ] = useState(item.commentsCount ?? 0)
  const [ isReviewsOpen, setIsReviewsOpen ] = useState(false)
  const [ isReportOpen, setIsReportOpen ] = useState(false)
  // average stars + how many ratings (changes when the user rates in the reviews panel)
  const [ rating, setRating ] = useState({ averageRating: item.averageRating ?? 0, ratingsCount: item.ratingsCount ?? 0 })

  const lastTapTime = useRef(0)
  const singleTapTimer = useRef(null)
  const hasCountedView = useRef(false) // count only one view per reel

  const { role } = useAuth()
  const { addToCart } = useCart()

  // only users can order, and only dishes that have a price
  const canAddToCart = role === "user" && item.price != null && item.foodPartner

  const handleAddToCart = () => {
    const added = addToCart(item)
    if (added) toast.success(item.name + " added to cart")
  }

  // one tap = mute / unmute, two quick taps = like
  const handleVideoTap = () => {
    const now = Date.now()

    if (now - lastTapTime.current < 300) {
      // second tap within 300ms -> double tap
      clearTimeout(singleTapTimer.current)
      lastTapTime.current = 0
      handleDoubleTap()
    } else {
      // wait a little to see if a second tap comes
      lastTapTime.current = now
      singleTapTimer.current = setTimeout(() => {
        onToggleMute()
        setShowSoundIcon(true)
        setTimeout(() => setShowSoundIcon(false), 700)
      }, 300)
    }
  }

  const handleDoubleTap = () => {
    if (!onLike) return

    setShowHeart(true)
    setTimeout(() => setShowHeart(false), 800)

    // double tap only likes (like Instagram), it never unlikes
    if (!item.isLiked) onLike(item)
  }

  const handleTimeUpdate = (e) => {
    const video = e.target
    if (video.duration) setProgress((video.currentTime / video.duration) * 100)

    // after 3 seconds of watching, count one view (once per reel)
    if (!hasCountedView.current && video.currentTime >= SECONDS_FOR_A_VIEW) {
      hasCountedView.current = true
      recordView(item._id).catch(() => { /* a missed view is not worth bothering the user */ })
    }
  }

  const isLongDescription = item.description && item.description.length > SHORT_DESCRIPTION_LENGTH

  return (
    <section className="reel" role="listitem">
      <video
        ref={videoRef}
        className="reel-video"
        src={item.video}
        muted={isMuted}
        playsInline
        loop
        preload="metadata"
        onClick={handleVideoTap}
        onTimeUpdate={handleTimeUpdate}
      />

      {/* big heart that pops up after a double tap */}
      {showHeart && (
        <svg className="reel-heart-pop" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 22l7.8-8.6 1-1a5.5 5.5 0 0 0 0-7.8z" />
        </svg>
      )}

      {/* sound on / off icon that shows for a moment after a tap */}
      {showSoundIcon && (
        <div className="reel-sound-pop" aria-hidden="true">
          {isMuted ? "🔇" : "🔊"}
        </div>
      )}

      <div className="reel-overlay">
        <div className="reel-overlay-gradient" aria-hidden="true" />

        {/* top: restaurant avatar and name */}
        {item.foodPartner && (
          <div className="reel-top">
            <Link to={"/food-partner/" + item.foodPartner._id} className="reel-store">
              <span className="reel-store-avatar" aria-hidden="true">
                {/* store photo, or the first letter of the name */}
                {item.foodPartner.avatar ? <img src={item.foodPartner.avatar} alt="" /> : item.foodPartner.name?.charAt(0).toUpperCase()}
              </span>
              <span className="reel-store-name">{item.foodPartner.name}</span>
            </Link>
            <button type="button" className="reel-mute" onClick={onToggleMute} aria-label={isMuted ? "Turn sound on" : "Turn sound off"}>
              {isMuted ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="m23 9-6 6M17 9l6 6" /></svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" /></svg>
              )}
            </button>
          </div>
        )}

        {/* right side: like and save buttons */}
        <div className="reel-actions">
          <div className="reel-action-group">
            <button
              onClick={onLike ? () => onLike(item) : undefined}
              className={`reel-action ${item.isLiked ? 'is-liked' : ''}`}
              aria-label={item.isLiked ? 'Unlike' : 'Like'}
            >
              {/* heart is filled when the user has liked this food */}
              <svg width="24" height="24" viewBox="0 0 24 24" fill={item.isLiked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 22l7.8-8.6 1-1a5.5 5.5 0 0 0 0-7.8z" />
              </svg>
            </button>
            <div className="reel-action__count">{item.likeCount ?? 0}</div>
          </div>

          <div className="reel-action-group">
            <button
              className={`reel-action ${item.isSaved ? 'is-saved' : ''}`}
              onClick={onSave ? () => onSave(item) : undefined}
              aria-label={item.isSaved ? 'Remove bookmark' : 'Bookmark'}
            >
              {/* bookmark is filled when the user has saved this food */}
              <svg width="24" height="24" viewBox="0 0 24 24" fill={item.isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
              </svg>
            </button>
            <div className="reel-action__count">{item.savesCount ?? 0}</div>
          </div>

          <div className="reel-action-group">
            <button className="reel-action" onClick={() => setIsCommentsOpen(true)} aria-label="Comments">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
              </svg>
            </button>
            <div className="reel-action__count">{commentsCount}</div>
          </div>

          {/* report: only users can report videos */}
          {role === "user" && (
            <div className="reel-action-group">
              <button className="reel-action reel-action--small" onClick={() => setIsReportOpen(true)} aria-label="Report video">
                {/* flag icon */}
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 22V4a1 1 0 0 1 1-1h12l-2 4 2 4H5" />
                </svg>
              </button>
            </div>
          )}
        </div>

        {/* bottom: dish name, price, description, visit store */}
        <div className="reel-content">
          <div className="reel-title-row">
            {item.isVeg != null && (
              <span className={`veg-mark ${item.isVeg ? 'is-veg' : 'is-nonveg'}`} title={item.isVeg ? 'Veg' : 'Non-veg'} aria-label={item.isVeg ? 'Veg' : 'Non-veg'} />
            )}
            <h2 className="reel-name">{item.name}</h2>
            {item.price != null && <span className="reel-price">₹{item.price}</span>}
          </div>

          <div className="reel-tags-row">
            {item.category && <span className="reel-category">{item.category}</span>}
            {/* "★ 4.3 (12)" opens the ratings & reviews panel */}
            <button type="button" className="reel-rating" onClick={() => setIsReviewsOpen(true)} aria-label={rating.ratingsCount > 0 ? "Rated " + rating.averageRating + " out of 5, see reviews" : "Rate this dish"}>
              ★ {rating.ratingsCount > 0 ? rating.averageRating.toFixed(1) + " (" + rating.ratingsCount + ")" : "Rate"}
            </button>
          </div>

          {item.description && (
            <p className={`reel-description ${isExpanded ? 'is-expanded' : ''}`}>
              {item.description}
            </p>
          )}
          {isLongDescription && (
            <button type="button" className="reel-more" onClick={() => setIsExpanded(!isExpanded)}>
              {isExpanded ? "less" : "...more"}
            </button>
          )}

          <div className="reel-buttons">
            {item.foodPartner && (
              <Link className="reel-btn" to={"/food-partner/" + item.foodPartner._id} aria-label={"Visit " + item.foodPartner.name}>Visit store</Link>
            )}
            {canAddToCart && (
              <button type="button" className="reel-btn reel-btn--cart" onClick={handleAddToCart}>Add to cart</button>
            )}
          </div>
        </div>
      </div>

      {isCommentsOpen && (
        <CommentsDrawer
          foodId={item._id}
          onClose={() => setIsCommentsOpen(false)}
          onCountChange={(change) => setCommentsCount((count) => count + change)}
        />
      )}

      {isReportOpen && (
        <ReportDialog foodId={item._id} onClose={() => setIsReportOpen(false)} />
      )}

      {isReviewsOpen && (
        <ReviewsDrawer
          foodId={item._id}
          onClose={() => setIsReviewsOpen(false)}
          onRatingChange={setRating}
        />
      )}

      {/* thin bar showing how much of the video has played */}
      <div className="reel-progress" aria-hidden="true">
        <div className="reel-progress-fill" style={{ width: progress + "%" }} />
      </div>
    </section>
  )
}

export default ReelItem
