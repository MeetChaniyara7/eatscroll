import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { reportFood } from '../api/food'
import { getErrorMessage } from '../api/client'
import { REPORT_REASONS } from '../utils/foodOptions'
import '../styles/comments-drawer.css' // same sliding panel as the comments
import '../styles/report-dialog.css'

// small panel to report a video: pick a reason, send
// Props: foodId, onClose
const ReportDialog = ({ foodId, onClose }) => {
  const [ reason, setReason ] = useState('')
  const [ isSending, setIsSending ] = useState(false)

  // close with the Escape key
  useEffect(() => {
    const handleKey = (e) => { if (e.key === "Escape") onClose() }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [ onClose ])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!reason) return

    setIsSending(true)
    try {
      const response = await reportFood(foodId, reason)
      toast.success(response.data.message)
      onClose()
    } catch (err) {
      toast.error(getErrorMessage(err))
      setIsSending(false)
    }
  }

  return (
    <div className="comments-backdrop" onClick={onClose}>
      {/* stopPropagation: clicking inside the panel should not close it */}
      <div className="comments-drawer report-dialog" role="dialog" aria-modal="true" aria-label="Report video" onClick={(e) => e.stopPropagation()}>
        <div className="comments-drawer__handle" aria-hidden="true" />
        <header className="comments-drawer__header">
          <h2>Report video</h2>
          <button type="button" className="comments-drawer__close" onClick={onClose} aria-label="Close">✕</button>
        </header>

        <form className="report-form" onSubmit={handleSubmit}>
          <p className="report-form__hint">Why are you reporting this video? Our team will check it.</p>
          {REPORT_REASONS.map((r) => (
            <label key={r} className={`report-option ${reason === r ? 'is-selected' : ''}`}>
              <input type="radio" name="reason" value={r} checked={reason === r} onChange={() => setReason(r)} />
              {r}
            </label>
          ))}
          <button type="submit" className="btn btn-primary" disabled={!reason || isSending}>
            {isSending ? "Sending..." : "Send report"}
          </button>
        </form>
      </div>
    </div>
  )
}

export default ReportDialog
