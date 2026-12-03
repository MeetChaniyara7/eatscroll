import React from 'react'
import ReelFeed from './ReelFeed'
import '../styles/food-grid.css'
import '../styles/reels.css'

// full-screen reels that start from the tapped dish, with a Back button
// Props:
// - foods: the whole list
// - startIndex: which dish to show first
// - onClose: go back to the grid
// - onLike / onSave: same as <ReelFeed />
const ReelViewer = ({ foods, startIndex, onClose, onLike, onSave }) => {
  // put the tapped dish first, then the ones after it, then the ones before it
  const reelsFromHere = [ ...foods.slice(startIndex), ...foods.slice(0, startIndex) ]

  return (
    <div className="reel-viewer">
      <button type="button" className="reel-viewer__close" onClick={onClose} aria-label="Back">
        ← Back
      </button>
      <ReelFeed items={reelsFromHere} onLike={onLike} onSave={onSave} />
    </div>
  )
}

export default ReelViewer
