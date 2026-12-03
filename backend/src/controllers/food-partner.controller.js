const mongoose = require('mongoose');
const foodPartnerModel = require('../models/foodpartner.model');
const foodModel = require('../models/food.model');
const followModel = require('../models/follow.model');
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
    let totalStars = 0;    // every rating of every dish added together
    let ratingsCount = 0;

    foodItemsByFoodPartner.forEach((food) => {
        totalLikes += food.likeCount;
        totalSaves += food.savesCount;
        totalStars += (food.averageRating || 0) * (food.ratingsCount || 0);
        ratingsCount += food.ratingsCount || 0;
    })

    // restaurant rating = average of all ratings of all its dishes (e.g. 4.3)
    const averageRating = ratingsCount > 0 ? Math.round((totalStars / ratingsCount) * 10) / 10 : 0;

    // if a user is logged in (optional login), check if they follow this restaurant
    let isFollowing = false;
    if (req.user) {
        const follow = await followModel.findOne({ user: req.user._id, foodPartner: foodPartnerId })
        isFollowing = follow !== null;
    }

    res.status(200).json({
        message: "Food partner retrieved successfully",
        foodPartner: {
            ...foodPartner.toObject(),
            foodItems: foodItemsByFoodPartner,
            totalMeals: foodItemsByFoodPartner.length,
            totalLikes: totalLikes,
            totalSaves: totalSaves,
            averageRating: averageRating,
            ratingsCount: ratingsCount,
            isFollowing: isFollowing
        }

    });
}


// follow / unfollow a restaurant (the same call toggles it), like likeFood does
async function toggleFollow(req, res) {

    const foodPartnerId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(foodPartnerId)) {
        return res.status(400).json({ message: "Invalid food partner id" });
    }

    const foodPartner = await foodPartnerModel.findById(foodPartnerId)

    if (!foodPartner) {
        return res.status(404).json({ message: "Food partner not found" });
    }

    const existingFollow = await followModel.findOne({ user: req.user._id, foodPartner: foodPartnerId })

    if (existingFollow) {
        await followModel.deleteOne({ _id: existingFollow._id })
        const updated = await foodPartnerModel.findByIdAndUpdate(foodPartnerId, { $inc: { followersCount: -1 } }, { new: true })

        return res.status(200).json({
            message: "Unfollowed",
            isFollowing: false,
            followersCount: updated.followersCount
        });
    }

    await followModel.create({ user: req.user._id, foodPartner: foodPartnerId })
    const updated = await foodPartnerModel.findByIdAndUpdate(foodPartnerId, { $inc: { followersCount: 1 } }, { new: true })

    res.status(201).json({
        message: "Following",
        isFollowing: true,
        followersCount: updated.followersCount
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

// the partner saves where the restaurant is (from the browser's location)
// body: { latitude, longitude }
async function updatePartnerLocation(req, res) {

    const latitude = Number(req.body.latitude);
    const longitude = Number(req.body.longitude);

    if (req.body.latitude == null || req.body.longitude == null || isNaN(latitude) || isNaN(longitude)) {
        return res.status(400).json({ message: "Latitude and longitude are required" });
    }

    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
        return res.status(400).json({ message: "That location is not on the map" });
    }

    const foodPartner = await foodPartnerModel.findByIdAndUpdate(req.foodPartner._id, {
        location: {
            type: "Point",
            coordinates: [ longitude, latitude ] // GeoJSON: longitude first
        }
    }, { new: true }).select("-password -avatarFileId -coverFileId")

    res.status(200).json({
        message: "Store location saved",
        foodPartner
    });
}


// restaurants near a point, closest first
// GET /api/food-partner/nearby?lat=12.97&lng=77.59&km=10
async function getNearbyPartners(req, res) {

    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    const km = Math.min(Number(req.query.km) || 10, 50); // default 10 km, at most 50 km

    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        return res.status(400).json({ message: "Please send a valid lat and lng" });
    }

    // $geoNear uses the 2dsphere index and also tells us how far away each restaurant is
    // (it must be the first step of the aggregation)
    const partners = await foodPartnerModel.aggregate([
        {
            $geoNear: {
                near: { type: "Point", coordinates: [ lng, lat ] },
                distanceField: "distance",  // metres, added to every result
                maxDistance: km * 1000,      // metres
                spherical: true
            }
        },
        { $limit: 30 },
        // only send what the page needs (never the password or email)
        { $project: { name: 1, avatar: 1, address: 1, followersCount: 1, distance: 1 } }
    ])

    res.status(200).json({
        message: "Nearby restaurants",
        foodPartners: partners
    });
}

module.exports = {
    getFoodPartnerById,
    updatePartnerLocation,
    getNearbyPartners,
    toggleFollow,
    uploadPartnerAvatar,
    uploadPartnerCover
};
