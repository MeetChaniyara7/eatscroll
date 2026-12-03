const mongoose = require('mongoose');


// a star rating (1 to 5) with an optional short review, from one user for one dish
const reviewSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    food: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'food',
        required: true
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    text: {
        type: String,
        maxlength: 300
    }
}, {
    timestamps: true
})

// one review per user per dish (posting again updates the old review)
reviewSchema.index({ user: 1, food: 1 }, { unique: true })

// we list reviews by food, newest first
reviewSchema.index({ food: 1, createdAt: -1 })

const reviewModel = mongoose.model('review', reviewSchema);

module.exports = reviewModel;
