// real-time notifications with Socket.io
//
// HOW IT WORKS
// 1. When someone opens the app, the browser opens a socket connection (a line that stays open).
// 2. The browser sends our login cookie with it. We read the token to know WHO connected.
// 3. We put that connection in a "room" named after the account, e.g. "user:64ab..." or "partner:64cd...".
//    (one person can have the app open in several tabs: all of them join the same room)
// 4. When something happens (new order, status change, like, comment) a controller calls
//    notifyUser(...) or notifyPartner(...), and every tab in that room gets the message instantly.

const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

let io = null; // the Socket.io server, created once in initSocket


// the cookie header looks like "token=abc; theme=dark" -> find the value of "token"
function getTokenFromCookies(cookieHeader) {
    if (!cookieHeader) return null

    const cookies = cookieHeader.split(";")
    for (const cookie of cookies) {
        const [ name, value ] = cookie.trim().split("=")
        if (name === "token") return decodeURIComponent(value)
    }
    return null
}


// called once from server.js with the http server
function initSocket(httpServer) {

    io = new Server(httpServer, {
        cors: {
            origin: process.env.CLIENT_URL || "http://localhost:5173", // same as Express CORS
            credentials: true // allow the login cookie
        }
    })

    // runs before a connection is accepted: only logged-in people can connect
    io.use((socket, next) => {
        const token = getTokenFromCookies(socket.handshake.headers.cookie)

        if (!token) {
            return next(new Error("Please login first"))
        }

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET)
            socket.data.role = decoded.role // "user" or "partner"
            socket.data.accountId = decoded.id
            next()
        } catch (err) {
            next(new Error("Invalid token"))
        }
    })

    io.on("connection", (socket) => {
        // step 3: join this account's own room
        socket.join(socket.data.role + ":" + socket.data.accountId)
    })
}


// step 4: send a message to every open tab of one user / one food partner
// (does nothing if sockets are not started, so controllers never crash because of it)
function notifyUser(userId, event, data) {
    if (io) io.to("user:" + userId.toString()).emit(event, data)
}

function notifyPartner(foodPartnerId, event, data) {
    if (io) io.to("partner:" + foodPartnerId.toString()).emit(event, data)
}


module.exports = {
    initSocket,
    notifyUser,
    notifyPartner
}
