const mongoose = require('mongoose');


const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    // empty for people who only sign in with Google
    password: {
        type: String,
    },
    // Google's id for this person (set when they sign in with Google)
    googleId: {
        type: String
    },
    // "admin" can open the admin page (there is no sign-up for admins: use make-admin.js)
    role: {
        type: String,
        enum: [ "user", "admin" ],
        default: "user"
    },
    // banned users can't log in or use the app
    isBanned: {
        type: Boolean,
        default: false
    },
    // profile photo (link on ImageKit) and its id, so the old photo can be deleted when it changes
    avatar: {
        type: String
    },
    avatarFileId: {
        type: String
    },
    // email verification and password reset (see auth.controller.js)
    // we save only a HASH of each token, and when it stops working
    // select: false = never sent back from the database unless a query asks for it
    isEmailVerified: {
        type: Boolean,
        default: false
    },
    emailVerifyToken: { type: String, select: false },
    emailVerifyExpires: { type: Date, select: false },
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false }
},
    {
        timestamps: true
    }
)

const userModel = mongoose.model("user", userSchema);

module.exports = userModel;