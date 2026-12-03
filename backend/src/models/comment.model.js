const mongoose = require('mongoose');


const commentSchema = new mongoose.Schema({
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
    text: {
        type: String,
        required: true,
        maxlength: 300
    }
}, {
    timestamps: true
})

// we always look up comments by food, newest first, so index that
commentSchema.index({ food: 1, createdAt: -1 })

const commentModel = mongoose.model('comment', commentSchema);

module.exports = commentModel;
