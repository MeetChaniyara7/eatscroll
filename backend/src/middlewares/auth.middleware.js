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

// for public pages that show a little more when a user is logged in (e.g. "Following" button)
// never blocks: if there is a valid user login, req.user is set, otherwise it just continues
async function authOptionalUserMiddleware(req, res, next) {

    const token = req.cookies.token;

    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET)
            if (decoded.role === "user") {
                req.user = await userModel.findById(decoded.id)
            }
        } catch (err) {
            // bad or old token: carry on as a guest
        }
    }

    next()
}

// for routes that both users and food partners can use (e.g. "send me the verification email again")
// sets req.account (the user or partner) and req.role ("user" or "partner")
async function authAnyMiddleware(req, res, next) {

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

    const account = decoded.role === "partner"
        ? await foodPartnerModel.findById(decoded.id)
        : await userModel.findById(decoded.id)

    if (!account) {
        return res.status(401).json({
            message: "Account not found, please login again"
        })
    }

    req.account = account
    req.role = decoded.role

    next()
}

module.exports = {
    authAnyMiddleware,
    authFoodPartnerMiddleware,
    authUserMiddleware,
    authOptionalUserMiddleware
}
