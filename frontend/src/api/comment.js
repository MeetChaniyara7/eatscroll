import client from './client'

// comments of one food, newest first
export const getComments = (foodId) => client.get(`/api/comments/${foodId}`)

// add a comment to a food
export const addComment = (foodId, text) => client.post(`/api/comments/${foodId}`, { text })

// delete your own comment
export const deleteComment = (commentId) => client.delete(`/api/comments/${commentId}`)
