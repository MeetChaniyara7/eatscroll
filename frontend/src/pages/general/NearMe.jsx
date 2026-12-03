import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getNearbyPartners } from '../../api/partner'
import { getErrorMessage } from '../../api/client'
import { getCurrentPosition } from '../../utils/getCurrentPosition'
import EmptyState from '../../components/EmptyState'
import '../../styles/near-me.css'

// how far to look, in km
const RADIUS_OPTIONS = [ 5, 10, 25 ]

// 1328 (metres) -> "1.3 km",  450 -> "450 m"
const formatDistance = (metres) => metres < 1000 ? Math.round(metres) + " m" : (metres / 1000).toFixed(1) + " km"

// "Restaurants near me": uses the browser's location, then asks the backend for restaurants close by
const NearMe = () => {
    const [ position, setPosition ] = useState(null)   // { latitude, longitude } once we know it
    const [ radius, setRadius ] = useState(10)
    const [ partners, setPartners ] = useState([])
    const [ isLoading, setIsLoading ] = useState(false)
    const [ error, setError ] = useState('')

    const search = async (km, knownPosition) => {
        setIsLoading(true)
        setError('')
        try {
            // only ask the browser for the location the first time
            const where = knownPosition || await getCurrentPosition()
            setPosition(where)

            const response = await getNearbyPartners(where.latitude, where.longitude, km)
            setPartners(response.data.foodPartners)
        } catch (err) {
            // location errors have err.message, backend errors use getErrorMessage
            const message = err.response ? getErrorMessage(err) : err.message
            setError(message)
            toast.error(message)
        } finally {
            setIsLoading(false)
        }
    }

    const handleRadiusChange = (km) => {
        setRadius(km)
        if (position) search(km, position) // search again with the new radius
    }

    return (
        <main className="near-page">
            <h1 className="near-title">Restaurants near me</h1>

            <div className="near-radius" role="group" aria-label="Distance">
                {RADIUS_OPTIONS.map((km) => (
                    <button
                        key={km}
                        type="button"
                        className={`near-radius__option ${radius === km ? 'is-active' : ''}`}
                        aria-pressed={radius === km}
                        onClick={() => handleRadiusChange(km)}
                    >
                        {km} km
                    </button>
                ))}
            </div>

            {!position && (
                <section className="near-start">
                    <p>We use your location only to find restaurants close to you. It is not saved.</p>
                    <button type="button" className="btn btn-primary" onClick={() => search(radius)} disabled={isLoading}>
                        {isLoading ? "Finding you..." : "📍 Use my location"}
                    </button>
                    {error && <p className="error-text" role="alert">{error}</p>}
                </section>
            )}

            {position && !isLoading && partners.length === 0 && (
                <EmptyState title="No restaurants nearby" message={`Nothing within ${radius} km yet. Try a bigger distance.`} />
            )}

            {position && (
                <ul className="near-list" aria-busy={isLoading}>
                    {partners.map((partner) => (
                        <li key={partner._id}>
                            <Link to={"/food-partner/" + partner._id} className="near-card">
                                <span className="near-card__avatar" aria-hidden="true">
                                    {partner.avatar ? <img src={partner.avatar} alt="" /> : partner.name.charAt(0).toUpperCase()}
                                </span>
                                <span className="near-card__info">
                                    <span className="near-card__name">{partner.name}</span>
                                    <span className="near-card__address">{partner.address}</span>
                                </span>
                                <span className="near-card__distance">{formatDistance(partner.distance)}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </main>
    )
}

export default NearMe
