import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getAdminStats } from '../../api/admin'
import { getErrorMessage } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import Logo from '../../components/Logo'
import AdminPartners from '../../components/admin/AdminPartners'
import AdminReports from '../../components/admin/AdminReports'
import AdminUsers from '../../components/admin/AdminUsers'
import '../../styles/admin.css'

const TABS = [
    { key: "partners", label: "Restaurants" },
    { key: "reports", label: "Reported videos" },
    { key: "users", label: "Users" }
]

// the admin page: numbers at the top, then approve restaurants / handle reports / ban users
const AdminPage = () => {
    const navigate = useNavigate()
    const { account, logout } = useAuth()
    const [ tab, setTab ] = useState("partners")
    const [ stats, setStats ] = useState(null)

    // load the numbers (again after every change, so they stay correct)
    const loadStats = () => {
        getAdminStats()
            .then(response => setStats(response.data.stats))
            .catch(err => toast.error(getErrorMessage(err)))
    }

    useEffect(loadStats, []) // load once when the page opens

    const handleLogout = async () => {
        try {
            await logout()
            toast.success("Logged out")
            navigate("/user/login")
        } catch {
            toast.error("Could not log out, please try again")
        }
    }

    // the numbers shown in the tiles
    const tiles = stats ? [
        { label: "Users", value: stats.users },
        { label: "Restaurants", value: stats.partners },
        { label: "Waiting for approval", value: stats.pendingPartners },
        { label: "Dishes", value: stats.foods },
        { label: "Orders", value: stats.orders },
        { label: "Reported videos", value: stats.reportedFoods }
    ] : []

    return (
        <main className="admin-page">
            <header className="admin-header">
                <Logo />
                <span className="admin-badge">Admin</span>
                <span className="admin-header__name">{account?.fullName}</span>
                <button type="button" className="btn btn-outline" onClick={handleLogout}>Log out</button>
            </header>

            <section className="admin-stats" aria-label="Numbers">
                {tiles.map((tile) => (
                    <div key={tile.label} className="admin-stat">
                        <span className="admin-stat__value">{tile.value}</span>
                        <span className="admin-stat__label">{tile.label}</span>
                    </div>
                ))}
            </section>

            <div className="admin-tabs" role="tablist" aria-label="Admin sections">
                {TABS.map((t) => (
                    <button
                        key={t.key}
                        type="button"
                        role="tab"
                        aria-selected={tab === t.key}
                        className={`admin-tab ${tab === t.key ? 'is-active' : ''}`}
                        onClick={() => setTab(t.key)}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {/* each section loads its own list; onChange refreshes the numbers above */}
            {tab === "partners" && <AdminPartners onChange={loadStats} />}
            {tab === "reports" && <AdminReports onChange={loadStats} />}
            {tab === "users" && <AdminUsers />}
        </main>
    )
}

export default AdminPage
