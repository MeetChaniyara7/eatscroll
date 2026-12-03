const mongoose = require('mongoose');
const reviewModel = require('../models/review.model');
const foodModel = require('../models/food.model');


// work out the average rating of one dish again and save it on the food
// (we store it on the food so the feed can show it without counting every time)
async function updateFoodRating(foodId) {

    // $group adds up all reviews of this food: average of "rating" and how many there are
    const result = await reviewModel.aggregate([
        { $match: { food: new mongoose.Types.ObjectId(foodId) } },
        { $group: { _id: "$food", average: { $avg: "$rating" }, count: { $sum: 1 } } }
    ])

    const average = result.length > 0 ? Math.round(result[ 0 ].average * 10) / 10 : 0 // e.g. 4.333 -> 4.3
    const count = result.length > 0 ? result[ 0 ].count : 0

    await foodModel.findByIdAndUpdate(foodId, {
        averageRating: average,
        ratingsCount: count
    })

    return { averageRating: average, ratingsCount: count }
}


// reviews of one dish, newest first, plus the logged-in user's own review (if any)
async function getReviews(req, res) {

    const { foodId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(foodId)) {
        return res.status(400).json({ message: "Invalid food id" });
    }

    const food = await foodModel.findById(foodId)

    if (!food) {
        return res.status(404).json({ message: "Food not found" });
    }

    const reviews = await reviewModel.find({ food: foodId })
        .sort({ createdAt: -1 })
        .limit(50)
        .populate('user', 'fullName avatar')

    // optional login: req.user is set if a user is logged in
    let myReview = null;
    if (req.user) {
        myReview = reviews.find((review) => review.user?._id.toString() === req.user._id.toString()) || null
    }

    res.status(200).json({
        message: "Reviews fetched successfully",
        averageRating: food.averageRating,
        ratingsCount: food.ratingsCount,
        reviews,
        myReview
    });
}


// add a review, or change your review if you already wrote one for this dish
// body: { rating: 1-5, text (optional) }
async function saveReview(req, res) {

    const { foodId } = req.params;
    const rating = Number(req.body.rating);
    const text = (req.body.text || "").trim();

    if (!mongoose.Types.ObjectId.isValid(foodId)) {
        return res.status(400).json({ message: "Invalid food id" });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return res.status(400).json({ message: "Rating must be 1 to 5 stars" });
    }

    if (text.length > 300) {
        return res.status(400).json({ message: "Review can be at most 300 characters" });
    }

    const food = await foodModel.findById(foodId)

    if (!food) {
        return res.status(404).json({ message: "Food not found" });
    }

    // upsert: update the user's review for this dish, or create it if there is none
    const review = await reviewModel.findOneAndUpdate(
        { user: req.user._id, food: foodId },
        { rating: rating, text: text },
        { new: true, upsert: true, runValidators: true }
    ).populate('user', 'fullName avatar')

    const { averageRating, ratingsCount } = await updateFoodRating(foodId)

    res.status(200).json({
        message: "Thanks for your review!",
        review,
        averageRating,
        ratingsCount
    });
}


// delete your own review of this dish
async function deleteReview(req, res) {

    const { foodId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(foodId)) {
        return res.status(400).json({ message: "Invalid food id" });
    }

    const deleted = await reviewModel.findOneAndDelete({ user: req.user._id, food: foodId })

    if (!deleted) {
        return res.status(404).json({ message: "You haven't reviewed this dish" });
    }

    const { averageRating, ratingsCount } = await updateFoodRating(foodId)

    res.status(200).json({
        message: "Review deleted",
        averageRating,
        ratingsCount
    });
}


module.exports = {
    getReviews,
    saveReview,
    deleteReview
}
