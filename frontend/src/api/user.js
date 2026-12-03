import client from './client'

// foods the logged-in user liked
export const getLikedFoods = () => client.get("/api/user/me/likes")

// change your name
export const updateProfile = (fullName) => client.patch("/api/user/me", { fullName })

// upload a new profile photo (file = the image the user picked)
export const uploadAvatar = (file) => {
    const formData = new FormData()
    formData.append("image", file)
    return client.post("/api/user/me/avatar", formData)
}

// change your password
export const changePassword = (currentPassword, newPassword) =>
    client.patch("/api/user/me/password", { currentPassword, newPassword })
