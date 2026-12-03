const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    video: {
        type: String,
        required: true,
    },
    // ImageKit's id for the video, needed to delete the file when the food is deleted
    videoFileId: {
        type: String
    },
    description: {
        type: String,
    },
    // optional extra details (used more in Phase 4)
    price: {
        type: Number,
        min: 0
    },
    category: {
        type: String
    },
    tags: [ {
        type: String
    } ],
    isVeg: {
        type: Boolean // true = veg, false = non-veg, empty = not set
    },
    // how many times the video was watched for 3+ seconds
    views: {
        type: Number,
        default: 0
    },
    foodPartner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "foodpartner"
    },
    likeCount: {
        type: Number,
        default: 0
    },
    savesCount: {
        type: Number,
        default: 0
    },
    commentsCount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
})


const foodModel = mongoose.model("food", foodSchema);


module.exports = foodModel;