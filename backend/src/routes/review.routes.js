const express = require('express');
const reviewController = require("../controllers/review.controller");
const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();


/* GET /api/reviews/:foodId [public] - reviews of one dish (+ your own review if a user is logged in) */
router.get('/:foodId',
    authMiddleware.authOptionalUserMiddleware,
    reviewController.getReviews)


/* POST /api/reviews/:foodId [protected, user] - rate a dish (again = update your review) */
router.post('/:foodId',
    authMiddleware.authUserMiddleware,
    reviewController.saveReview)


/* DELETE /api/reviews/:foodId [protected, user] - delete your review of this dish */
router.delete('/:foodId',
    authMiddleware.authUserMiddleware,
    reviewController.deleteReview)


module.exports = router;
