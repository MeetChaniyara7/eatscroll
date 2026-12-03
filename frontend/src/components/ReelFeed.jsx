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
const ReelFeed = ({ items = [], onLike, onSave, isLoading = false, emptyTitle = 'No videos yet', emptyMessage = '', emptyAction }) => {
  const videoRefs = useRef(new Map())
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

  const setVideoRef = (id) => (el) => {
    if (!el) { videoRefs.current.delete(id); return }
    videoRefs.current.set(id, el)
  }

  return (
    <div className="reels-page">
      <div className="reels-feed" role="list">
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
      </div>
    </div>
  )
}

export default ReelFeed
