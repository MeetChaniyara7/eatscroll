import React from 'react'
import { useAuth } from '../context/AuthContext'
import '../styles/verify-banner.css'

// shown to food partners whose store is not approved by an admin yet
const PartnerApprovalBanner = () => {
  const { account, role } = useAuth()

  if (role !== "partner" || !account || account.isApproved) return null

  return (
    <div className="verify-banner" role="status">
      <p>⏳ <strong>Your store is waiting for approval.</strong> You can set up your store page now. Uploading dishes unlocks as soon as an admin approves you (we'll notify you).</p>
    </div>
  )
}

export default PartnerApprovalBanner
