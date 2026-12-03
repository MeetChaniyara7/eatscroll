const userModel = require("../models/user.model")
const foodPartnerModel = require("../models/foodpartner.model")
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sendEmail, buttonEmail } = require('../services/email.service');
const { makeEmailToken, hashEmailToken } = require('../utils/token.utils');


// same cookie settings for every login / register / logout
const cookieOptions = {
    httpOnly: true, // browser JavaScript can't read the cookie (protects against XSS)
    sameSite: "lax", // cookie is not sent from other websites (protects against CSRF)
    secure: process.env.NODE_ENV === "production", // only send over https in production
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days, same as the token
}

// how long the emailed links keep working
const VERIFY_LINK_HOURS = 24
const RESET_LINK_MINUTES = 30

// "user" -> userModel, "partner" -> foodPartnerModel (anything else -> null)
function getModelForRole(role) {
    if (role === "user") return userModel
    if (role === "partner") return foodPartnerModel
    return null
}

// the Ethereal preview link is handy while developing, but is never sent to the browser in production
function devPreview(previewUrl) {
    return process.env.NODE_ENV === "production" ? undefined : previewUrl
}

// email a "verify your email" link to a user or partner (link works for 24 hours)
async function sendVerificationEmail(account, role) {

    const { token, hashedToken } = makeEmailToken()

    account.emailVerifyToken = hashedToken
    account.emailVerifyExpires = Date.now() + VERIFY_LINK_HOURS * 60 * 60 * 1000
    await account.save()

    const link = (process.env.CLIENT_URL || "http://localhost:5173") + "/verify-email?token=" + token + "&role=" + role
    const name = account.fullName || account.name

    return sendEmail({
        to: account.email,
        subject: "Verify your eatscroll email",
        text: "Hi " + name + ", verify your email by opening this link (it works for 24 hours): " + link,
        html: buttonEmail("Hi " + name + " 👋", "Please confirm this is your email address. The link works for 24 hours.", "Verify email", link)
    })
}

// create a token that remembers who logged in and if they are a "user" or a "partner"
function createToken(id, role) {
    return jwt.sign({
        id: id,
        role: role
    }, process.env.JWT_SECRET, { expiresIn: "7d" })
}


async function registerUser(req, res) {

    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
        return res.status(400).json({
            message: "Full name, email and password are required"
        })
    }

    if (!email.includes("@")) {
        return res.status(400).json({
            message: "Please enter a valid email"
        })
    }

    if (password.length < 6) {
        return res.status(400).json({
            message: "Password must be at least 6 characters"
        })
    }

    const isUserAlreadyExists = await userModel.findOne({
        email
    })

    if (isUserAlreadyExists) {
        return res.status(400).json({
            message: "User already exists"
        })
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await userModel.create({
        fullName,
        email,
        password: hashedPassword
    })

    const token = createToken(user._id, "user")

    res.cookie("token", token, cookieOptions)

    // send the "verify your email" email in the background (registration doesn't wait for it)
    sendVerificationEmail(user, "user").catch((err) => console.log("Could not send verification email:", err.message))

    res.status(201).json({
        message: "User registered successfully",
        user: {
            _id: user._id,
            email: user.email,
            fullName: user.fullName,
            isEmailVerified: false
        }
    })

}

async function loginUser(req, res) {

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required"
        })
    }

    const user = await userModel.findOne({
        email
    })

    if (!user) {
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }

    const token = createToken(user._id, "user")

    res.cookie("token", token, cookieOptions)

    res.status(200).json({
        message: "User logged in successfully",
        user: {
            _id: user._id,
            email: user.email,
            fullName: user.fullName,
            avatar: user.avatar,
            isEmailVerified: user.isEmailVerified
        }
    })
}

function logoutUser(req, res) {
    res.clearCookie("token", cookieOptions);
    res.status(200).json({
        message: "User logged out successfully"
    });
}


async function registerFoodPartner(req, res) {

    const { name, email, password, phone, address, contactName } = req.body;

    if (!name || !email || !password || !phone || !address || !contactName) {
        return res.status(400).json({
            message: "All fields are required"
        })
    }

    if (!email.includes("@")) {
        return res.status(400).json({
            message: "Please enter a valid email"
        })
    }

    if (password.length < 6) {
        return res.status(400).json({
            message: "Password must be at least 6 characters"
        })
    }

    const isAccountAlreadyExists = await foodPartnerModel.findOne({
        email
    })

    if (isAccountAlreadyExists) {
        return res.status(400).json({
            message: "Food partner account already exists"
        })
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const foodPartner = await foodPartnerModel.create({
        name,
        email,
        password: hashedPassword,
        phone,
        address,
        contactName
    })

    const token = createToken(foodPartner._id, "partner")

    res.cookie("token", token, cookieOptions)

    // send the "verify your email" email in the background (registration doesn't wait for it)
    sendVerificationEmail(foodPartner, "partner").catch((err) => console.log("Could not send verification email:", err.message))

    res.status(201).json({
        message: "Food partner registered successfully",
        foodPartner: {
            _id: foodPartner._id,
            email: foodPartner.email,
            name: foodPartner.name,
            address: foodPartner.address,
            contactName: foodPartner.contactName,
            phone: foodPartner.phone,
            isEmailVerified: false
        }
    })

}

async function loginFoodPartner(req, res) {

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required"
        })
    }

    const foodPartner = await foodPartnerModel.findOne({
        email
    })

    if (!foodPartner) {
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }

    const isPasswordValid = await bcrypt.compare(password, foodPartner.password);

    if (!isPasswordValid) {
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }

    const token = createToken(foodPartner._id, "partner")

    res.cookie("token", token, cookieOptions)

    res.status(200).json({
        message: "Food partner logged in successfully",
        foodPartner: {
            _id: foodPartner._id,
            email: foodPartner.email,
            name: foodPartner.name,
            avatar: foodPartner.avatar,
            isEmailVerified: foodPartner.isEmailVerified
        }
    })
}

