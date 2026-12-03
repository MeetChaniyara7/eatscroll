import React, { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { googleLoginUser } from '../api/auth'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'

// the client id from frontend/.env (if it's empty, the Google button is simply not shown)
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID

// load Google's sign-in script once (only on pages that show the button)
const loadGoogleScript = () => {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve() // already loaded

    const script = document.createElement("script")
    script.src = "https://accounts.google.com/gsi/client"
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error("Could not load Google sign-in"))
    document.body.appendChild(script)
  })
}

// "Continue with Google" button for users (Google Identity Services)
// Google draws the button itself inside our empty <div>
const GoogleLoginButton = () => {
  const buttonRef = useRef(null)
  const navigate = useNavigate()
  const { login } = useAuth()

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return

    // Google calls this after the person picks their account
    // response.credential = the ID token, which our backend checks
    const handleCredential = async (response) => {
      try {
        const result = await googleLoginUser(response.credential)
        const role = result.data.role || "user" // an admin can also sign in with Google
        login(result.data.user, role)
        toast.success("Welcome, " + result.data.user.fullName + "!")
        navigate(role === "admin" ? "/admin" : "/feed")
      } catch (err) {
        toast.error(getErrorMessage(err))
      }
    }

    loadGoogleScript()
      .then(() => {
        window.google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: handleCredential })
        window.google.accounts.id.renderButton(buttonRef.current, { theme: "outline", size: "large", text: "continue_with", shape: "pill", width: 320 })
      })
      .catch((err) => console.log(err.message))
  }, [ login, navigate ])

  if (!GOOGLE_CLIENT_ID) return null

  return (
    <div className="google-login">
      <div className="google-login__divider"><span>or</span></div>
      <div ref={buttonRef} className="google-login__button" />
    </div>
  )
}

export default GoogleLoginButton
