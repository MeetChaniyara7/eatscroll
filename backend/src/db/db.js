const mongoose = require('mongoose');



function connectDB() {
    // return the promise so server.js can wait for the connection
    return mongoose.connect(process.env.MONGODB_URI)
        .then(() => {
            console.log("MongoDB connected");
        })
        .catch((err) => {
            console.log("MongoDB connection error:", err);
            process.exit(1); // stop the app, it can't work without the database
        })
}

module.exports = connectDB;
