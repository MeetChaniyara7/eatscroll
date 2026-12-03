import client from './client'

// who is logged in? -> { role, account }
export const getMe = () => client.get("/api/auth/me")


// user
export const registerUser = (fullName, email, password) =>
    client.post("/api/auth/user/register", { fullName, email, password })

export const loginUser = (email, password) =>
    client.post("/api/auth/user/login", { email, password })

export const logoutUser = () => client.post("/api/auth/user/logout")


// food partner
export const registerFoodPartner = (partnerDetails) =>
    client.post("/api/auth/food-partner/register", partnerDetails)

export const loginFoodPartner = (email, password) =>
    client.post("/api/auth/food-partner/login", { email, password })

export const logoutFoodPartner = () => client.post("/api/auth/food-partner/logout")


// email verification and forgot password (role is "user" or "partner")
export const resendVerification = () => client.post("/api/auth/send-verification")

export const verifyEmail = (token, role) => client.post("/api/auth/verify-email", { token, role })

export const forgotPassword = (email, role) => client.post("/api/auth/forgot-password", { email, role })

export const resetPassword = (token, role, password) => client.post("/api/auth/reset-password", { token, role, password })

// "Continue with Google": send Google's ID token, the backend checks it and logs the user in
export const googleLoginUser = (credential) => client.post("/api/auth/user/google", { credential })
