import React from 'react'
import '../styles/skeleton.css'
import '../styles/profile.css'

// grey placeholder shaped like the store page, shown while it loads
const ProfileSkeleton = () => {
  return (
    <main className="profile-page" aria-label="Loading store" role="status">
      <section className="profile-header">
        <div className="profile-cover skeleton" />
        <div className="profile-meta">
          <span className="skeleton profile-avatar" />
          <div className="profile-info">
            <span className="skeleton skeleton-line skeleton-title skeleton-w-60" />
            <span className="skeleton skeleton-line skeleton-w-85" />
          </div>
        </div>
        <div className="profile-stats">
          <span className="skeleton skeleton-line skeleton-title" />
          <span className="skeleton skeleton-line skeleton-title" />
          <span className="skeleton skeleton-line skeleton-title" />
        </div>
      </section>
      <section className="profile-grid">
        {[ 1, 2, 3, 4, 5, 6 ].map((n) => (
          <div key={n} className="profile-grid-item">
            <span className="skeleton skeleton-box" />
          </div>
        ))}
      </section>
    </main>
  )
}

export default ProfileSkeleton
