const mongoose = require('mongoose');


// the steps an order goes through (the partner moves it forward one step at a time)
const ORDER_STATUSES = [ "Pending", "Preparing", "Out for delivery", "Delivered" ]


// one dish inside an order
// name and price are copied here, so the order still shows what was paid even if the dish changes later
const orderItemSchema = new mongoose.Schema({
    food: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'food'
    },
    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    }
}, { _id: false }) // items don't need their own id


const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    foodPartner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'foodpartner',
        required: true
    },
    items: [ orderItemSchema ],
    total: {
        type: Number,
        required: true,
        min: 0
    },
    address: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ORDER_STATUSES,
        default: "Pending"
    },
    // "cod" = cash on delivery, "online" = paid with Razorpay
    paymentMethod: {
        type: String,
        enum: [ "cod", "online" ],
        default: "cod"
    },
    paymentStatus: {
        type: String,
        enum: [ "Pending", "Paid", "Failed" ],
        default: "Pending"
    },
    // filled in for online payments (see services/payment.service.js)
    razorpayOrderId: {
        type: String
    },
    razorpayPaymentId: {
        type: String
    }
}, {
    timestamps: true
})

// users see their orders newest first, partners see orders for their restaurant newest first
orderSchema.index({ user: 1, createdAt: -1 })
orderSchema.index({ foodPartner: 1, createdAt: -1 })

const orderModel = mongoose.model('order', orderSchema);

module.exports = orderModel;
// also share the list of statuses (used by the partner orders page to know the next step)
module.exports.ORDER_STATUSES = ORDER_STATUSES;
