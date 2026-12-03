import React from 'react'
import { Link } from 'react-router-dom'
import '../styles/empty-state.css'

// friendly message with a small drawing, shown when a list is empty
// action (optional): { to: "/feed", label: "Explore dishes" } adds a button
const EmptyState = ({ title, message, action }) => {
  return (
    <div className="empty-state">
      {/* simple drawing: an empty bowl with steam */}
      <svg className="empty-state__art" viewBox="0 0 120 100" aria-hidden="true">
        <ellipse cx="60" cy="88" rx="40" ry="5" fill="var(--color-border)" />
        <path d="M18 50h84a42 34 0 0 1-84 0z" fill="var(--color-accent-soft)" stroke="var(--color-brand)" strokeWidth="3" />
        <path d="M44 38c0-8 8-8 8-16M60 38c0-8 8-8 8-16M76 38c0-8 8-8 8-16" stroke="var(--color-text-secondary)" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".5" />
      </svg>
      <h2 className="empty-state__title">{title}</h2>
      {message && <p className="empty-state__message">{message}</p>}
      {action && (
        <Link to={action.to} className="empty-state__action">{action.label}</Link>
      )}
    </div>
  )
}

export default EmptyState
