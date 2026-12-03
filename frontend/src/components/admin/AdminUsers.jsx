import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { getAdminUsers, setUserBan } from '../../api/admin'
import { getErrorMessage } from '../../api/client'

// users: search by name or email, ban / unban
const AdminUsers = () => {
    const [ query, setQuery ] = useState('')
    const [ users, setUsers ] = useState([])
    const [ isLoading, setIsLoading ] = useState(true)

    // search 400ms after the admin stops typing (not on every key press)
    useEffect(() => {
        const timer = setTimeout(() => {
            setIsLoading(true)
            getAdminUsers(query)
                .then(response => setUsers(response.data.users))
                .catch(err => toast.error(getErrorMessage(err)))
                .finally(() => setIsLoading(false))
        }, 400)
        return () => clearTimeout(timer)
    }, [ query ])

    const handleBan = async (user, isBanned) => {
        if (isBanned && !window.confirm(`Ban ${user.fullName}? They won't be able to log in.`)) return

        try {
            const response = await setUserBan(user._id, isBanned)
            setUsers((prev) => prev.map((u) => u._id === user._id ? response.data.user : u))
            toast.success(response.data.message)
        } catch (err) {
            toast.error(getErrorMessage(err))
        }
    }

    return (
        <section aria-label="Users">
            <input
                type="search"
                className="admin-search"
                placeholder="Search by name or email"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search users"
            />

            {isLoading && <p className="admin-info">Loading...</p>}
            {!isLoading && users.length === 0 && <p className="admin-info">No users found.</p>}

            <ul className="admin-list">
                {users.map((user) => (
                    <li key={user._id} className="admin-row">
                        <div className="admin-row__info">
                            <span className="admin-row__title">{user.fullName}</span>
                            <span>{user.email}</span>
                            <span>Joined {new Date(user.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                        </div>
                        <div className="admin-row__actions">
                            {user.isBanned ? (
                                <>
                                    <span className="admin-pill admin-pill--danger">Banned</span>
                                    <button type="button" className="btn btn-outline" onClick={() => handleBan(user, false)}>Unban</button>
                                </>
                            ) : (
                                <button type="button" className="btn btn-outline admin-danger-outline" onClick={() => handleBan(user, true)}>Ban</button>
                            )}
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    )
}

export default AdminUsers
