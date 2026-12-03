import React, { useState, useEffect } from 'react'
import '../../styles/profile.css'
import { useParams } from 'react-router-dom'
import axios from 'axios'

const Profile = () => {
    const { id } = useParams()
    const [ profile, setProfile ] = useState(null)
    const [ videos, setVideos ] = useState([])
    const [ error, setError ] = useState('')

    useEffect(() => {
        axios.get(`http://localhost:3000/api/food-partner/${id}`, { withCredentials: true })
            .then(response => {
                setProfile(response.data.foodPartner)
                setVideos(response.data.foodPartner.foodItems)
            })
            .catch(err => {
                setError(err.response?.data?.message || "Could not load this profile")
            })
    }, [ id ])

    if (error) {
        return (
            <main className="profile-page">
                <p className="profile-error">{error}</p>
            </main>
        )
    }

    return (
        <main className="profile-page">
            <section className="profile-header">
                <div className="profile-meta">

                    {/* first letter of the business name until avatar upload is added (Phase 4) */}
                    <div className="profile-avatar profile-avatar-letter" aria-hidden="true">
                        {profile?.name?.charAt(0).toUpperCase()}
                    </div>

                    <div className="profile-info">
                        <h1 className="profile-pill profile-business" title="Business name">
                            {profile?.name}
                        </h1>
                        <p className="profile-pill profile-address" title="Address">
                            {profile?.address}
                        </p>
                    </div>
                </div>

                <div className="profile-stats" role="list" aria-label="Stats">
                    <div className="profile-stat" role="listitem">
                        <span className="profile-stat-label">dishes</span>
                        <span className="profile-stat-value">{profile?.totalMeals ?? 0}</span>
                    </div>
                    <div className="profile-stat" role="listitem">
                        <span className="profile-stat-label">likes</span>
                        <span className="profile-stat-value">{profile?.totalLikes ?? 0}</span>
                    </div>
                    <div className="profile-stat" role="listitem">
                        <span className="profile-stat-label">saves</span>
                        <span className="profile-stat-value">{profile?.totalSaves ?? 0}</span>
                    </div>
                </div>
            </section>

            <hr className="profile-sep" />

            <section className="profile-grid" aria-label="Videos">
                {videos.map((v) => (
                    <div key={v._id} className="profile-grid-item">
                        {/* Placeholder tile; replace with <video> or <img> as needed */}


                        <video
                            className="profile-grid-video"
                            style={{ objectFit: 'cover', width: '100%', height: '100%' }}
                            src={v.video} muted ></video>


                    </div>
                ))}
            </section>
        </main>
    )
}

export default Profile
