import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// the home page of each role
const homeFor = {
    user: "/feed",
    partner: "/dashboard",
    admin: "/admin"
}

// wraps pages that need a login
// <ProtectedRoute role="user"> -> only users can see it
// <ProtectedRoute role="partner"> -> only food partners can see it
// <ProtectedRoute role="admin"> -> only admins can see it
const ProtectedRoute = ({ role: allowedRole, children }) => {
    const { account, role, loading } = useAuth()

    // still asking the backend who is logged in
    if (loading) {
        return <p className="page-loading">Loading...</p>
    }

    // nobody logged in -> go to the right login page
    if (!account) {
        return <Navigate to={allowedRole === "partner" ? "/food-partner/login" : "/user/login"} replace />
    }

    // logged in, but with the other role -> go to your own home page
    if (role !== allowedRole) {
        return <Navigate to={homeFor[ role ]} replace />
    }

    return children
}

export default ProtectedRoute
