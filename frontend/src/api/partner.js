import client from './client'

// a food partner's public profile with their food videos
export const getFoodPartner = (id) => client.get(`/api/food-partner/${id}`)

// upload the store photo (logged-in partner)
export const uploadPartnerAvatar = (file) => {
    const formData = new FormData()
    formData.append("image", file)
    return client.post("/api/food-partner/me/avatar", formData)
}

// upload the banner image (logged-in partner)
export const uploadPartnerCover = (file) => {
    const formData = new FormData()
    formData.append("image", file)
    return client.post("/api/food-partner/me/cover", formData)
}

// follow / unfollow a restaurant (the same call toggles it)
export const toggleFollow = (foodPartnerId) => client.post(`/api/food-partner/${foodPartnerId}/follow`)

// partner: save the store's location (from the browser)
export const updatePartnerLocation = (latitude, longitude) =>
    client.patch("/api/food-partner/me/location", { latitude, longitude })

// restaurants near a point, closest first (km = search radius)
export const getNearbyPartners = (lat, lng, km) =>
    client.get("/api/food-partner/nearby", { params: { lat, lng, km } })
