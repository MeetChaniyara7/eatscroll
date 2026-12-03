import { io } from 'socket.io-client'

// one small helper for the real-time connection (see backend/src/socket.js for how it works)
// there is only ONE socket for the whole app, shared by every page
let socket = null

// open the connection (or give back the one that is already open)
// withCredentials sends the login cookie, so the backend knows who we are
export const connectSocket = () => {
    if (!socket) {
        socket = io(import.meta.env.VITE_API_URL || "http://localhost:3000", { withCredentials: true })
    }
    return socket
}

// close it (on logout, or when a different account logs in)
export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect()
        socket = null
    }
}
