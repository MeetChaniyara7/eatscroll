const mongoose = require('mongoose');
const commentModel = require('../models/comment.model');
const foodModel = require('../models/food.model');
const { notifyPartner } = require('../socket');


// all comments of one food, newest first
async function getComments(req, res) {

    const { foodId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(foodId)) {
        return res.status(400).json({
            message: "Invalid food id"
        })
    }

    // populate replaces the user id with the user's name and avatar
    const comments = await commentModel.find({ food: foodId })
        .sort({ createdAt: -1 })
        .populate('user', 'fullName avatar')

    res.status(200).json({
        message: "Comments fetched successfully",
        comments
    })
}


async function addComment(req, res) {

    const { foodId } = req.params;
    const { text } = req.body;

    if (!mongoose.Types.ObjectId.isValid(foodId)) {
        return res.status(400).json({
            message: "Invalid food id"
        })
    }

    if (!text || !text.trim()) {
        return res.status(400).json({
            message: "Comment can't be empty"
        })
    }

    if (text.length > 300) {
        return res.status(400).json({
            message: "Comment can be at most 300 characters"
        })
    }

    const food = await foodModel.findById(foodId)

    if (!food) {
        return res.status(404).json({
            message: "Food not found"
        })
    }

    const comment = await commentModel.create({
        user: req.user._id,
        food: foodId,
        text: text.trim()
    })

    await foodModel.findByIdAndUpdate(foodId, {
        $inc: { commentsCount: 1 }
    })

    // send the comment back with the user's name, so the frontend can show it straight away
    await comment.populate('user', 'fullName avatar')

    // real-time: tell the restaurant about the new comment
    notifyPartner(food.foodPartner, "food:commented", {
        message: req.user.fullName + " commented on " + food.name + ": " + comment.text.slice(0, 60)
    })

    res.status(201).json({
        message: "Comment added successfully",
        comment
    })
}


async function deleteComment(req, res) {

    const { commentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(commentId)) {
        return res.status(400).json({
            message: "Invalid comment id"
        })
    }

    const comment = await commentModel.findById(commentId)

    if (!comment) {
        return res.status(404).json({
            message: "Comment not found"
        })
    }

    // you can only delete your own comments
    if (comment.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({
            message: "You can only delete your own comments"
        })
    }

    await commentModel.deleteOne({ _id: commentId })

    await foodModel.findByIdAndUpdate(comment.food, {
        $inc: { commentsCount: -1 }
    })

    res.status(200).json({
        message: "Comment deleted successfully"
    })
}


module.exports = {
    getComments,
    addComment,
    deleteComment
}
