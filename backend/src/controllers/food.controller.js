const mongoose = require('mongoose');
const foodModel = require('../models/food.model');
const foodPartnerModel = require('../models/foodpartner.model');
const storageService = require('../services/storage.service');
const likeModel = require("../models/likes.model")
const saveModel = require("../models/save.model")
const commentModel = require("../models/comment.model")
const reviewModel = require("../models/review.model")
const followModel = require("../models/follow.model")
const { v4: uuid } = require("uuid")
const { addLikedAndSaved } = require("../utils/food.utils")
const { notifyPartner } = require("../socket")


// checks the food details sent by the partner (used by create and update)
// returns an error message, or null when everything is fine
function checkFoodDetails(body) {
    const { name, description, price } = body;

    if (!name || !name.trim()) {
        return "Food name is required"
    }

    if (description && description.length > 300) {
        return "Description can be at most 300 characters"
    }

    // price is optional, but if it is sent it must be a number of 0 or more
    if (price && (isNaN(price) || Number(price) < 0)) {
        return "Price must be a positive number"
    }

    return null
}

// turns the sent details into the values we save in the database
function getFoodDetails(body) {
    const { name, description, price, category, tags, isVeg } = body;

    // tags come as one text like "spicy, veg, lunch" -> [ "spicy", "veg", "lunch" ]
    const tagList = tags
        ? String(tags).split(",").map((tag) => tag.trim().toLowerCase()).filter((tag) => tag !== "")
        : [];

    return {
        name: name.trim(),
        description: description,
        price: price ? Number(price) : undefined,
        category: category || undefined,
        tags: tagList,
        // form data sends text, so "true" / "false" -> true / false (empty = not set)
        isVeg: isVeg === true || isVeg === "true" ? true : isVeg === false || isVeg === "false" ? false : undefined
    }
}


async function createFood(req, res) {

    if (!req.file) {
        return res.status(400).json({
            message: "Please upload a video"
        })
    }

    const errorMessage = checkFoodDetails(req.body)

    if (errorMessage) {
        return res.status(400).json({
            message: errorMessage
        })
    }

    const fileUploadResult = await storageService.uploadFile(req.file.buffer, uuid())

    const foodItem = await foodModel.create({
        ...getFoodDetails(req.body),
        video: fileUploadResult.url,
        videoFileId: fileUploadResult.fileId,
        foodPartner: req.foodPartner._id
    })

    res.status(201).json({
        message: "food created successfully",
        food: foodItem
    })

}

async function getFoodItems(req, res) {

    // newest first (_id contains the time it was created)
    // populate replaces the foodPartner id with the partner's name
    // cursor pagination: the frontend sends the _id of the last food it has,
    // and we send the next foods that are older than that one
    // GET /api/food?limit=10              -> first page
    // GET /api/food?limit=10&cursor=<id>  -> next page
    // GET /api/food?feed=following        -> only restaurants this user follows
    // GET /api/food?feed=trending         -> most viewed foods (top 30, no next page)
    const { cursor, feed } = req.query;

    // "Trending" tab: most viewed first. Cursor pages don't work when sorting by views
    // (the order isn't by _id), so we simply send the top 30 in one go.
    if (feed === "trending") {
        const trendingItems = await foodModel.find({})
            .sort({ views: -1, _id: -1 })
            .limit(30)
            .populate('foodPartner', 'name avatar')

        return res.status(200).json({
            message: "Trending food items fetched successfully",
            foodItems: await addLikedAndSaved(trendingItems, req.user._id),
            nextCursor: null
        })
    }
    const limit = Math.min(Number(req.query.limit) || 10, 30); // max 30 per page

    const filter = {};

    if (cursor) {
        if (!mongoose.Types.ObjectId.isValid(cursor)) {
            return res.status(400).json({
                message: "Invalid cursor"
            })
        }
        filter._id = { $lt: cursor } // older than the last food the frontend has
    }

    // "Following" tab: only foods from restaurants this user follows
    if (feed === "following") {
        const follows = await followModel.find({ user: req.user._id })
        filter.foodPartner = { $in: follows.map((follow) => follow.foodPartner) }
    }

    // ask for one extra food: if it exists, there is another page after this one
    const foodItems = await foodModel.find(filter)
        .sort({ _id: -1 })
        .limit(limit + 1)
        .populate('foodPartner', 'name avatar')

    const hasMore = foodItems.length > limit
    const pageItems = foodItems.slice(0, limit)
    const nextCursor = hasMore ? pageItems[ pageItems.length - 1 ]._id : null

    res.status(200).json({
        message: "Food items fetched successfully",
        foodItems: await addLikedAndSaved(pageItems, req.user._id),
        nextCursor: nextCursor // null = no more foods
    })
}


