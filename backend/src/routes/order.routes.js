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


module.exports = router;
