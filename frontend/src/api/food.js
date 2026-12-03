import client from './client'

// all food videos for the feed
export const getFoodItems = () => client.get("/api/food")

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
