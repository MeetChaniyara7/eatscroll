const userModel = require("../models/user.model")
const foodPartnerModel = require("../models/foodpartner.model")
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sendEmail, buttonEmail } = require('../services/email.service');
const { makeEmailToken, hashEmailToken } = require('../utils/token.utils');
const { OAuth2Client } = require('google-auth-library');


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

    // this account was made with "Continue with Google" and has no password
    if (!user.password) {
        return res.status(400).json({
            message: "This account uses Google sign-in. Use \"Continue with Google\" or reset your password."
        })
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }

    if (user.isBanned) {
        return res.status(403).json({
            message: "Your account has been banned"
        })
    }

    // admins log in on the same page, but get the "admin" role
    const role = user.role === "admin" ? "admin" : "user"
    const token = createToken(user._id, role)

    res.cookie("token", token, cookieOptions)

    res.status(200).json({
        message: "User logged in successfully",
        role: role,
        user: {
            _id: user._id,
            email: user.email,
            fullName: user.fullName,
            avatar: user.avatar,
            isEmailVerified: user.isEmailVerified
        }
    })
}

// "Continue with Google" for users
// HOW IT WORKS
// 1. The Google button on our login page lets the person pick their Google account.
// 2. Google gives the browser an "ID token" (credential): a signed message saying who they are.
// 3. The browser sends it here. We ask google-auth-library to check Google's signature
//    and that the token was made for OUR app (audience = our client id).
// 4. If it's valid we find the user (or create one) and log them in with our normal cookie.
// body: { credential }
async function googleLoginUser(req, res) {

    const { credential } = req.body;

    if (!process.env.GOOGLE_CLIENT_ID) {
        return res.status(503).json({ message: "Google sign-in is not set up yet" });
    }

    if (!credential) {
        return res.status(400).json({ message: "Google credential is missing" });
    }

    // step 3: check the token really comes from Google and is for our app
    let payload;
    try {
        const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        })
        payload = ticket.getPayload() // { sub, email, email_verified, name, picture, ... }
    } catch (err) {
        return res.status(401).json({ message: "Google sign-in failed, please try again" });
    }

    if (!payload.email || !payload.email_verified) {
        return res.status(400).json({ message: "Your Google email is not verified" });
    }

    // step 4: find the user by Google id, or by email (someone who registered with a password before)
    let user = await userModel.findOne({ googleId: payload.sub })

    if (!user) {
        user = await userModel.findOne({ email: payload.email })

        if (user) {
            // same email -> link Google to the existing account
            user.googleId = payload.sub
            user.isEmailVerified = true // Google already checked the email
            if (!user.avatar && payload.picture) user.avatar = payload.picture
            await user.save()
        } else {
            // first time here -> create the account (no password needed)
            user = await userModel.create({
                fullName: payload.name || payload.email.split("@")[ 0 ],
                email: payload.email,
                googleId: payload.sub,
                avatar: payload.picture,
                isEmailVerified: true
            })
        }
    }

    if (user.isBanned) {
        return res.status(403).json({ message: "Your account has been banned" });
    }

    const role = user.role === "admin" ? "admin" : "user"
    const token = createToken(user._id, role)

    res.cookie("token", token, cookieOptions)

    res.status(200).json({
        message: "User logged in successfully",
        role: role,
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
            isEmailVerified: false,
            isApproved: false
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
            isEmailVerified: foodPartner.isEmailVerified,
            isApproved: foodPartner.isApproved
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

    if (decoded.role === "user" || decoded.role === "admin") {
        account = await userModel.findById(decoded.id).select("-password -avatarFileId")
    } else if (decoded.role === "partner") {
        account = await foodPartnerModel.findById(decoded.id).select("-password -avatarFileId -coverFileId")
    }

    if (!account) {
        return res.status(401).json({
            message: "Account not found, please login again"
        })
    }

    if (account.isBanned) {
        res.clearCookie("token", cookieOptions);
        return res.status(403).json({
            message: "Your account has been banned"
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
    googleLoginUser,
    logoutUser,
    registerFoodPartner,
    loginFoodPartner,
    logoutFoodPartner
}
