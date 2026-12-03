import React from 'react'
import { NavLink } from 'react-router-dom'

// "User | Food partner" switch at the top of the login / register pages
// mode is "login" or "register"
const AuthRoleToggle = ({ mode }) => {
  return (
    <div className="role-toggle" role="tablist" aria-label="Account type">
      <NavLink to={`/user/${mode}`} className={({ isActive }) => `role-toggle__option ${isActive ? 'is-active' : ''}`}>
        User
      </NavLink>
      <NavLink to={`/food-partner/${mode}`} className={({ isActive }) => `role-toggle__option ${isActive ? 'is-active' : ''}`}>
        Food partner
      </NavLink>
    </div>
  )
}

export default AuthRoleToggle
