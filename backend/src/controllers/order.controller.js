const mongoose = require('mongoose');
const orderModel = require('../models/order.model');
const foodModel = require('../models/food.model');


// most of one dish you can order at once
const MAX_QUANTITY = 20


// place an order from the cart
// body: { foodPartnerId, items: [ { foodId, quantity } ], address }
async function placeOrder(req, res) {

    const { foodPartnerId, items, address } = req.body;

    if (!mongoose.Types.ObjectId.isValid(foodPartnerId)) {
        return res.status(400).json({ message: "Invalid restaurant" });
    }

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: "Your cart is empty" });
    }

    if (!address || address.trim().length < 10) {
        return res.status(400).json({ message: "Please enter your full delivery address" });
    }

    if (address.length > 300) {
        return res.status(400).json({ message: "Address can be at most 300 characters" });
    }

    // check every item before touching the database
    for (const item of items) {
        if (!mongoose.Types.ObjectId.isValid(item.foodId)) {
            return res.status(400).json({ message: "Invalid dish in cart" });
        }
        if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > MAX_QUANTITY) {
            return res.status(400).json({ message: "Quantity must be between 1 and " + MAX_QUANTITY });
        }
    }

    // load the dishes from the database
    // we NEVER trust prices sent by the browser: names and prices come from the database
    const foodIds = items.map((item) => item.foodId)
    const foods = await foodModel.find({ _id: { $in: foodIds } })

    const orderItems = []
    let total = 0

    for (const item of items) {
        const food = foods.find((f) => f._id.toString() === item.foodId)

        if (!food) {
            return res.status(400).json({ message: "A dish in your cart no longer exists" });
        }

        // one order = one restaurant
        if (food.foodPartner.toString() !== foodPartnerId) {
            return res.status(400).json({ message: "All dishes must be from the same restaurant" });
        }

        if (food.price == null) {
            return res.status(400).json({ message: food.name + " can't be ordered (no price)" });
        }

        orderItems.push({
            food: food._id,
            name: food.name,
            price: food.price,
            quantity: item.quantity
        })

        total += food.price * item.quantity
    }

    const order = await orderModel.create({
        user: req.user._id,
        foodPartner: foodPartnerId,
        items: orderItems,
        total: total,
        address: address.trim(),
        paymentMethod: "cod"
    })

    res.status(201).json({
        message: "Order placed",
        order
    });
}


// the logged-in user's orders, newest first
async function getMyOrders(req, res) {

    const orders = await orderModel.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .populate("foodPartner", "name avatar phone")

    res.status(200).json({
        message: "Orders fetched successfully",
        orders
    });
}


module.exports = {
    placeOrder,
    getMyOrders
}
