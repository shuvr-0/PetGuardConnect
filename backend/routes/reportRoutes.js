const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');
const { upload } = require('../utils/cloudinary'); // multer memory storage

// Public route for home page to get adopted pets
router.get('/adopted', reportController.getAdoptedReports);

// Public route to create report (with image upload)
// Note: If you want anonymous reports, you can make verifyToken optional. For now, it's public.
router.post('/', upload.single('photo'), reportController.createReport);

// Gov fetching active unassigned reports
router.get('/active', verifyToken, authorizeRoles('GovBody', 'Admin'), reportController.getActiveReports);

// Volunteer fetching assigned reports
router.get('/assigned', verifyToken, authorizeRoles('Volunteer', 'Admin'), reportController.getAssignedReports);

// Volunteer fetching their stats
router.get('/volunteer-stats', verifyToken, authorizeRoles('Volunteer', 'Admin'), reportController.getVolunteerStats);

// Volunteer resolving report
router.patch('/:id/resolve', verifyToken, authorizeRoles('Volunteer', 'Admin'), upload.single('photo'), reportController.resolveReport);

module.exports = router;
