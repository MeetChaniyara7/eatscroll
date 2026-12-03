const foodPartnerModel = require("../models/foodpartner.model")
const userModel = require("../models/user.model")
const jwt = require("jsonwebtoken");


async function authFoodPartnerMiddleware(req, res, next) {

    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({
            message: "Please login first"
        })
    }

    let decoded;

    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET)
    } catch (err) {
        return res.status(401).json({
            message: "Invalid token"
        })
    }

    // a normal user can't use food partner routes
    if (decoded.role !== "partner") {
        return res.status(403).json({
            message: "Only food partners can do this"
        })
    }

    const foodPartner = await foodPartnerModel.findById(decoded.id);

    // account was deleted after the token was created
    if (!foodPartner) {
        return res.status(401).json({
            message: "Account not found, please login again"
        })
    }

    req.foodPartner = foodPartner

    next()

}

async function authUserMiddleware(req, res, next) {

    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({
            message: "Please login first"
        })
    }

    let decoded;

    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET)
    } catch (err) {
        return res.status(401).json({
            message: "Invalid token"
        })
    }

    // a food partner can't use user routes
    if (decoded.role !== "user") {
        return res.status(403).json({
            message: "Only users can do this"
        })
    }

    const user = await userModel.findById(decoded.id);

    // account was deleted after the token was created
    if (!user) {
        return res.status(401).json({
            message: "Account not found, please login again"
        })
    }

    req.user = user

    next()

}

module.exports = {
    authFoodPartnerMiddleware,
    authUserMiddleware
}
