// seed the database with demo data
// run with: npm run seed
// safe to run again: it deletes the old demo data first, then creates it fresh
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./src/db/db');
const userModel = require('./src/models/user.model');
const foodPartnerModel = require('./src/models/foodpartner.model');
const foodModel = require('./src/models/food.model');
const likeModel = require('./src/models/likes.model');
const saveModel = require('./src/models/save.model');
const commentModel = require('./src/models/comment.model');
const followModel = require('./src/models/follow.model');
const orderModel = require('./src/models/order.model');
const reviewModel = require('./src/models/review.model');
const reportModel = require('./src/models/report.model');


const DEMO_PASSWORD = "demo1234";
const DEMO_USER_EMAIL = "demo.user@eatscroll.com";
const DEMO_PARTNER_EMAIL = "demo.partner@eatscroll.com";
const DEMO_ADMIN_EMAIL = "demo.admin@eatscroll.com";

// free food videos from Pexels (same videos as the vdeos/ folder)
const demoFoods = [
    {
        name: "Chef's Special Platter",
        isVeg: false,
        views: 140,
        price: 349,
        category: "Main course",
        description: "Our signature platter, freshly made every day.",
        video: "https://videos.pexels.com/video-files/1583289/1583289-hd_712_1366_20fps.mp4"
    },
    {
        name: "Classic Street Bites",
        isVeg: true,
        views: 95,
        price: 149,
        category: "Street food",
        description: "Crispy, spicy and full of flavour.",
        video: "https://videos.pexels.com/video-files/3198245/3198245-hd_720_1280_50fps.mp4"
    },
    {
        name: "Fresh Garden Bowl",
        isVeg: true,
        views: 210,
        price: 249,
        category: "Healthy",
        description: "Light, healthy and colourful.",
        video: "https://videos.pexels.com/video-files/3298011/3298011-hd_1080_2048_25fps.mp4"
    },
    {
        name: "Cheesy Delight",
        isVeg: true,
        views: 60,
        price: 299,
        category: "Fast food",
        description: "Loaded with melted cheese.",
        video: "https://videos.pexels.com/video-files/4058071/4058071-hd_1080_2048_25fps.mp4"
    },
    {
        name: "Sweet Treat",
        isVeg: true,
        views: 175,
        price: 179,
        category: "Desserts",
        description: "The perfect dessert to end your meal.",
        video: "https://videos.pexels.com/video-files/5900834/5900834-hd_1080_2048_25fps.mp4"
    },
    {
        name: "Grill House Favourite",
        isVeg: false,
        views: 120,
        price: 399,
        category: "Main course",
        description: "Smoky, juicy and cooked to order.",
        video: "https://videos.pexels.com/video-files/6202680/6202680-hd_1080_1920_25fps.mp4"
    }
]


async function seed() {

    await connectDB();

    // 1. remove old demo data (only the demo accounts, nothing else)
    const oldUser = await userModel.findOne({ email: DEMO_USER_EMAIL })
    const oldPartner = await foodPartnerModel.findOne({ email: DEMO_PARTNER_EMAIL })

    if (oldUser) {
        await likeModel.deleteMany({ user: oldUser._id })
        await saveModel.deleteMany({ user: oldUser._id })
        await commentModel.deleteMany({ user: oldUser._id })
        await followModel.deleteMany({ user: oldUser._id })
        await orderModel.deleteMany({ user: oldUser._id })
        await reviewModel.deleteMany({ user: oldUser._id })
        await reportModel.deleteMany({ user: oldUser._id })
        await userModel.deleteOne({ _id: oldUser._id })
    }

    if (oldPartner) {
        // remove everything attached to the demo dishes, then the dishes
        const oldFoods = await foodModel.find({ foodPartner: oldPartner._id })
        const oldFoodIds = oldFoods.map((food) => food._id)
        await likeModel.deleteMany({ food: { $in: oldFoodIds } })
        await saveModel.deleteMany({ food: { $in: oldFoodIds } })
        await commentModel.deleteMany({ food: { $in: oldFoodIds } })
        await reviewModel.deleteMany({ food: { $in: oldFoodIds } })
        await reportModel.deleteMany({ food: { $in: oldFoodIds } })
        await orderModel.deleteMany({ foodPartner: oldPartner._id })
        await followModel.deleteMany({ foodPartner: oldPartner._id })
        await foodModel.deleteMany({ foodPartner: oldPartner._id })
        await foodPartnerModel.deleteOne({ _id: oldPartner._id })
    }

    await userModel.deleteOne({ email: DEMO_ADMIN_EMAIL })

    // 2. create demo user and demo food partner (password hashed like auth.controller.js)
    const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 10);

    await userModel.create({
        fullName: "Demo User",
        email: DEMO_USER_EMAIL,
        password: hashedPassword,
        isEmailVerified: true // demo accounts don't need to verify their email
    })

    // demo admin: logs in on the normal user login page and lands on /admin
    await userModel.create({
        fullName: "Demo Admin",
        email: DEMO_ADMIN_EMAIL,
        password: hashedPassword,
        role: "admin",
        isEmailVerified: true
    })

    const foodPartner = await foodPartnerModel.create({
        name: "Demo Kitchen",
        contactName: "Demo Owner",
        phone: "9999999999",
        address: "123 Food Street, Demo City",
        // somewhere in central Bengaluru, so the demo store shows up on "Near me"
        location: { type: "Point", coordinates: [ 77.5946, 12.9716 ] },
        email: DEMO_PARTNER_EMAIL,
        password: hashedPassword,
        isEmailVerified: true, // demo accounts don't need to verify their email
        isApproved: true       // the demo store can upload straight away
    })

    // 3. create demo dishes for the food partner
    const foodItems = demoFoods.map((food) => ({
        ...food,
        foodPartner: foodPartner._id
    }))

    await foodModel.insertMany(foodItems)

    console.log("\nDemo data created!\n")
    console.log("User login     ->", DEMO_USER_EMAIL, "/", DEMO_PASSWORD)
    console.log("Partner login  ->", DEMO_PARTNER_EMAIL, "/", DEMO_PASSWORD)
    console.log("Admin login    ->", DEMO_ADMIN_EMAIL, "/", DEMO_PASSWORD, "(on the user login page)")
    console.log("Dishes created ->", foodItems.length, "\n")

    await mongoose.disconnect();
}

seed().catch(async (err) => {
    console.log("Seeding failed:", err);
    await mongoose.disconnect();
    process.exit(1);
})
