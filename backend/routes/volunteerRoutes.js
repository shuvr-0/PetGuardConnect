const express = require('express');
const router = express.Router();
const volunteerController = require('../controllers/volunteerController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

// Route to update volunteer availability and location
router.patch('/status', verifyToken, authorizeRoles('Volunteer'), volunteerController.updateStatus);

// Route to update FCM token
router.patch('/fcm-token', verifyToken, authorizeRoles('Volunteer'), volunteerController.updateFcmToken);

// Routes for GovBody to manage volunteers
router.get('/pending', verifyToken, authorizeRoles('GovBody', 'Admin'), volunteerController.getPendingVolunteers);
router.patch('/:id/approve', verifyToken, authorizeRoles('GovBody', 'Admin'), volunteerController.approveVolunteer);

module.exports = router;
