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
