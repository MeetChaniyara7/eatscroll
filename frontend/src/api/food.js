import client from './client'

// all food videos for the feed
export const getFoodItems = () => client.get("/api/food")

// upload a new food video (formData has name, description and video)
export const createFood = (formData) => client.post("/api/food", formData)

// like / unlike (same call toggles it)
export const toggleLike = (foodId) => client.post("/api/food/like", { foodId })

// save / unsave (same call toggles it)
export const toggleSave = (foodId) => client.post("/api/food/save", { foodId })

// foods saved by the logged-in user
export const getSavedFoods = () => client.get("/api/food/save")
