const express = require('express');
const authController = require("../controllers/auth.controller")
const authMiddleware = require("../middlewares/auth.middleware")

const router = express.Router();

/* GET /api/auth/me - who is logged in? (user or food partner) */
router.get('/me', authController.getMe)

// user auth APIs
router.post('/user/register', authController.registerUser)
router.post('/user/login', authController.loginUser)
router.post('/user/google', authController.googleLoginUser) // "Continue with Google": { credential }
router.post('/user/logout', authController.logoutUser)



// food partner auth APIs
router.post('/food-partner/register', authController.registerFoodPartner)
router.post('/food-partner/login', authController.loginFoodPartner)
router.post('/food-partner/logout', authController.logoutFoodPartner)



// email verification and forgot password (work for users and food partners: body has role "user" or "partner")

/* POST /api/auth/send-verification [protected, user or partner] - email the verify link again */
router.post('/send-verification', authMiddleware.authAnyMiddleware, authController.resendVerification)

/* POST /api/auth/verify-email - { token, role } from the emailed link */
router.post('/verify-email', authController.verifyEmail)

/* POST /api/auth/forgot-password - { email, role } emails a reset link */
router.post('/forgot-password', authController.forgotPassword)

/* POST /api/auth/reset-password - { token, role, password } */
router.post('/reset-password', authController.resetPassword)



module.exports = router;