const mongoose = require('mongoose');
const foodPartnerModel = require('../models/foodpartner.model');
const foodModel = require('../models/food.model');
const storageService = require('../services/storage.service');
const { v4: uuid } = require('uuid');

async function getFoodPartnerById(req, res) {

    const foodPartnerId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(foodPartnerId)) {
        return res.status(400).json({ message: "Invalid food partner id" });
    }

    // never send the password (or the login email) to the browser
    const foodPartner = await foodPartnerModel.findById(foodPartnerId).select("-password -email -avatarFileId -coverFileId")

    if (!foodPartner) {
        return res.status(404).json({ message: "Food partner not found" });
    }

    const foodItemsByFoodPartner = await foodModel.find({ foodPartner: foodPartnerId }).sort({ _id: -1 })

    // add up likes and saves of all dishes for the profile stats
    let totalLikes = 0;
    let totalSaves = 0;

    foodItemsByFoodPartner.forEach((food) => {
        totalLikes += food.likeCount;
        totalSaves += food.savesCount;
    })

    res.status(200).json({
        message: "Food partner retrieved successfully",
        foodPartner: {
            ...foodPartner.toObject(),
            foodItems: foodItemsByFoodPartner,
            totalMeals: foodItemsByFoodPartner.length,
            totalLikes: totalLikes,
            totalSaves: totalSaves
        }

    });
}

// upload the store photo (type = "avatar") or the banner image (type = "cover")
// one function for both, because they work the same way
async function uploadPartnerImage(req, res, type) {

    if (!req.file) {
        return res.status(400).json({ message: "Please choose an image" });
    }

    // which fields to change in the database
    const urlField = type === "avatar" ? "avatar" : "coverImage";
    const fileIdField = type === "avatar" ? "avatarFileId" : "coverFileId";

    const uploadResult = await storageService.uploadFile(req.file.buffer, type + "-" + uuid())

    // delete the old image from ImageKit (if there was one)
    const oldFileId = req.foodPartner[ fileIdField ];
    if (oldFileId) {
        try {
            await storageService.deleteFile(oldFileId)
        } catch (err) {
            console.log("Could not delete old image:", err.message)
        }
    }

    const foodPartner = await foodPartnerModel.findByIdAndUpdate(req.foodPartner._id, {
        [ urlField ]: uploadResult.url,
        [ fileIdField ]: uploadResult.fileId
    }, { new: true }).select("-password -avatarFileId -coverFileId")

    res.status(200).json({
        message: type === "avatar" ? "Store photo updated" : "Banner updated",
        foodPartner
    });
}

async function uploadPartnerAvatar(req, res) {
    return uploadPartnerImage(req, res, "avatar")
}

async function uploadPartnerCover(req, res) {
    return uploadPartnerImage(req, res, "cover")
}

module.exports = {
    getFoodPartnerById,
    uploadPartnerAvatar,
    uploadPartnerCover
};
