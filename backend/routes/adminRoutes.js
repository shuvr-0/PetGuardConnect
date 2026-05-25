const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

router.use(verifyToken, authorizeRoles('Admin'));

router.delete('/reports/:id', adminController.deleteReport);
router.patch('/users/:id/role', adminController.updateUserRole);
router.patch('/reports/:id/adopt', adminController.approveAdoption);
router.get('/reports', adminController.getAllReports);
router.get('/users', adminController.getAllUsers);

module.exports = router;
