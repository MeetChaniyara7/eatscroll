import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import Logo from './Logo'
import '../styles/bottom-nav.css'

// bottom navigation for food partners (same style as BottomNav)
// links: Dashboard, Orders, Upload, My Store, Logout
const PartnerNav = () => {
  const { account, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
      toast.success("Logged out")
      navigate("/food-partner/login")
    } catch {
      toast.error("Could not log out, please try again")
    }
  }

  return (
    <nav className="bottom-nav" role="navigation" aria-label="Partner">
      {/* logo only shows on desktop, when the nav is a sidebar */}
      <div className="bottom-nav__logo"><Logo /></div>
      <div className="bottom-nav__inner">
        <NavLink to="/dashboard" className={({ isActive }) => `bottom-nav__item ${isActive ? 'is-active' : ''}`}>
          <span className="bottom-nav__icon" aria-hidden="true">
            {/* chart icon */}
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 3v18h18"/>
              <path d="M8 17V11M13 17V7M18 17v-4"/>
            </svg>
          </span>
          <span className="bottom-nav__label">Dashboard</span>
        </NavLink>

        <NavLink to="/partner/orders" className={({ isActive }) => `bottom-nav__item ${isActive ? 'is-active' : ''}`}>
          <span className="bottom-nav__icon" aria-hidden="true">
            {/* receipt icon */}
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z"/>
              <path d="M9 8h6M9 12h6"/>
            </svg>
          </span>
          <span className="bottom-nav__label">Orders</span>
        </NavLink>

        <NavLink to="/create-food" className={({ isActive }) => `bottom-nav__item ${isActive ? 'is-active' : ''}`}>
          <span className="bottom-nav__icon" aria-hidden="true">
            {/* plus icon */}
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="4"/>
              <path d="M12 8v8M8 12h8"/>
            </svg>
          </span>
          <span className="bottom-nav__label">Upload</span>
        </NavLink>

        <NavLink to={"/food-partner/" + account?._id} className={({ isActive }) => `bottom-nav__item ${isActive ? 'is-active' : ''}`}>
          <span className="bottom-nav__icon" aria-hidden="true">
            {/* store icon */}
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l1.5-5h15L21 9"/>
              <path d="M4 9v11h16V9"/>
              <path d="M9 20v-6h6v6"/>
            </svg>
          </span>
          <span className="bottom-nav__label">My Store</span>
        </NavLink>

        <button type="button" className="bottom-nav__item bottom-nav__button" onClick={handleLogout}>
          <span className="bottom-nav__icon" aria-hidden="true">
            {/* logout icon */}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <path d="M16 17l5-5-5-5"/>
              <path d="M21 12H9"/>
            </svg>
          </span>
          <span className="bottom-nav__label">Logout</span>
        </button>
      </div>
    </nav>
  )
}

export default PartnerNav
