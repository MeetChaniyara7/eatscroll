import React from 'react'
import '../styles/skeleton.css'

// grey placeholder shaped like a reel, shown while the feed is loading
const ReelSkeleton = () => {
  return (
    <div className="reel reel-skeleton" aria-label="Loading videos" role="status">
      <div className="reel-skeleton__top">
        <span className="skeleton skeleton-circle" />
        <span className="skeleton skeleton-line skeleton-w-30" />
      </div>
      <div className="reel-skeleton__bottom">
        <span className="skeleton skeleton-line skeleton-title skeleton-w-60" />
        <span className="skeleton skeleton-line skeleton-w-85" />
        <span className="skeleton skeleton-line skeleton-w-40" />
        <span className="skeleton skeleton-pill" />
      </div>
    </div>
  )
}

export default ReelSkeleton
