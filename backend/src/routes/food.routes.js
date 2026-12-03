const express = require('express');
const foodController = require("../controllers/food.controller")
const authMiddleware = require("../middlewares/auth.middleware")
const router = express.Router();
const multer = require('multer');


const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 100 * 1024 * 1024 // max 100 MB per video
    },
    // only accept video files
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("video/")) {
            cb(null, true)
        } else {
            const error = new Error("Only video files are allowed")
            error.status = 400
            cb(error)
        }
    }
})


/* POST /api/food/ [protected]*/
router.post('/',
    authMiddleware.authFoodPartnerMiddleware,
    upload.single("video"),
    foodController.createFood)


/* GET /api/food/search?q=&category=&isVeg=&minPrice=&maxPrice= [protected, user] */
router.get('/search',
    authMiddleware.authUserMiddleware,
    foodController.searchFoods)


/* GET /api/food/mine [protected, partner] - the partner's own foods (dashboard) */
/* must be above the "/:id" routes, otherwise "mine" would be read as an id */
router.get('/mine',
    authMiddleware.authFoodPartnerMiddleware,
    foodController.getMyFoods)


/* POST /api/food/:id/view [protected, user] - count one view (after 3 seconds of watching) */
router.post('/:id/view',
    authMiddleware.authUserMiddleware,
    foodController.addView)


/* POST /api/food/:id/report [protected, user] - report a video { reason } */
router.post('/:id/report',
    authMiddleware.authUserMiddleware,
    foodController.reportFood)


/* PATCH /api/food/:id [protected, partner] - edit your own food */
router.patch('/:id',
    authMiddleware.authFoodPartnerMiddleware,
    foodController.updateFood)


/* DELETE /api/food/:id [protected, partner] - delete your own food */
router.delete('/:id',
    authMiddleware.authFoodPartnerMiddleware,
    foodController.deleteFood)


/* GET /api/food/ [protected] */
router.get("/",
    authMiddleware.authUserMiddleware,
    foodController.getFoodItems)


router.post('/like',
    authMiddleware.authUserMiddleware,
    foodController.likeFood)


router.post('/save',
    authMiddleware.authUserMiddleware,
    foodController.saveFood
)


router.get('/save',
    authMiddleware.authUserMiddleware,
    foodController.getSaveFood
)



module.exports = router
