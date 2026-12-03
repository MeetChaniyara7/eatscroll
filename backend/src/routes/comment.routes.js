const express = require('express');
const commentController = require("../controllers/comment.controller");
const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();


/* GET /api/comments/:foodId [public] - comments of one food */
router.get('/:foodId',
    commentController.getComments)


/* POST /api/comments/:foodId [protected, user] - add a comment */
router.post('/:foodId',
    authMiddleware.authUserMiddleware,
    commentController.addComment)


/* DELETE /api/comments/:commentId [protected, user] - delete your own comment */
router.delete('/:commentId',
    authMiddleware.authUserMiddleware,
    commentController.deleteComment)


module.exports = router;
