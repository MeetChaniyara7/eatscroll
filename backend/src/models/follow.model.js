const mongoose = require('mongoose');


// a user following a food partner (restaurant)
const followSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    foodPartner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'foodpartner',
        required: true
    }
}, {
    timestamps: true
})

// a user can follow the same restaurant only once
followSchema.index({ user: 1, foodPartner: 1 }, { unique: true })

const followModel = mongoose.model('follow', followSchema);

module.exports = followModel;
