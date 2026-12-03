import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { getComments, addComment, deleteComment } from '../api/comment'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { timeAgo } from '../utils/timeAgo'
import '../styles/comments-drawer.css'

const MAX_COMMENT_LENGTH = 300

// panel that slides up from the bottom with the comments of one food
// Props:
// - foodId: which food's comments to show
// - onClose: called when the panel should close
// - onCountChange(+1 or -1): tells the reel the comment count changed
const CommentsDrawer = ({ foodId, onClose, onCountChange }) => {
  const { account } = useAuth()
  const [ comments, setComments ] = useState([])
  const [ isLoading, setIsLoading ] = useState(true)
  const [ text, setText ] = useState('')
  const [ isSending, setIsSending ] = useState(false)

  // load the comments when the drawer opens
  useEffect(() => {
    getComments(foodId)
      .then(response => setComments(response.data.comments))
      .catch(err => toast.error(getErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }, [ foodId ])

  // close with the Escape key
  useEffect(() => {
    const handleKey = (e) => { if (e.key === "Escape") onClose() }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [ onClose ])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!text.trim()) return

    setIsSending(true)
    try {
      const response = await addComment(foodId, text)
      setComments((prev) => [ response.data.comment, ...prev ]) // newest on top
      setText('')
      onCountChange(1)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setIsSending(false)
    }
  }

  const handleDelete = async (commentId) => {
    try {
      await deleteComment(commentId)
      setComments((prev) => prev.filter((c) => c._id !== commentId))
      onCountChange(-1)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  return (
    <div className="comments-backdrop" onClick={onClose}>
      {/* stopPropagation: clicking inside the panel should not close it */}
      <div className="comments-drawer" role="dialog" aria-modal="true" aria-label="Comments" onClick={(e) => e.stopPropagation()}>
        <div className="comments-drawer__handle" aria-hidden="true" />
        <header className="comments-drawer__header">
          <h2>Comments</h2>
          <button type="button" className="comments-drawer__close" onClick={onClose} aria-label="Close comments">✕</button>
        </header>

        <div className="comments-drawer__list">
          {isLoading && <p className="comments-drawer__info">Loading comments...</p>}

          {!isLoading && comments.length === 0 && (
            <p className="comments-drawer__info">No comments yet. Be the first to say something!</p>
          )}

          {comments.map((comment) => (
            <div key={comment._id} className="comment">
              <span className="comment__avatar" aria-hidden="true">
                {comment.user?.avatar
                  ? <img src={comment.user.avatar} alt="" />
                  : comment.user?.fullName?.charAt(0).toUpperCase()}
              </span>
              <div className="comment__body">
                <p className="comment__meta">
                  <strong>{comment.user?.fullName || "Deleted user"}</strong>
                  <span>{timeAgo(comment.createdAt)}</span>
                </p>
                <p className="comment__text">{comment.text}</p>
              </div>
              {/* only show delete on your own comments */}
              {comment.user?._id === account?._id && (
                <button type="button" className="comment__delete" onClick={() => handleDelete(comment._id)} aria-label="Delete comment">
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>

        <form className="comments-drawer__form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Add a comment..."
            value={text}
            maxLength={MAX_COMMENT_LENGTH}
            onChange={(e) => setText(e.target.value)}
            aria-label="Write a comment"
            autoFocus
          />
          <button type="submit" disabled={!text.trim() || isSending}>
            {isSending ? "..." : "Post"}
          </button>
        </form>
      </div>
    </div>
  )
}

export default CommentsDrawer
