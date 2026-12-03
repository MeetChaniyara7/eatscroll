import client from './client'

// admin page (only works when logged in as an admin)

export const getAdminStats = () => client.get("/api/admin/stats")

// status: "pending", "approved" or "" for all
export const getAdminPartners = (status) => client.get("/api/admin/partners", { params: { status } })

export const setPartnerApproval = (partnerId, isApproved) =>
    client.patch(`/api/admin/partners/${partnerId}/approval`, { isApproved })

export const getAdminReports = () => client.get("/api/admin/reports")

// remove a reported video
export const removeReportedFood = (foodId) => client.delete(`/api/admin/foods/${foodId}`)

// the video is fine: delete its reports
export const dismissReports = (foodId) => client.delete(`/api/admin/reports/${foodId}`)

export const getAdminUsers = (q) => client.get("/api/admin/users", { params: { q } })

export const setUserBan = (userId, isBanned) => client.patch(`/api/admin/users/${userId}/ban`, { isBanned })
