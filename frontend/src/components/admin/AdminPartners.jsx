import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getAdminPartners, setPartnerApproval } from '../../api/admin'
import { getErrorMessage } from '../../api/client'

const FILTERS = [
    { key: "pending", label: "Waiting" },
    { key: "approved", label: "Approved" },
    { key: "", label: "All" }
]

// restaurants: approve new ones (or take an approval back)
// Props: onChange() -> called after a change so the page can refresh its numbers
const AdminPartners = ({ onChange }) => {
    const [ filter, setFilter ] = useState("pending")
    const [ partners, setPartners ] = useState([])
    const [ isLoading, setIsLoading ] = useState(true)

    useEffect(() => {
        setIsLoading(true)
        getAdminPartners(filter)
            .then(response => setPartners(response.data.partners))
            .catch(err => toast.error(getErrorMessage(err)))
            .finally(() => setIsLoading(false))
    }, [ filter ])

    const handleApproval = async (partner, isApproved) => {
        try {
            const response = await setPartnerApproval(partner._id, isApproved)
            const updated = response.data.partner
            // if it no longer matches the filter, take it out of the list; otherwise update it
            setPartners((prev) => (filter === "" ? prev.map((p) => p._id === updated._id ? updated : p) : prev.filter((p) => p._id !== updated._id)))
            toast.success(response.data.message)
            onChange()
        } catch (err) {
            toast.error(getErrorMessage(err))
        }
    }

    return (
        <section aria-label="Restaurants">
            <div className="admin-filters">
                {FILTERS.map((f) => (
                    <button key={f.key} type="button" className={`admin-filter ${filter === f.key ? 'is-active' : ''}`} aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}>
                        {f.label}
                    </button>
                ))}
            </div>

            {isLoading && <p className="admin-info">Loading...</p>}
            {!isLoading && partners.length === 0 && <p className="admin-info">No restaurants here.</p>}

            <ul className="admin-list">
                {partners.map((partner) => (
                    <li key={partner._id} className="admin-row">
                        <div className="admin-row__info">
                            <Link to={"/food-partner/" + partner._id} className="admin-row__title">{partner.name}</Link>
                            <span>{partner.contactName} · {partner.phone} · {partner.email}</span>
                            <span>📍 {partner.address}</span>
                            <span>Joined {new Date(partner.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                        </div>
                        <div className="admin-row__actions">
                            {partner.isApproved ? (
                                <>
                                    <span className="admin-pill admin-pill--ok">Approved</span>
                                    <button type="button" className="btn btn-outline" onClick={() => handleApproval(partner, false)}>Unapprove</button>
                                </>
                            ) : (
                                <button type="button" className="btn btn-primary" onClick={() => handleApproval(partner, true)}>Approve</button>
                            )}
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    )
}

export default AdminPartners
