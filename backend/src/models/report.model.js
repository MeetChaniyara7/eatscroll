const mongoose = require('mongoose');


// the reasons a user can pick when reporting a video
const REPORT_REASONS = [ "Spam", "Not food", "Offensive", "Misleading", "Other" ]


// a user reported a food video (admins see these on the admin page)
const reportSchema = new mongoose.Schema({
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
    reason: {
        type: String,
        enum: REPORT_REASONS,
        required: true
    }
}, {
    timestamps: true
})

// a user can report the same video only once
reportSchema.index({ user: 1, food: 1 }, { unique: true })

const reportModel = mongoose.model('report', reportSchema);

module.exports = reportModel;
module.exports.REPORT_REASONS = REPORT_REASONS;
