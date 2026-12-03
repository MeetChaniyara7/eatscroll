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


/* POST /api/food-partner/:id/follow [protected, user] - follow / unfollow a restaurant */
router.post("/:id/follow",
    authMiddleware.authUserMiddleware,
    foodPartnerController.toggleFollow)


/* GET /api/food-partner/:id [public] - anyone can see a restaurant's profile */
/* optional login: if a user is logged in, we also tell them if they follow it */
router.get("/:id",
    authMiddleware.authOptionalUserMiddleware,
    foodPartnerController.getFoodPartnerById)

module.exports = router;
