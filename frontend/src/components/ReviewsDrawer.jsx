import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { getReviews, saveReview, deleteReview } from '../api/review'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { timeAgo } from '../utils/timeAgo'
import StarRating from './StarRating'
import '../styles/comments-drawer.css' // same sliding panel as the comments
import '../styles/reviews-drawer.css'

const MAX_REVIEW_LENGTH = 300

// panel that slides up with the ratings & reviews of one dish
// Props:
// - foodId: which dish
// - onClose: called when the panel should close
// - onRatingChange({ averageRating, ratingsCount }): tells the reel the new average
const ReviewsDrawer = ({ foodId, onClose, onRatingChange }) => {
  const { account, role } = useAuth()
  const [ reviews, setReviews ] = useState([])
  const [ summary, setSummary ] = useState({ averageRating: 0, ratingsCount: 0 })
  const [ isLoading, setIsLoading ] = useState(true)
  const [ rating, setRating ] = useState(0)        // stars picked in the form
  const [ text, setText ] = useState('')
  const [ hasMyReview, setHasMyReview ] = useState(false)
  const [ isSaving, setIsSaving ] = useState(false)

  // load the reviews when the drawer opens; fill the form with your own review if you wrote one
  useEffect(() => {
    getReviews(foodId)
      .then(response => {
        setReviews(response.data.reviews)
        setSummary({ averageRating: response.data.averageRating, ratingsCount: response.data.ratingsCount })
        if (response.data.myReview) {
          setRating(response.data.myReview.rating)
          setText(response.data.myReview.text || '')
          setHasMyReview(true)
        }
      })
      .catch(err => toast.error(getErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }, [ foodId ])

  // close with the Escape key
  useEffect(() => {
    const handleKey = (e) => { if (e.key === "Escape") onClose() }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [ onClose ])

  // the backend sends the new average after every change: show it here and on the reel
  const updateSummary = (data) => {
    const newSummary = { averageRating: data.averageRating, ratingsCount: data.ratingsCount }
    setSummary(newSummary)
    onRatingChange(newSummary)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (rating === 0) {
      toast.error("Tap a star to rate")
      return
    }

    setIsSaving(true)
    try {
      const response = await saveReview(foodId, rating, text)
      const myReview = response.data.review
      // put my review on top (and remove the old version of it)
      setReviews((prev) => [ myReview, ...prev.filter((r) => r._id !== myReview._id) ])
      setHasMyReview(true)
      updateSummary(response.data)
      toast.success(response.data.message)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    try {
      const response = await deleteReview(foodId)
      setReviews((prev) => prev.filter((r) => r.user?._id !== account?._id))
      setHasMyReview(false)
      setRating(0)
      setText('')
      updateSummary(response.data)
      toast.success(response.data.message)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  return (
    <div className="comments-backdrop" onClick={onClose}>
      {/* stopPropagation: clicking inside the panel should not close it */}
      <div className="comments-drawer" role="dialog" aria-modal="true" aria-label="Ratings and reviews" onClick={(e) => e.stopPropagation()}>
        <div className="comments-drawer__handle" aria-hidden="true" />
        <header className="comments-drawer__header">
          <h2>Ratings & reviews</h2>
          <button type="button" className="comments-drawer__close" onClick={onClose} aria-label="Close reviews">✕</button>
        </header>

        {/* big average at the top */}
        <div className="reviews-summary">
          <span className="reviews-summary__number">{summary.ratingsCount > 0 ? summary.averageRating.toFixed(1) : "–"}</span>
          <div>
            <StarRating value={summary.averageRating} />
            <p className="reviews-summary__count">
              {summary.ratingsCount === 0 ? "No ratings yet" : summary.ratingsCount + (summary.ratingsCount === 1 ? " rating" : " ratings")}
            </p>
          </div>
        </div>

        {/* only users can rate */}
        {role === "user" && (
          <form className="review-form" onSubmit={handleSubmit}>
            <StarRating value={rating} onChange={setRating} />
            <textarea
              placeholder="What did you like? (optional)"
              value={text}
              maxLength={MAX_REVIEW_LENGTH}
              rows={2}
              onChange={(e) => setText(e.target.value)}
              aria-label="Write a review"
            />
            <div className="review-form__buttons">
              <button type="submit" className="btn btn-primary" disabled={isSaving}>
                {isSaving ? "Saving..." : (hasMyReview ? "Update review" : "Post review")}
              </button>
              {hasMyReview && (
                <button type="button" className="btn btn-outline" onClick={handleDelete}>Delete</button>
              )}
            </div>
          </form>
        )}

        <div className="comments-drawer__list">
          {isLoading && <p className="comments-drawer__info">Loading reviews...</p>}

          {!isLoading && reviews.length === 0 && (
            <p className="comments-drawer__info">No reviews yet. Tried it? Be the first to rate it!</p>
          )}

          {reviews.map((review) => (
            <div key={review._id} className="comment">
              <span className="comment__avatar" aria-hidden="true">
                {review.user?.avatar
                  ? <img src={review.user.avatar} alt="" />
                  : review.user?.fullName?.charAt(0).toUpperCase()}
              </span>
              <div className="comment__body">
                <p className="comment__meta">
                  <strong>{review.user?.fullName || "Deleted user"}</strong>
                  <span>{timeAgo(review.updatedAt)}</span>
                </p>
                <StarRating value={review.rating} />
                {review.text && <p className="comment__text">{review.text}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default ReviewsDrawer
