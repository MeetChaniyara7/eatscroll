import React, { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { getAdminReports, removeReportedFood, dismissReports } from '../../api/admin'
import { getErrorMessage } from '../../api/client'

// reported videos, the most reported first: remove the video, or dismiss the reports
// Props: onChange() -> called after a change so the page can refresh its numbers
const AdminReports = ({ onChange }) => {
    const [ reports, setReports ] = useState([])
    const [ isLoading, setIsLoading ] = useState(true)

    useEffect(() => {
        getAdminReports()
            .then(response => setReports(response.data.reports))
            .catch(err => toast.error(getErrorMessage(err)))
            .finally(() => setIsLoading(false))
    }, [])

    // both actions take the video off this list
    const handleAction = async (food, action) => {
        if (action === "remove" && !window.confirm(`Remove "${food.name}" for good? This can't be undone.`)) return

        try {
            const response = action === "remove" ? await removeReportedFood(food._id) : await dismissReports(food._id)
            setReports((prev) => prev.filter((r) => r.food._id !== food._id))
            toast.success(response.data.message)
            onChange()
        } catch (err) {
            toast.error(getErrorMessage(err))
        }
    }

    return (
        <section aria-label="Reported videos">
            {isLoading && <p className="admin-info">Loading...</p>}
            {!isLoading && reports.length === 0 && <p className="admin-info">No reported videos. 🎉</p>}

            <ul className="admin-list">
                {reports.map(({ food, count, reasons }) => (
                    <li key={food._id} className="admin-row admin-row--report">
                        {/* "#t=0.5" shows a frame from 0.5s as the thumbnail; controls let the admin watch it */}
                        <video className="admin-row__video" src={food.video + "#t=0.5"} controls muted playsInline preload="metadata" />
                        <div className="admin-row__info">
                            <span className="admin-row__title">{food.name}</span>
                            <span>by {food.foodPartner?.name || "Unknown restaurant"}</span>
                            <span className="admin-pill admin-pill--warn">{count} {count === 1 ? "report" : "reports"}</span>
                            <span>Reasons: {reasons.join(", ")}</span>
                        </div>
                        <div className="admin-row__actions">
                            <button type="button" className="btn btn-primary admin-danger" onClick={() => handleAction(food, "remove")}>Remove video</button>
                            <button type="button" className="btn btn-outline" onClick={() => handleAction(food, "dismiss")}>Dismiss</button>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    )
}

export default AdminReports