// search foods by words, and filter by category, veg and price
// GET /api/food/search?q=paneer&category=Healthy&isVeg=true&maxPrice=300
async function searchFoods(req, res) {

    const { q, category, isVeg, minPrice, maxPrice } = req.query;

    // build the filter step by step, only with the options that were sent
    const filter = {};

    if (q && q.trim()) {
        // restaurants whose name contains the words (case-insensitive)
        // escape special characters so text like "a+b" doesn't break the search
        const safeText = q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const matchingPartners = await foodPartnerModel.find({ name: { $regex: safeText, $options: "i" } }).select("_id")
        const partnerIds = matchingPartners.map((partner) => partner._id)

        // food matches the words (text index) OR comes from a matching restaurant
        filter.$or = [
            { $text: { $search: q.trim() } },
            { foodPartner: { $in: partnerIds } }
        ]
    }

    if (category) {
        filter.category = category
    }

    if (isVeg === "true" || isVeg === "false") {
        filter.isVeg = isVeg === "true"
    }

    if (minPrice || maxPrice) {
        filter.price = {}
        if (minPrice) filter.price.$gte = Number(minPrice) // greater than or equal
        if (maxPrice) filter.price.$lte = Number(maxPrice) // less than or equal
    }

    const foodItems = await foodModel.find(filter)
        .sort({ _id: -1 })
        .limit(50)
        .populate('foodPartner', 'name avatar')

    res.status(200).json({
        message: "Search results",
        foodItems: await addLikedAndSaved(foodItems, req.user._id)
    })
}


async function likeFood(req, res) {
    const { foodId } = req.body;
    const user = req.user;

    if (!mongoose.Types.ObjectId.isValid(foodId)) {
        return res.status(400).json({
            message: "Invalid food id"
        })
    }

    const food = await foodModel.findById(foodId)

    if (!food) {
        return res.status(404).json({
            message: "Food not found"
        })
    }

    const isAlreadyLiked = await likeModel.findOne({
        user: user._id,
        food: foodId
    })

    if (isAlreadyLiked) {
        await likeModel.deleteOne({
            user: user._id,
            food: foodId
        })

        await foodModel.findByIdAndUpdate(foodId, {
            $inc: { likeCount: -1 }
        })

        return res.status(200).json({
            message: "Food unliked successfully"
        })
    }

    const like = await likeModel.create({
        user: user._id,
        food: foodId
    })

    await foodModel.findByIdAndUpdate(foodId, {
        $inc: { likeCount: 1 }
    })

    // real-time: tell the restaurant someone liked their dish
    notifyPartner(food.foodPartner, "food:liked", {
        message: user.fullName + " liked " + food.name
    })

    res.status(201).json({
        message: "Food liked successfully",
        like
    })

}

async function saveFood(req, res) {

    const { foodId } = req.body;
    const user = req.user;

    if (!mongoose.Types.ObjectId.isValid(foodId)) {
        return res.status(400).json({
            message: "Invalid food id"
        })
    }

    const food = await foodModel.findById(foodId)

    if (!food) {
        return res.status(404).json({
            message: "Food not found"
        })
    }

    const isAlreadySaved = await saveModel.findOne({
        user: user._id,
        food: foodId
    })

    if (isAlreadySaved) {
        await saveModel.deleteOne({
            user: user._id,
            food: foodId
        })

        await foodModel.findByIdAndUpdate(foodId, {
            $inc: { savesCount: -1 }
        })

        return res.status(200).json({
            message: "Food unsaved successfully"
        })
    }

    const save = await saveModel.create({
        user: user._id,
        food: foodId
    })

    await foodModel.findByIdAndUpdate(foodId, {
        $inc: { savesCount: 1 }
    })

    res.status(201).json({
        message: "Food saved successfully",
        save
    })

}

