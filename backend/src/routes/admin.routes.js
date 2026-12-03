const express = require('express');
const adminController = require("../controllers/admin.controller");
const authMiddleware = require("../middlewares/auth.middleware");

const router = express.Router();

// every route here is for admins only, so check it once for all of them
router.use(authMiddleware.authAdminMiddleware)


/* GET /api/admin/stats - numbers for the admin page */
router.get('/stats', adminController.getAdminStats)

/* GET /api/admin/partners?status=pending|approved - restaurants */
router.get('/partners', adminController.getPartners)

/* PATCH /api/admin/partners/:id/approval - { isApproved: true/false } */
router.patch('/partners/:id/approval', adminController.setPartnerApproval)

/* GET /api/admin/reports - reported videos, most reported first */
router.get('/reports', adminController.getReports)

/* DELETE /api/admin/foods/:foodId - remove a reported video */
router.delete('/foods/:foodId', adminController.removeReportedFood)

/* DELETE /api/admin/reports/:foodId - dismiss the reports of a video (it's fine) */
router.delete('/reports/:foodId', adminController.dismissReports)

/* GET /api/admin/users?q= - users (search by name or email) */
router.get('/users', adminController.getUsers)

/* PATCH /api/admin/users/:id/ban - { isBanned: true/false } */
router.patch('/users/:id/ban', adminController.setUserBan)


module.exports = router;
