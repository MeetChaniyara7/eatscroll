import React, { createContext, useContext, useEffect, useState } from 'react'
import { getMe, logoutUser, logoutFoodPartner } from '../api/auth'

// AuthContext shares "who is logged in" with every page
// account = the logged-in user or food partner (null if nobody)
// role    = "user", "partner" or null
// loading = true while we ask the backend on first load
const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
    const [ account, setAccount ] = useState(null)
    const [ role, setRole ] = useState(null)
    const [ loading, setLoading ] = useState(true)

    // when the app opens (or the page is refreshed), ask the backend who is logged in
    useEffect(() => {
        getMe()
            .then(response => {
                setAccount(response.data.account)
                setRole(response.data.role)
            })
            .catch(() => {
                // 401 = nobody is logged in, that's fine
                setAccount(null)
                setRole(null)
            })
            .finally(() => {
                setLoading(false)
            })
    }, [])

    // call this after a successful login / register
    const login = (newAccount, newRole) => {
        setAccount(newAccount)
        setRole(newRole)
    }

    // clear the cookie on the backend, then forget the account here
    const logout = async () => {
        if (role === "partner") {
            await logoutFoodPartner()
        } else {
            await logoutUser()
        }
        setAccount(null)
        setRole(null)
    }

    return (
        <AuthContext.Provider value={{ account, role, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

// use this in any component: const { account, role, login, logout } = useAuth()
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
