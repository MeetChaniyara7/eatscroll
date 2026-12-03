// start server
require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/db/db');
const http = require('http');
const { initSocket } = require('./src/socket');

const PORT = process.env.PORT || 3000;

// connect to database first, then start the server
connectDB().then(() => {
    // Socket.io needs the plain http server, so we create it ourselves instead of app.listen
    const server = http.createServer(app);
    initSocket(server);

    server.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    })
})
