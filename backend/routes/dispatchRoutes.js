const express = require('express');
const router = express.Router();
const dispatchController = require('../controllers/dispatchController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

// Find nearby volunteers based on coordinates
router.get('/nearby', verifyToken, authorizeRoles('GovBody', 'Admin'), dispatchController.getNearbyVolunteers);

// Assign a volunteer to a report
router.post('/assign', verifyToken, authorizeRoles('GovBody', 'Admin'), dispatchController.assignVolunteer);

module.exports = router;