function logoutFoodPartner(req, res) {
    res.clearCookie("token", cookieOptions);
    res.status(200).json({
        message: "Food partner logged out successfully"
    });
}

// tells the frontend who is logged in (used when the page is refreshed)
async function getMe(req, res) {

    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({
            message: "Not logged in"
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

    // look in the right collection depending on the role, never send the password
    let account = null;

    if (decoded.role === "user") {
        account = await userModel.findById(decoded.id).select("-password -avatarFileId")
    } else if (decoded.role === "partner") {
        account = await foodPartnerModel.findById(decoded.id).select("-password -avatarFileId -coverFileId")
    }

    if (!account) {
        return res.status(401).json({
            message: "Account not found, please login again"
        })
    }

    res.status(200).json({
        message: "Logged in",
        role: decoded.role,
        account: account
    })
}

// logged-in user or partner: send the verification email again
async function resendVerification(req, res) {

    if (req.account.isEmailVerified) {
        return res.status(400).json({ message: "Your email is already verified" });
    }

    let previewUrl;
    try {
        previewUrl = await sendVerificationEmail(req.account, req.role)
    } catch (err) {
        console.log("Could not send verification email:", err.message)
        return res.status(502).json({ message: "Could not send the email, please try again" });
    }

    res.status(200).json({
        message: "Verification email sent to " + req.account.email,
        emailPreviewUrl: devPreview(previewUrl)
    });
}


// the link from the email was opened
// body: { token, role }
async function verifyEmail(req, res) {

    const { token, role } = req.body;
    const Model = getModelForRole(role)

    if (!token || !Model) {
        return res.status(400).json({ message: "This link is not valid" });
    }

    // find the account with this token hash whose link has not expired yet
    const account = await Model.findOne({
        emailVerifyToken: hashEmailToken(token),
        emailVerifyExpires: { $gt: Date.now() }
    })

    if (!account) {
        return res.status(400).json({ message: "This link is not valid or has expired. Please ask for a new one." });
    }

    account.isEmailVerified = true
    account.emailVerifyToken = undefined // the link can't be used again
    account.emailVerifyExpires = undefined
    await account.save()

    res.status(200).json({ message: "Email verified, thank you!" });
}


// "Forgot password?": email a reset link (works for 30 minutes)
// body: { email, role }
async function forgotPassword(req, res) {

    const { email, role } = req.body;
    const Model = getModelForRole(role)

    if (!email || !email.includes("@") || !Model) {
        return res.status(400).json({ message: "Please enter a valid email" });
    }

    // the same answer whether the account exists or not,
    // so nobody can use this form to find out who has an account
    const message = "If an account with that email exists, we've sent a link to reset the password."

    const account = await Model.findOne({ email })

    if (!account) {
        return res.status(200).json({ message });
    }

    const { token, hashedToken } = makeEmailToken()
    account.resetPasswordToken = hashedToken
    account.resetPasswordExpires = Date.now() + RESET_LINK_MINUTES * 60 * 1000
    await account.save()

    const link = (process.env.CLIENT_URL || "http://localhost:5173") + "/reset-password?token=" + token + "&role=" + role

    let previewUrl;
    try {
        previewUrl = await sendEmail({
            to: account.email,
            subject: "Reset your eatscroll password",
            text: "Reset your password by opening this link (it works for 30 minutes): " + link + " . If you didn't ask for this, you can ignore this email.",
            html: buttonEmail("Reset your password", "Someone (hopefully you) asked to reset your password. The link works for 30 minutes. If it wasn't you, you can ignore this email.", "Choose a new password", link)
        })
    } catch (err) {
        console.log("Could not send reset email:", err.message)
        return res.status(502).json({ message: "Could not send the email, please try again" });
    }

    res.status(200).json({
        message,
        emailPreviewUrl: devPreview(previewUrl)
    });
}


// the reset link was opened and a new password was typed
// body: { token, role, password }
async function resetPassword(req, res) {

    const { token, role, password } = req.body;
    const Model = getModelForRole(role)

    if (!token || !Model) {
        return res.status(400).json({ message: "This link is not valid" });
    }

    if (!password || password.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const account = await Model.findOne({
        resetPasswordToken: hashEmailToken(token),
        resetPasswordExpires: { $gt: Date.now() }
    })

    if (!account) {
        return res.status(400).json({ message: "This link is not valid or has expired. Please ask for a new one." });
    }

    account.password = await bcrypt.hash(password, 10)
    account.resetPasswordToken = undefined // the link can't be used again
    account.resetPasswordExpires = undefined
    account.isEmailVerified = true // they opened a link sent to this email, so the email is theirs
    await account.save()

    res.status(200).json({ message: "Password changed. You can log in now." });
}

module.exports = {
    getMe,
    resendVerification,
    verifyEmail,
    forgotPassword,
    resetPassword,
    registerUser,
    loginUser,
    logoutUser,
    registerFoodPartner,
    loginFoodPartner,
    logoutFoodPartner
}
