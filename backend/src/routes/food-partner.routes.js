const express = require('express');
const foodPartnerController = require("../controllers/food-partner.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { uploadImage } = require("../middlewares/upload.middleware");

const router = express.Router();


/* POST /api/food-partner/me/avatar [protected, partner] - store photo (form field "image") */
router.post("/me/avatar",
    authMiddleware.authFoodPartnerMiddleware,
    uploadImage.single("image"),
    foodPartnerController.uploadPartnerAvatar)


/* POST /api/food-partner/me/cover [protected, partner] - banner image (form field "image") */
router.post("/me/cover",
    authMiddleware.authFoodPartnerMiddleware,
    uploadImage.single("image"),
    foodPartnerController.uploadPartnerCover)


/* GET /api/food-partner/:id [public] - anyone can see a restaurant's profile */
router.get("/:id",
    foodPartnerController.getFoodPartnerById)

module.exports = router;
