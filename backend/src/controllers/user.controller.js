const bcrypt = require('bcryptjs');
const userModel = require('../models/user.model');
const likeModel = require('../models/likes.model');
const storageService = require('../services/storage.service');
const { addLikedAndSaved } = require('../utils/food.utils');
const { v4: uuid } = require("uuid")


// all foods the logged-in user has liked, newest like first
async function getLikedFoods(req, res) {

    // populate the food, and inside it the food partner's name and photo
    const likes = await likeModel.find({ user: req.user._id })
        .sort({ _id: -1 })
        .populate({
            path: 'food',
            populate: { path: 'foodPartner', select: 'name avatar' }
        })

    // skip likes whose food was deleted
    const foods = likes.map((like) => like.food).filter((food) => food !== null)

    res.status(200).json({
        message: "Liked foods fetched successfully",
        foodItems: await addLikedAndSaved(foods, req.user._id)
    })
}


// change your name
async function updateProfile(req, res) {

    const { fullName } = req.body;

    if (!fullName || !fullName.trim()) {
        return res.status(400).json({
            message: "Name can't be empty"
        })
    }

    // { new: true } returns the user after the update, select("-password") hides the password
    const user = await userModel.findByIdAndUpdate(req.user._id, { fullName: fullName.trim() }, { new: true })
        .select("-password -avatarFileId")

    res.status(200).json({
        message: "Profile updated successfully",
        user
    })
}


// upload a new profile photo
async function uploadAvatar(req, res) {

    if (!req.file) {
        return res.status(400).json({
            message: "Please choose an image"
        })
    }

    const uploadResult = await storageService.uploadFile(req.file.buffer, "avatar-" + uuid())

    // delete the old photo from ImageKit (if there was one)
    if (req.user.avatarFileId) {
        try {
            await storageService.deleteFile(req.user.avatarFileId)
        } catch (err) {
            console.log("Could not delete old avatar:", err.message)
        }
    }

    const user = await userModel.findByIdAndUpdate(req.user._id, {
        avatar: uploadResult.url,
        avatarFileId: uploadResult.fileId
    }, { new: true }).select("-password -avatarFileId")

    res.status(200).json({
        message: "Profile photo updated",
        user
    })
}


// change password (you must know the current one)
async function changePassword(req, res) {

    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        return res.status(400).json({
            message: "Current and new password are required"
        })
    }

    if (newPassword.length < 6) {
        return res.status(400).json({
            message: "New password must be at least 6 characters"
        })
    }

    // Google-only accounts have no password yet: they can set one with "Forgot password?"
    if (!req.user.password) {
        return res.status(400).json({ message: "Your account uses Google sign-in. Use \"Forgot password?\" on the login page to set a password." });
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, req.user.password);

    if (!isPasswordValid) {
        return res.status(400).json({
            message: "Current password is wrong"
        })
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await userModel.findByIdAndUpdate(req.user._id, { password: hashedPassword })

    res.status(200).json({
        message: "Password changed successfully"
    })
}


module.exports = {
    getLikedFoods,
    updateProfile,
    uploadAvatar,
    changePassword
}
