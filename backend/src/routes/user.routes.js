const express = require('express');
const userController = require("../controllers/user.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const { uploadImage } = require("../middlewares/upload.middleware");

const router = express.Router();

// every route here is for the logged-in user, so check the login once for all of them
router.use(authMiddleware.authUserMiddleware)


/* GET /api/user/me/likes - foods you liked */
router.get('/me/likes', userController.getLikedFoods)

/* PATCH /api/user/me - change your name */
router.patch('/me', userController.updateProfile)

/* POST /api/user/me/avatar - upload a profile photo (form field "image") */
router.post('/me/avatar', uploadImage.single("image"), userController.uploadAvatar)

/* PATCH /api/user/me/password - change your password */
router.patch('/me/password', userController.changePassword)


module.exports = router;
