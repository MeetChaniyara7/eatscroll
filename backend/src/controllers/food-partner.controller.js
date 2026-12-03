const mongoose = require('mongoose');
const foodPartnerModel = require('../models/foodpartner.model');
const foodModel = require('../models/food.model');

async function getFoodPartnerById(req, res) {

    const foodPartnerId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(foodPartnerId)) {
        return res.status(400).json({ message: "Invalid food partner id" });
    }

    // never send the password (or the login email) to the browser
    const foodPartner = await foodPartnerModel.findById(foodPartnerId).select("-password -email")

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

module.exports = {
    getFoodPartnerById
};
