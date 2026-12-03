const likeModel = require("../models/likes.model")
const saveModel = require("../models/save.model")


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

module.exports = {
    addLikedAndSaved
}
