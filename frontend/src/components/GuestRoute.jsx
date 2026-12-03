import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// wraps login / register pages
// if someone is already logged in, send them to their home page instead
const GuestRoute = ({ children }) => {
    const { account, role, loading } = useAuth()

    if (loading) {
        return <p className="page-loading">Loading...</p>
    }

    if (account) {
        const homeFor = { user: "/feed", partner: "/dashboard", admin: "/admin" }
        return <Navigate to={homeFor[ role ] || "/feed"} replace />
    }

    return children
}

export default GuestRoute
