import { useEffect } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { connectSocket, disconnectSocket } from '../socket'

// the real-time messages that pop up as toasts, and the icon for each
const EVENTS = {
    "order:new": "🛎️",      // partner: a new order came in
    "order:status": "🚚",   // user: your order moved to the next step
    "food:liked": "❤️",     // partner: someone liked your dish
    "food:commented": "💬"  // partner: someone commented on your dish
}

// shows nothing on screen: it only listens for real-time messages and shows them as toasts
// it lives in App.jsx, so it works on every page
const SocketNotifications = () => {
    const { account } = useAuth()
    const accountId = account?._id

    useEffect(() => {
        // nobody logged in: no connection
        if (!accountId) return

        const socket = connectSocket()

        // one listener per event: show the message the backend sent
        const listeners = {}
        Object.keys(EVENTS).forEach((event) => {
            listeners[ event ] = (data) => toast(data.message, { icon: EVENTS[ event ], duration: 5000 })
            socket.on(event, listeners[ event ])
        })

        // runs on logout or when another account logs in: stop listening and close the connection
        return () => {
            Object.keys(listeners).forEach((event) => socket.off(event, listeners[ event ]))
            disconnectSocket()
        }
    }, [ accountId ])

    return null
}

export default SocketNotifications
