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
    },
    // average of all star ratings (0 = not rated yet) and how many ratings there are
    // worked out again every time a review is added, changed or deleted (review.controller.js)
    averageRating: {
        type: Number,
        default: 0
    },
    ratingsCount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
})


// text index: lets us search words in the name, tags, category and description
// weights: a match in the name counts more than a match in the description
foodSchema.index(
    { name: "text", tags: "text", category: "text", description: "text" },
    { weights: { name: 10, tags: 5, category: 3, description: 1 } }
)

// normal index: we often look up foods by their food partner
foodSchema.index({ foodPartner: 1 })

const foodModel = mongoose.model("food", foodSchema);


module.exports = foodModel;