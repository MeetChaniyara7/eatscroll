const express = require('express');
const foodPartnerController = require("../controllers/food-partner.controller");

const router = express.Router();


/* GET /api/food-partner/:id [public] - anyone can see a restaurant's profile */
router.get("/:id",
    foodPartnerController.getFoodPartnerById)

module.exports = router;
