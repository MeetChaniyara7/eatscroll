const likeModel = require("../models/likes.model")
const saveModel = require("../models/save.model")
const commentModel = require("../models/comment.model")
const reviewModel = require("../models/review.model")
const reportModel = require("../models/report.model")
const foodModel = require("../models/food.model")
const storageService = require("../services/storage.service")


// adds isLiked and isSaved (for this user) to every food in the list
// used by the feed, search and the liked dishes page
async function addLikedAndSaved(foodItems, userId) {

    // find what this user has liked and saved
    const likes = await likeModel.find({ user: userId })
    const saves = await saveModel.find({ user: userId })

    const likedFoodIds = likes.map((like) => like.food.toString())
    const savedFoodIds = saves.map((save) => save.food.toString())

    return foodItems.map((food) => ({
        ...food.toObject(),
        isLiked: likedFoodIds.includes(food._id.toString()),
        isSaved: savedFoodIds.includes(food._id.toString())
    }))
}

// deletes a food, its video on ImageKit, and everything attached to it (likes, saves, comments, reviews, reports)
// used when a partner deletes their own dish, and when an admin removes a reported video
async function removeFood(food) {

    // older foods were uploaded before we saved the fileId, so only delete when we have it
    if (food.videoFileId) {
        try {
            await storageService.deleteFile(food.videoFileId)
        } catch (err) {
            // if ImageKit fails we still delete the food, so nobody is stuck
            console.log("Could not delete video from ImageKit:", err.message)
        }
    }

    await likeModel.deleteMany({ food: food._id })
    await saveModel.deleteMany({ food: food._id })
    await commentModel.deleteMany({ food: food._id })
    await reviewModel.deleteMany({ food: food._id })
    await reportModel.deleteMany({ food: food._id })
    await foodModel.deleteOne({ _id: food._id })
}

module.exports = {
    addLikedAndSaved,
    removeFood
}
