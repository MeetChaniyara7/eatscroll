import React, { useState } from 'react'
import toast from 'react-hot-toast'
import { resendVerification } from '../api/auth'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import '../styles/verify-banner.css'

// "Please verify your email" box with a Resend button
// shows nothing once the email is verified
const VerifyEmailBanner = () => {
  const { account } = useAuth()
  const [ isSending, setIsSending ] = useState(false)
  const [ previewUrl, setPreviewUrl ] = useState('') // test inbox link (development only)

  if (!account || account.isEmailVerified) return null

  const handleResend = async () => {
    setIsSending(true)
    try {
      const response = await resendVerification()
      toast.success(response.data.message)
      setPreviewUrl(response.data.emailPreviewUrl || '')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="verify-banner" role="status">
      <p>📧 Please verify your email <strong>{account.email}</strong> using the link we sent you.</p>
      <div className="verify-banner__actions">
        <button type="button" className="btn btn-outline" onClick={handleResend} disabled={isSending}>
          {isSending ? "Sending..." : "Resend email"}
        </button>
        {previewUrl && <a href={previewUrl} target="_blank" rel="noreferrer">Open test email (development only)</a>}
      </div>
    </div>
  )
}

export default VerifyEmailBanner
