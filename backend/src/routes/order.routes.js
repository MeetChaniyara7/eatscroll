const express = require('express');
const orderController = require("../controllers/order.controller");
const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();


/* POST /api/orders [protected, user] - place an order from the cart */
router.post('/',
    authMiddleware.authUserMiddleware,
    orderController.placeOrder)


/* GET /api/orders/mine [protected, user] - your order history */
router.get('/mine',
    authMiddleware.authUserMiddleware,
    orderController.getMyOrders)


/* POST /api/orders/:id/pay [protected, user] - start an online payment (creates the Razorpay order) */
router.post('/:id/pay',
    authMiddleware.authUserMiddleware,
    orderController.payOrder)


/* POST /api/orders/:id/verify-payment [protected, user] - check Razorpay's signature, then mark the order paid */
router.post('/:id/verify-payment',
    authMiddleware.authUserMiddleware,
    orderController.verifyPayment)


module.exports = router;
