const userModel = require("../models/user.model")
const foodPartnerModel = require("../models/foodpartner.model")
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');


// same cookie settings for every login / register / logout
const cookieOptions = {
    httpOnly: true, // browser JavaScript can't read the cookie (protects against XSS)
    sameSite: "lax", // cookie is not sent from other websites (protects against CSRF)
    secure: process.env.NODE_ENV === "production", // only send over https in production
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days, same as the token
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

    res.status(201).json({
        message: "User registered successfully",
        user: {
            _id: user._id,
            email: user.email,
            fullName: user.fullName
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
            avatar: user.avatar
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

    res.status(201).json({
        message: "Food partner registered successfully",
        foodPartner: {
            _id: foodPartner._id,
            email: foodPartner.email,
            name: foodPartner.name,
            address: foodPartner.address,
            contactName: foodPartner.contactName,
            phone: foodPartner.phone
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
            avatar: foodPartner.avatar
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

module.exports = {
    getMe,
    registerUser,
    loginUser,
    logoutUser,
    registerFoodPartner,
    loginFoodPartner,
    logoutFoodPartner
}