async function getSaveFood(req, res) {

    const user = req.user;

    // populate the food, and inside it the food partner's name
    const savedFoods = await saveModel.find({ user: user._id })
        .sort({ _id: -1 })
        .populate({
            path: 'food',
            populate: { path: 'foodPartner', select: 'name avatar' }
        });

    // skip saves whose food was deleted
    const savedFoodsThatExist = savedFoods.filter((save) => save.food !== null)

    // an empty list is not an error, so always send 200
    res.status(200).json({
        message: "Saved foods retrieved successfully",
        savedFoods: savedFoodsThatExist
    });

}


// all foods of the logged-in partner (for the dashboard), newest first
async function getMyFoods(req, res) {

    const foodItems = await foodModel.find({ foodPartner: req.foodPartner._id })
        .sort({ _id: -1 })

    res.status(200).json({
        message: "Your food items fetched successfully",
        foodItems
    })
}


// find a food and check that it belongs to the logged-in partner
// returns { food } or { status, message } when something is wrong
async function findOwnFood(foodId, foodPartnerId) {

    if (!mongoose.Types.ObjectId.isValid(foodId)) {
        return { status: 400, message: "Invalid food id" }
    }

    const food = await foodModel.findById(foodId)

    if (!food) {
        return { status: 404, message: "Food not found" }
    }

    if (food.foodPartner.toString() !== foodPartnerId.toString()) {
        return { status: 403, message: "You can only change your own food" }
    }

    return { food }
}


// edit the details of a food (the video itself can't be changed)
async function updateFood(req, res) {

    const result = await findOwnFood(req.params.id, req.foodPartner._id)

    if (!result.food) {
        return res.status(result.status).json({ message: result.message })
    }

    const errorMessage = checkFoodDetails(req.body)

    if (errorMessage) {
        return res.status(400).json({
            message: errorMessage
        })
    }

    // { new: true } returns the food after the update
    const updatedFood = await foodModel.findByIdAndUpdate(req.params.id, getFoodDetails(req.body), { new: true })

    res.status(200).json({
        message: "Food updated successfully",
        food: updatedFood
    })
}


// delete a food, its video on ImageKit, and its likes, saves and comments
async function deleteFood(req, res) {

    const result = await findOwnFood(req.params.id, req.foodPartner._id)

    if (!result.food) {
        return res.status(result.status).json({ message: result.message })
    }

    const food = result.food

    // older foods were uploaded before we saved the fileId, so only delete when we have it
    if (food.videoFileId) {
        try {
            await storageService.deleteFile(food.videoFileId)
        } catch (err) {
            // if ImageKit fails we still delete the food, so the partner isn't stuck
            console.log("Could not delete video from ImageKit:", err.message)
        }
    }

    await likeModel.deleteMany({ food: food._id })
    await saveModel.deleteMany({ food: food._id })
    await commentModel.deleteMany({ food: food._id })
    await reviewModel.deleteMany({ food: food._id })
    await foodModel.deleteOne({ _id: food._id })

    res.status(200).json({
        message: "Food deleted successfully"
    })
}


// count one view (the frontend calls this after 3 seconds of watching)
async function addView(req, res) {

    const foodId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(foodId)) {
        return res.status(400).json({
            message: "Invalid food id"
        })
    }

    // $inc adds 1 in the database directly, so two views at the same time are both counted
    const food = await foodModel.findByIdAndUpdate(foodId, { $inc: { views: 1 } }, { new: true })

    if (!food) {
        return res.status(404).json({
            message: "Food not found"
        })
    }

    res.status(200).json({
        message: "View counted",
        views: food.views
    })
}


module.exports = {
    addView,
    searchFoods,
    getMyFoods,
    updateFood,
    deleteFood,
    createFood,
    getFoodItems,
    likeFood,
    saveFood,
    getSaveFood
}
