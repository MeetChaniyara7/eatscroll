const mongoose = require('mongoose');
const userModel = require('../models/user.model');
const foodPartnerModel = require('../models/foodpartner.model');
const foodModel = require('../models/food.model');
const orderModel = require('../models/order.model');
const reportModel = require('../models/report.model');
const { removeFood } = require('../utils/food.utils');
const { notifyPartner } = require('../socket');


// numbers for the top of the admin page
async function getAdminStats(req, res) {

    // countDocuments counts without loading the documents
    // $ne = "not equal": older accounts have no role saved, so we count everyone who is not an admin
    const users = await userModel.countDocuments({ role: { $ne: "admin" } })
    const partners = await foodPartnerModel.countDocuments()
    const pendingPartners = await foodPartnerModel.countDocuments({ isApproved: false })
    const foods = await foodModel.countDocuments()
    const orders = await orderModel.countDocuments()
    const reportedFoods = (await reportModel.distinct("food")).length // how many different videos are reported

    res.status(200).json({
        message: "Stats fetched successfully",
        stats: { users, partners, pendingPartners, foods, orders, reportedFoods }
    });
}


// restaurants, newest first. ?status=pending (waiting for approval) or ?status=approved
async function getPartners(req, res) {

    const filter = {}
    if (req.query.status === "pending") filter.isApproved = false
    if (req.query.status === "approved") filter.isApproved = true

    const partners = await foodPartnerModel.find(filter)
        .sort({ createdAt: -1 })
        .limit(100)
        .select("name contactName email phone address avatar isApproved createdAt")

    res.status(200).json({
        message: "Partners fetched successfully",
        partners
    });
}


// approve a restaurant (or take the approval back)
// body: { isApproved: true / false }
async function setPartnerApproval(req, res) {

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ message: "Invalid partner id" });
    }

    if (typeof req.body.isApproved !== "boolean") {
        return res.status(400).json({ message: "isApproved must be true or false" });
    }

    const partner = await foodPartnerModel.findByIdAndUpdate(req.params.id, { isApproved: req.body.isApproved }, { new: true })
        .select("name contactName email phone address avatar isApproved createdAt")

    if (!partner) {
        return res.status(404).json({ message: "Partner not found" });
    }

    // real-time: tell the restaurant straight away
    if (partner.isApproved) {
        notifyPartner(partner._id, "partner:approved", { message: "Your store is approved! You can upload dishes now." })
    }

    res.status(200).json({
        message: partner.isApproved ? partner.name + " approved" : partner.name + " is no longer approved",
        partner
    });
}


// reported videos, the most reported first
async function getReports(req, res) {

    // group the reports by video: how many reports, which reasons, when the last one came
    const groups = await reportModel.aggregate([
        { $group: { _id: "$food", count: { $sum: 1 }, reasons: { $addToSet: "$reason" }, lastReportedAt: { $max: "$createdAt" } } },
        { $sort: { count: -1, lastReportedAt: -1 } },
        { $limit: 100 }
    ])

    // add the video details (name, video link, restaurant) to every group
    const foods = await foodModel.find({ _id: { $in: groups.map((g) => g._id) } }).populate("foodPartner", "name")

    const reports = groups
        .map((group) => ({
            food: foods.find((food) => food._id.toString() === group._id.toString()),
            count: group.count,
            reasons: group.reasons,
            lastReportedAt: group.lastReportedAt
        }))
        .filter((report) => report.food) // skip reports of videos that no longer exist

    res.status(200).json({
        message: "Reports fetched successfully",
        reports
    });
}


// remove a reported video (and everything attached to it)
async function removeReportedFood(req, res) {

    if (!mongoose.Types.ObjectId.isValid(req.params.foodId)) {
        return res.status(400).json({ message: "Invalid food id" });
    }

    const food = await foodModel.findById(req.params.foodId)

    if (!food) {
        return res.status(404).json({ message: "Food not found" });
    }

    await removeFood(food) // also deletes its reports

    res.status(200).json({ message: "Video removed" });
}


// the video is fine: delete its reports
async function dismissReports(req, res) {

    if (!mongoose.Types.ObjectId.isValid(req.params.foodId)) {
        return res.status(400).json({ message: "Invalid food id" });
    }

    const result = await reportModel.deleteMany({ food: req.params.foodId })

    res.status(200).json({ message: result.deletedCount + " report(s) dismissed" });
}


// users, newest first. ?q= searches name or email
async function getUsers(req, res) {

    const filter = { role: { $ne: "admin" } } // everyone except admins (older accounts have no role saved)

    if (req.query.q) {
        // escape special characters so the search text is used as plain text
        const safeText = req.query.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        filter.$or = [
            { fullName: { $regex: safeText, $options: "i" } },
            { email: { $regex: safeText, $options: "i" } }
        ]
    }

    const users = await userModel.find(filter)
        .sort({ createdAt: -1 })
        .limit(100)
        .select("fullName email avatar isBanned createdAt")

    res.status(200).json({
        message: "Users fetched successfully",
        users
    });
}


// ban or unban a user
// body: { isBanned: true / false }
async function setUserBan(req, res) {

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ message: "Invalid user id" });
    }

    if (typeof req.body.isBanned !== "boolean") {
        return res.status(400).json({ message: "isBanned must be true or false" });
    }

    // role not admin -> an admin can't ban another admin (or themselves)
    const user = await userModel.findOneAndUpdate({ _id: req.params.id, role: { $ne: "admin" } }, { isBanned: req.body.isBanned }, { new: true })
        .select("fullName email avatar isBanned createdAt")

    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
        message: user.isBanned ? user.fullName + " banned" : user.fullName + " unbanned",
        user
    });
}


module.exports = {
    getAdminStats,
    getPartners,
    setPartnerApproval,
    getReports,
    removeReportedFood,
    dismissReports,
    getUsers,
    setUserBan
}
