import React, { useEffect, useRef, useState } from 'react'
import ReelItem from './ReelItem'
import ReelSkeleton from './ReelSkeleton'
import EmptyState from './EmptyState'

// Reusable feed for vertical reels
// Props:
// - items: Array of video items (see ReelItem.jsx)
// - onLike: (item) => void | Promise<void>
// - onSave: (item) => void | Promise<void>
// - isLoading: show a skeleton while the videos are loading
// - emptyTitle, emptyMessage, emptyAction ({ to, label }): shown when there are no videos
// - onEndReached: called when the user gets close to the last video (load the next page)
// - isLoadingMore: show a spinner at the end while the next page loads
const ReelFeed = ({ items = [], onLike, onSave, isLoading = false, emptyTitle = 'No videos yet', emptyMessage = '', emptyAction, onEndReached, isLoadingMore = false }) => {
  const videoRefs = useRef(new Map())
  const feedRef = useRef(null)       // the scrolling box
  const endMarkerRef = useRef(null)  // invisible line after the last video
  // videos start muted (browsers only autoplay muted videos), one tap turns sound on for all
  const [ isMuted, setIsMuted ] = useState(true)

  // play the video that is on screen, pause the others
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target
          if (!(video instanceof HTMLVideoElement)) return
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            video.play().catch(() => { /* ignore autoplay errors */ })
          } else {
            video.pause()
          }
        })
      },
      { threshold: [0, 0.25, 0.6, 0.9, 1] }
    )

    videoRefs.current.forEach((vid) => observer.observe(vid))
    return () => observer.disconnect()
  }, [items])

  // infinite scroll: when the end marker comes within one screen of view, ask for more videos
  useEffect(() => {
    if (!onEndReached || !endMarkerRef.current) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[ 0 ].isIntersecting) onEndReached()
      },
      // root = the scrolling feed; the bottom margin of 100% starts loading one screen early
      { root: feedRef.current, rootMargin: "0px 0px 100% 0px" }
    )

    observer.observe(endMarkerRef.current)
    return () => observer.disconnect()
  }, [ onEndReached, items ])

  const setVideoRef = (id) => (el) => {
    if (!el) { videoRefs.current.delete(id); return }
    videoRefs.current.set(id, el)
  }

  return (
    <div className="reels-page">
      <div className="reels-feed" role="list" ref={feedRef}>
        {isLoading && <ReelSkeleton />}

        {!isLoading && items.length === 0 && (
          <div className="reels-empty">
            <EmptyState title={emptyTitle} message={emptyMessage} action={emptyAction} />
          </div>
        )}

        {!isLoading && items.map((item) => (
          <ReelItem
            key={item._id}
            item={item}
            isMuted={isMuted}
            onToggleMute={() => setIsMuted(!isMuted)}
            onLike={onLike}
            onSave={onSave}
            videoRef={setVideoRef(item._id)}
          />
        ))}

        {/* when this marker is near the screen, the next page is loaded */}
        {!isLoading && items.length > 0 && <div ref={endMarkerRef} className="reels-end-marker" aria-hidden="true" />}

        {isLoadingMore && (
          <div className="reels-loading-more" role="status">
            <span className="spinner" aria-hidden="true" /> Loading more dishes...
          </div>
        )}
      </div>
    </div>
  )
}

export default ReelFeed
