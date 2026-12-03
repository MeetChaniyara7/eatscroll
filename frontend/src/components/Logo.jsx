import React from 'react'
import '../styles/logo.css'

// eatscroll logo: orange icon (bowl + play button) and the name
// showText={false} shows only the icon
const Logo = ({ showText = true }) => {
  return (
    <span className="logo">
      <svg className="logo__icon" viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="16" fill="var(--color-brand)" />
        <path d="M14 30h36a18 18 0 0 1-36 0z" fill="#fff" />
        <path d="M28 33l10 6-10 6z" fill="var(--color-brand)" />
        <path d="M24 24c0-4 4-4 4-8M32 24c0-4 4-4 4-8M40 24c0-4 4-4 4-8" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
      </svg>
      {showText && <span className="logo__text">eat<span className="logo__text-accent">scroll</span></span>}
    </span>
  )
}

export default Logo
