import React, { useState, useEffect, useRef } from 'react'
import '../../styles/profile.css'
import { useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getFoodPartner, uploadPartnerAvatar, uploadPartnerCover, toggleFollow, updatePartnerLocation } from '../../api/partner'
import { getCurrentPosition } from '../../utils/getCurrentPosition'
import { getErrorMessage } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import ProfileSkeleton from '../../components/ProfileSkeleton'
import EmptyState from '../../components/EmptyState'

const Profile = () => {
    const { id } = useParams()
    const { account, role } = useAuth()
    const [ profile, setProfile ] = useState(null)
    const [ videos, setVideos ] = useState([])
    const [ error, setError ] = useState('')
    const [ isLoading, setIsLoading ] = useState(true)
    const [ activeTab, setActiveTab ] = useState('videos') // "videos" or "about"
    const [ isFollowLoading, setIsFollowLoading ] = useState(false)

    // follow / unfollow (only users see the button)
    const handleFollow = async () => {
        setIsFollowLoading(true)
        try {
            const response = await toggleFollow(id)
            setProfile((prev) => ({
                ...prev,
                isFollowing: response.data.isFollowing,
                followersCount: response.data.followersCount
            }))
        } catch (err) {
            toast.error(getErrorMessage(err))
        } finally {
            setIsFollowLoading(false)
        }
    }

    useEffect(() => {
        getFoodPartner(id)
            .then(response => {
                setProfile(response.data.foodPartner)
                setVideos(response.data.foodPartner.foodItems)
            })
            .catch(err => {
                setError(getErrorMessage(err))
            })
            .finally(() => setIsLoading(false))
    }, [ id ])

    // is the logged-in partner looking at their own store?
    const isOwnStore = role === "partner" && account?._id === id

    // hidden file inputs for the owner's "Change photo" / "Change banner" buttons
    const avatarInputRef = useRef(null)
    const coverInputRef = useRef(null)
    const [ uploadingType, setUploadingType ] = useState('') // "", "avatar" or "cover"

    // type is "avatar" or "cover"
    const handleImageChange = async (e, type) => {
        const file = e.target.files[ 0 ]
        if (!file) return

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image must be smaller than 5 MB")
            return
        }

        setUploadingType(type)
        try {
            const response = type === "avatar" ? await uploadPartnerAvatar(file) : await uploadPartnerCover(file)
            const updated = response.data.foodPartner
            setProfile((prev) => ({ ...prev, avatar: updated.avatar, coverImage: updated.coverImage }))
            toast.success(response.data.message)
        } catch (err) {
            toast.error(getErrorMessage(err))
        } finally {
            setUploadingType('')
            e.target.value = "" // so picking the same file again still works
        }
    }

    // owner: save this device's location as the store location (so diners find it in "Near me")
    const [ isSavingLocation, setIsSavingLocation ] = useState(false)
    const handleSetLocation = async () => {
        setIsSavingLocation(true)
        try {
            const { latitude, longitude } = await getCurrentPosition()
            const response = await updatePartnerLocation(latitude, longitude)
            setProfile((prev) => ({ ...prev, location: response.data.foodPartner.location }))
            toast.success(response.data.message)
        } catch (err) {
            toast.error(err.response ? getErrorMessage(err) : err.message)
        } finally {
            setIsSavingLocation(false)
        }
    }

    // hover a video tile to preview it, move away to stop
    const playPreview = (e) => { e.currentTarget.play().catch(() => {}) }
    const stopPreview = (e) => { e.currentTarget.pause(); e.currentTarget.currentTime = 0 }

    if (isLoading) {
        return <ProfileSkeleton />
    }

    if (error) {
        return (
            <main className="profile-page">
                <EmptyState title="Store not found" message={error} action={{ to: "/", label: "Go to home" }} />
            </main>
        )
    }

    return (
        <main className="profile-page">
            <section className="profile-header">
                {/* banner: the uploaded image, or an orange gradient if there is none */}
                <div className="profile-cover">
                    {profile.coverImage && <img className="profile-cover__img" src={profile.coverImage} alt="" />}
                    {isOwnStore && (
                        <button type="button" className="profile-image-button profile-cover__button" onClick={() => coverInputRef.current.click()} disabled={uploadingType !== ''}>
                            {uploadingType === 'cover' ? "Uploading..." : "Change banner"}
                        </button>
                    )}
                </div>

                <div className="profile-meta">
                    <div className="profile-avatar-wrap">
                        {/* store photo, or the first letter of the name if there is none */}
                        {profile.avatar
                            ? <img className="profile-avatar profile-avatar-img" src={profile.avatar} alt="" />
                            : <div className="profile-avatar profile-avatar-letter" aria-hidden="true">{profile.name?.charAt(0).toUpperCase()}</div>}
                        {isOwnStore && (
                            <button type="button" className="profile-image-button profile-avatar__button" onClick={() => avatarInputRef.current.click()} disabled={uploadingType !== ''}>
                                {uploadingType === 'avatar' ? "..." : "Change photo"}
                            </button>
                        )}
                    </div>

                    {isOwnStore && (
                        <>
                            <input ref={avatarInputRef} type="file" accept="image/*" className="visually-hidden" onChange={(e) => handleImageChange(e, "avatar")} />
                            <input ref={coverInputRef} type="file" accept="image/*" className="visually-hidden" onChange={(e) => handleImageChange(e, "cover")} />
                        </>
                    )}

                    <div className="profile-info">
                        <h1 className="profile-business">{profile.name}</h1>
                        <p className="profile-address">📍 {profile.address}</p>
                        {/* restaurant rating = average of all ratings of its dishes */}
                        {profile.ratingsCount > 0 && (
                            <p className="profile-rating">★ {profile.averageRating.toFixed(1)} <span>· {profile.ratingsCount} {profile.ratingsCount === 1 ? "rating" : "ratings"}</span></p>
                        )}
                    </div>

                    {role === "user" && (
                        <button
                            type="button"
                            className={`btn ${profile.isFollowing ? 'btn-outline' : 'btn-primary'} profile-follow`}
                            onClick={handleFollow}
                            disabled={isFollowLoading}
                        >
                            {profile.isFollowing ? "Following ✓" : "+ Follow"}
                        </button>
                    )}
                </div>

                <div className="profile-stats" role="list" aria-label="Stats">
                    <div className="profile-stat" role="listitem">
                        <span className="profile-stat-value">{profile.totalMeals ?? 0}</span>
                        <span className="profile-stat-label">dishes</span>
                    </div>
                    <div className="profile-stat" role="listitem">
                        <span className="profile-stat-value">{profile.followersCount ?? 0}</span>
                        <span className="profile-stat-label">followers</span>
                    </div>
                    <div className="profile-stat" role="listitem">
                        <span className="profile-stat-value">{profile.totalLikes ?? 0}</span>
                        <span className="profile-stat-label">likes</span>
                    </div>
                    <div className="profile-stat" role="listitem">
                        <span className="profile-stat-value">{profile.totalSaves ?? 0}</span>
                        <span className="profile-stat-label">saves</span>
                    </div>
                </div>
            </section>

            {/* Videos / About tabs */}
            <div className="profile-tabs" role="tablist">
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'videos'}
                    className={`profile-tab ${activeTab === 'videos' ? 'is-active' : ''}`}
                    onClick={() => setActiveTab('videos')}
                >
                    Videos
                </button>
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'about'}
                    className={`profile-tab ${activeTab === 'about' ? 'is-active' : ''}`}
                    onClick={() => setActiveTab('about')}
                >
                    About
                </button>
            </div>

            {activeTab === 'videos' && (
                videos.length === 0 ? (
                    <EmptyState
                        title="No dishes yet"
                        message={isOwnStore ? "Upload your first dish video so diners can find you." : "This restaurant hasn't posted any videos yet."}
                        action={isOwnStore ? { to: "/create-food", label: "Upload a dish" } : null}
                    />
                ) : (
                    <section className="profile-grid" aria-label="Videos">
                        {videos.map((v) => (
                            <div key={v._id} className="profile-grid-item">
                                {/* "#t=0.5" shows a frame from 0.5s as the thumbnail */}
                                <video
                                    className="profile-grid-video"
                                    src={v.video + "#t=0.5"}
                                    muted
                                    loop
                                    playsInline
                                    preload="metadata"
                                    onMouseEnter={playPreview}
                                    onMouseLeave={stopPreview}
                                />
                                <div className="profile-grid-caption">
                                    <span className="profile-grid-name">{v.name}</span>
                                    <span className="profile-grid-likes">♥ {v.likeCount}</span>
                                </div>
                            </div>
                        ))}
                    </section>
                )
            )}

            {activeTab === 'about' && (
                <section className="profile-about" aria-label="About">
                    <div className="profile-about-row">
                        <span className="profile-about-label">Address</span>
                        <span>{profile.address}</span>
                    </div>
                    <div className="profile-about-row">
                        <span className="profile-about-label">Phone</span>
                        <a href={"tel:" + profile.phone}>{profile.phone}</a>
                    </div>
                    <div className="profile-about-row">
                        <span className="profile-about-label">Contact</span>
                        <span>{profile.contactName}</span>
                    </div>
                    {profile.createdAt && (
                        <div className="profile-about-row">
                            <span className="profile-about-label">On eatscroll since</span>
                            <span>{new Date(profile.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</span>
                        </div>
                    )}
                    {isOwnStore && (
                        <div className="profile-about-row">
                            <span className="profile-about-label">Map location</span>
                            <span>{profile.location?.coordinates ? "Set ✓ (diners can find you in “Near me”)" : "Not set yet"}</span>
                            <button type="button" className="btn btn-outline profile-location-button" onClick={handleSetLocation} disabled={isSavingLocation}>
                                {isSavingLocation ? "Saving..." : (profile.location?.coordinates ? "Update to my current location" : "📍 Use my current location")}
                            </button>
                        </div>
                    )}
                    <a
                        className="profile-map-link"
                        href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(profile.address)}
                        target="_blank"
                        rel="noreferrer"
                    >
                        Open in Google Maps
                    </a>
                </section>
            )}
        </main>
    )
}

export default Profile
