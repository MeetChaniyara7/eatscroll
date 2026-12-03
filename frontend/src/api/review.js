import client from './client'

// reviews of one dish (+ your own review, if you wrote one)
export const getReviews = (foodId) => client.get(`/api/reviews/${foodId}`)

// rate a dish 1-5 stars with an optional short text (doing it again updates your review)
export const saveReview = (foodId, rating, text) => client.post(`/api/reviews/${foodId}`, { rating, text })

// delete your review of this dish
export const deleteReview = (foodId) => client.delete(`/api/reviews/${foodId}`)
