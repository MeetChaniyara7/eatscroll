import React from 'react'
import { Link } from 'react-router-dom'
import '../../styles/auth-shared.css'

// shown when no route matches the URL
const NotFound = () => {
  return (
    <div className="auth-page-wrapper">
      <div className="auth-card" role="region" aria-labelledby="not-found-title">
        <header>
          <h1 id="not-found-title" className="auth-title">Page not found</h1>
          <p className="auth-subtitle">The page you are looking for doesn't exist.</p>
        </header>
        <Link to="/" className="auth-submit not-found-link">Go to home</Link>
      </div>
    </div>
  )
}

export default NotFound
