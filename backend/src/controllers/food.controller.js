const mongoose = require('mongoose');
const foodModel = require('../models/food.model');
const storageService = require('../services/storage.service');
const likeModel = require("../models/likes.model")
const saveModel = require("../models/save.model")
const { v4: uuid } = require("uuid")


async function createFood(req, res) {

    if (!req.file) {
        return res.status(400).json({
            message: "Please upload a video"
        })
    }

    if (!req.body.name || !req.body.name.trim()) {
        return res.status(400).json({
            message: "Food name is required"
        })
    }

    const { name, description, price, category, tags, isVeg } = req.body;

    if (description && description.length > 300) {
        return res.status(400).json({
            message: "Description can be at most 300 characters"
        })
    }

    // price is optional, but if it is sent it must be a number of 0 or more
    if (price && (isNaN(price) || Number(price) < 0)) {
        return res.status(400).json({
            message: "Price must be a positive number"
        })
    }

    // tags come as one text like "spicy, veg, lunch" -> [ "spicy", "veg", "lunch" ]
    const tagList = tags
        ? tags.split(",").map((tag) => tag.trim().toLowerCase()).filter((tag) => tag !== "")
        : [];

    const fileUploadResult = await storageService.uploadFile(req.file.buffer, uuid())

    const foodItem = await foodModel.create({
        name: name,
        description: description,
        price: price ? Number(price) : undefined,
        category: category || undefined,
        tags: tagList,
        // form data sends text, so "true" / "false" -> true / false (empty = not set)
        isVeg: isVeg === "true" ? true : isVeg === "false" ? false : undefined,
        video: fileUploadResult.url,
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
    const foodItems = await foodModel.find({})
        .sort({ _id: -1 })
        .populate('foodPartner', 'name')

    // find what this user has liked and saved
    const likes = await likeModel.find({ user: req.user._id })
    const saves = await saveModel.find({ user: req.user._id })

    const likedFoodIds = likes.map((like) => like.food.toString())
    const savedFoodIds = saves.map((save) => save.food.toString())

    // add isLiked and isSaved to every food item
    const foodItemsWithStatus = foodItems.map((food) => ({
        ...food.toObject(),
        isLiked: likedFoodIds.includes(food._id.toString()),
        isSaved: savedFoodIds.includes(food._id.toString())
    }))

    res.status(200).json({
        message: "Food items fetched successfully",
        foodItems: foodItemsWithStatus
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
            populate: { path: 'foodPartner', select: 'name' }
        });

    // skip saves whose food was deleted
    const savedFoodsThatExist = savedFoods.filter((save) => save.food !== null)

    // an empty list is not an error, so always send 200
    res.status(200).json({
        message: "Saved foods retrieved successfully",
        savedFoods: savedFoodsThatExist
    });

}


module.exports = {
    createFood,
    getFoodItems,
    likeFood,
    saveFood,
    getSaveFood
}
