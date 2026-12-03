import client from './client'

// a food partner's public profile with their food videos
export const getFoodPartner = (id) => client.get(`/api/food-partner/${id}`)
