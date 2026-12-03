import client from './client'

// one page of food videos for the feed (cursor = _id of the last food we already have)
// feed: "foryou" (newest), "following" (only restaurants you follow) or "trending" (most viewed)
export const getFoodItems = (cursor, limit = 10, feed = "foryou") =>
    client.get("/api/food", { params: { cursor, limit, feed } })

// upload a new food video (formData has name, description, price, category, tags and video)
// onProgress(percent) is called while the file uploads, so we can show a progress bar
export const createFood = (formData, onProgress) =>
    client.post("/api/food", formData, {
        onUploadProgress: (event) => {
            if (onProgress && event.total) {
                onProgress(Math.round((event.loaded / event.total) * 100))
            }
        }
    })

// like / unlike (same call toggles it)
export const toggleLike = (foodId) => client.post("/api/food/like", { foodId })

// save / unsave (same call toggles it)
export const toggleSave = (foodId) => client.post("/api/food/save", { foodId })

// foods saved by the logged-in user
export const getSavedFoods = () => client.get("/api/food/save")

// the logged-in partner's own foods (dashboard)
export const getMyFoods = () => client.get("/api/food/mine")

// edit a food's details (name, description, price, category, isVeg, tags)
export const updateFood = (foodId, details) => client.patch(`/api/food/${foodId}`, details)

// delete a food (also removes its video, likes, saves and comments)
export const deleteFood = (foodId) => client.delete(`/api/food/${foodId}`)

// search foods: filters = { q, category, isVeg, maxPrice } (empty ones are skipped)
export const searchFoods = (filters) => client.get("/api/food/search", { params: filters })

// count one view of a food (called after 3 seconds of watching)
export const recordView = (foodId) => client.post(`/api/food/${foodId}/view`)

// report a video to the admins (reason: one of REPORT_REASONS in utils/foodOptions.js)
export const reportFood = (foodId, reason) => client.post(`/api/food/${foodId}/report`, { reason })
