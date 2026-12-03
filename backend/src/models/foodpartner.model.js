const mongoose = require('mongoose');

const foodPartnerSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    contactName: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    address: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    // store photo and banner image (links on ImageKit) + their ids for deleting old ones
    avatar: {
        type: String
    },
    avatarFileId: {
        type: String
    },
    coverImage: {
        type: String
    },
    coverFileId: {
        type: String
    },
    followersCount: {
        type: Number,
        default: 0
    },
    // new restaurants must be approved by an admin before they can upload videos
    isApproved: {
        type: Boolean,
        default: false
    },
    // where the restaurant is, in MongoDB's "GeoJSON Point" format
    // careful: coordinates are [ longitude, latitude ] (longitude first!)
    location: {
        type: {
            type: String,
            enum: [ "Point" ]
        },
        coordinates: {
            type: [ Number ],
            default: undefined // no location until the partner sets one
        }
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
}, {
    timestamps: true
})

// 2dsphere index: lets MongoDB find restaurants near a point on the map (used by "Near me")
foodPartnerSchema.index({ location: "2dsphere" })

const foodPartnerModel = mongoose.model("foodpartner", foodPartnerSchema);

module.exports = foodPartnerModel;