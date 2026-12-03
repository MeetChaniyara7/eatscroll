const mongoose = require('mongoose');
const orderModel = require('../models/order.model');
const { ORDER_STATUSES } = require('../models/order.model');
const foodModel = require('../models/food.model');
const paymentService = require('../services/payment.service');
const { notifyUser, notifyPartner } = require('../socket');


// most of one dish you can order at once
const MAX_QUANTITY = 20


// place an order from the cart
// body: { foodPartnerId, items: [ { foodId, quantity } ], address, paymentMethod: "cod" or "online" }
async function placeOrder(req, res) {

    const { foodPartnerId, items, address } = req.body;
    const paymentMethod = req.body.paymentMethod || "cod";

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

    if (paymentMethod !== "cod" && paymentMethod !== "online") {
        return res.status(400).json({ message: "Payment method must be cod or online" });
    }

    // don't create an order that can never be paid
    if (paymentMethod === "online" && !paymentService.isPaymentConfigured()) {
        return res.status(503).json({ message: "Online payment is not set up yet, please choose cash on delivery" });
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
        paymentMethod: paymentMethod
    })

    // cash orders go to the restaurant straight away (online orders only after they are paid)
    if (paymentMethod === "cod") {
        await sendNewOrderToPartner(order)
    }

    res.status(201).json({
        message: "Order placed",
        order
    });
}


// real-time: tell the restaurant about a new order (shows a toast and adds it to their orders page)
async function sendNewOrderToPartner(order) {
    await order.populate("user", "fullName")

    notifyPartner(order.foodPartner, "order:new", {
        message: "New order from " + order.user.fullName + " · ₹" + order.total,
        order: order
    })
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


// find one of the logged-in user's own orders (or send the error and return null)
async function findOwnOrder(req, res) {

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        res.status(400).json({ message: "Invalid order id" });
        return null
    }

    const order = await orderModel.findById(req.params.id)

    if (!order) {
        res.status(404).json({ message: "Order not found" });
        return null
    }

    if (order.user.toString() !== req.user._id.toString()) {
        res.status(403).json({ message: "This is not your order" });
        return null
    }

    return order
}


// PAYMENT STEP 2: create a Razorpay order for one of our unpaid online orders
// the frontend uses the answer to open the Razorpay checkout popup
// (also used for "Pay now" on the orders page if the popup was closed before paying)
async function payOrder(req, res) {

    const order = await findOwnOrder(req, res)
    if (!order) return

    if (order.paymentMethod !== "online") {
        return res.status(400).json({ message: "This order is cash on delivery" });
    }

    if (order.paymentStatus === "Paid") {
        return res.status(400).json({ message: "This order is already paid" });
    }

    if (!paymentService.isPaymentConfigured()) {
        return res.status(503).json({ message: "Online payment is not set up yet" });
    }

    // create the Razorpay order only once and reuse it if the user tries again
    if (!order.razorpayOrderId) {
        let razorpayOrder;
        try {
            razorpayOrder = await paymentService.createRazorpayOrder(order.total, order._id.toString())
        } catch (err) {
            console.log("Razorpay error:", err.error || err.message)
            return res.status(502).json({ message: "Could not start the payment, please try again" });
        }
        order.razorpayOrderId = razorpayOrder.id
        await order.save()
    }

    res.status(200).json({
        message: "Payment started",
        keyId: process.env.RAZORPAY_KEY_ID, // the PUBLIC key: safe to send to the browser (the secret never is)
        razorpayOrderId: order.razorpayOrderId,
        amount: Math.round(order.total * 100), // in paise
        currency: "INR"
    });
}


// PAYMENT STEP 5: the popup says the user paid -> check the signature before we believe it
// body: { razorpay_payment_id, razorpay_signature }
async function verifyPayment(req, res) {

    const order = await findOwnOrder(req, res)
    if (!order) return

    if (order.paymentStatus === "Paid") {
        return res.status(200).json({ message: "Payment already confirmed", order });
    }

    if (!order.razorpayOrderId) {
        return res.status(400).json({ message: "Payment was not started for this order" });
    }

    const { razorpay_payment_id, razorpay_signature } = req.body;

    // use the Razorpay order id WE saved, not one sent by the browser
    const isValid = paymentService.isValidSignature(order.razorpayOrderId, razorpay_payment_id, razorpay_signature)

    if (!isValid) {
        order.paymentStatus = "Failed"
        await order.save()
        return res.status(400).json({ message: "Payment could not be verified" });
    }

    // PAYMENT STEP 6: the signature matches -> the order is paid
    order.paymentStatus = "Paid"
    order.razorpayPaymentId = razorpay_payment_id
    await order.save()

    // now that it's paid, the restaurant can see it
    await sendNewOrderToPartner(order)

    res.status(200).json({
        message: "Payment successful",
        order
    });
}


// orders for the logged-in partner's restaurant, newest first
// online orders only show up once they are paid (the restaurant shouldn't cook an unpaid order)
// optional ?status=active (not delivered yet) or ?status=Delivered
async function getPartnerOrders(req, res) {

    const filter = {
        foodPartner: req.foodPartner._id,
        $or: [ { paymentMethod: "cod" }, { paymentStatus: "Paid" } ]
    }

    if (req.query.status === "active") {
        filter.status = { $ne: "Delivered" }
    } else if (req.query.status === "Delivered") {
        filter.status = "Delivered"
    }

    const orders = await orderModel.find(filter)
        .sort({ createdAt: -1 })
        .populate("user", "fullName")

    res.status(200).json({
        message: "Orders fetched successfully",
        orders
    });
}


// the partner moves an order to the next step: Pending -> Preparing -> Out for delivery -> Delivered
// body: { status }  (must be exactly the next step, no skipping and no going back)
async function updateOrderStatus(req, res) {

    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ message: "Invalid order id" });
    }

    if (!ORDER_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Status must be one of: " + ORDER_STATUSES.join(", ") });
    }

    const order = await orderModel.findById(req.params.id)

    if (!order) {
        return res.status(404).json({ message: "Order not found" });
    }

    // only the restaurant that received the order can change it
    if (order.foodPartner.toString() !== req.foodPartner._id.toString()) {
        return res.status(403).json({ message: "This order is not for your restaurant" });
    }

    if (order.paymentMethod === "online" && order.paymentStatus !== "Paid") {
        return res.status(400).json({ message: "This order is not paid yet" });
    }

    const currentStep = ORDER_STATUSES.indexOf(order.status)
    const nextStatus = ORDER_STATUSES[ currentStep + 1 ] // undefined if already delivered

    if (status !== nextStatus) {
        return res.status(400).json({
            message: nextStatus ? "Next step for this order is " + nextStatus : "This order is already delivered"
        });
    }

    order.status = status
    await order.save()
    await order.populate("user", "fullName")

    // real-time: tell the customer their order moved on
    notifyUser(order.user._id, "order:status", {
        message: "Your order from " + req.foodPartner.name + " is now " + status,
        orderId: order._id,
        status: status
    })

    res.status(200).json({
        message: "Order marked as " + status,
        order
    });
}


module.exports = {
    placeOrder,
    getMyOrders,
    payOrder,
    verifyPayment,
    getPartnerOrders,
    updateOrderStatus
}
