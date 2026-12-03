import React, { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getLikedFoods, updateProfile, uploadAvatar, changePassword } from '../../api/user'
import { getErrorMessage } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import { useFoodActions } from '../../hooks/useFoodActions'
import FoodGrid from '../../components/FoodGrid'
import ReelViewer from '../../components/ReelViewer'
import EmptyState from '../../components/EmptyState'
import PasswordInput from '../../components/PasswordInput'
import VerifyEmailBanner from '../../components/VerifyEmailBanner'
import '../../styles/user-profile.css'
import '../../styles/skeleton.css'

// the logged-in user's own page: photo, name, password, liked dishes, logout
const UserProfile = () => {
  const navigate = useNavigate()
  const { account, login, logout } = useAuth()
  const fileInputRef = useRef(null)

  const [ likedFoods, setLikedFoods ] = useState([])
  const [ isLoading, setIsLoading ] = useState(true)
  const [ openIndex, setOpenIndex ] = useState(null)          // which liked dish is open as a reel
  const [ isEditingName, setIsEditingName ] = useState(false)
  const [ name, setName ] = useState(account?.fullName || '')
  const [ isUploading, setIsUploading ] = useState(false)
  const [ showPasswordForm, setShowPasswordForm ] = useState(false)
  const { likeVideo, saveVideo } = useFoodActions(setLikedFoods)

  useEffect(() => {
    getLikedFoods()
      .then(response => setLikedFoods(response.data.foodItems))
      .catch(err => toast.error(getErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }, [])

  const handleNameSave = async (e) => {
    e.preventDefault()
    try {
      const response = await updateProfile(name)
      login(response.data.user, "user") // update the account everywhere in the app
      setIsEditingName(false)
      toast.success("Name updated")
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const handlePhotoChange = async (e) => {
    const file = e.target.files[ 0 ]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Photo must be smaller than 5 MB")
      return
    }

    setIsUploading(true)
    try {
      const response = await uploadAvatar(file)
      login(response.data.user, "user")
      toast.success("Profile photo updated")
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setIsUploading(false)
      e.target.value = "" // so picking the same file again still works
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    const currentPassword = e.target.currentPassword.value
    const newPassword = e.target.newPassword.value

    try {
      await changePassword(currentPassword, newPassword)
      toast.success("Password changed")
      setShowPasswordForm(false)
    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
      toast.success("Logged out")
      navigate("/user/login")
    } catch {
      toast.error("Could not log out, please try again")
    }
  }

  // a liked dish was tapped: show it as a reel
  if (openIndex !== null) {
    return <ReelViewer foods={likedFoods} startIndex={openIndex} onClose={() => setOpenIndex(null)} onLike={likeVideo} onSave={saveVideo} />
  }

  return (
    <main className="user-profile">
      <VerifyEmailBanner />

      <section className="user-card">
        {/* photo: click to choose a new one */}
        <button type="button" className="user-avatar" onClick={() => fileInputRef.current.click()} aria-label="Change profile photo" disabled={isUploading}>
          {account?.avatar
            ? <img src={account.avatar} alt="" />
            : <span>{account?.fullName?.charAt(0).toUpperCase()}</span>}
          <span className="user-avatar__badge">{isUploading ? "..." : "Edit"}</span>
        </button>
        <input ref={fileInputRef} type="file" accept="image/*" className="visually-hidden" onChange={handlePhotoChange} />

        <div className="user-card__info">
          {isEditingName ? (
            <form className="user-name-form" onSubmit={handleNameSave}>
              <input value={name} onChange={(e) => setName(e.target.value)} aria-label="Your name" autoFocus />
              <button type="submit" className="btn btn-primary">Save</button>
              <button type="button" className="btn btn-outline" onClick={() => { setIsEditingName(false); setName(account?.fullName || '') }}>Cancel</button>
            </form>
          ) : (
            <h1 className="user-name">
              {account?.fullName}
              <button type="button" className="user-link-button" onClick={() => setIsEditingName(true)}>Edit name</button>
            </h1>
          )}
          <p className="user-email">{account?.email}</p>
        </div>

        <div className="user-card__actions">
          <Link to="/orders" className="btn btn-primary">My orders</Link>
          <button type="button" className="btn btn-outline" onClick={() => setShowPasswordForm(!showPasswordForm)}>
            {showPasswordForm ? "Cancel" : "Change password"}
          </button>
          <button type="button" className="btn btn-outline user-logout" onClick={handleLogout}>Log out</button>
        </div>

        {showPasswordForm && (
          <form className="user-password-form" onSubmit={handlePasswordSubmit}>
            <label className="user-field">
              <span>Current password</span>
              <PasswordInput id="currentPassword" autoComplete="current-password" />
            </label>
            <label className="user-field">
              <span>New password</span>
              <PasswordInput id="newPassword" autoComplete="new-password" placeholder="At least 6 characters" showStrength={true} />
            </label>
            <button type="submit" className="btn btn-primary">Update password</button>
          </form>
        )}
      </section>

      <section className="user-liked" aria-labelledby="liked-title">
        <h2 id="liked-title" className="user-section-title">Dishes you liked ({likedFoods.length})</h2>

        {isLoading && (
          <div className="food-grid">
            {[ 1, 2, 3, 4 ].map((n) => <span key={n} className="skeleton food-card-skeleton" />)}
          </div>
        )}

        {!isLoading && likedFoods.length === 0 && (
          <EmptyState title="No liked dishes yet" message="Double-tap a dish in the feed to like it." action={{ to: "/feed", label: "Go to feed" }} />
        )}

        {!isLoading && likedFoods.length > 0 && <FoodGrid foods={likedFoods} onOpen={setOpenIndex} />}
      </section>
    </main>
  )
}

export default UserProfile
