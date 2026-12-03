const express = require('express');
const router = express.Router();
const {
  createVolunteerProfile,
  getVolunteers,
  getVolunteerById,
  updateVolunteerProfile,
} = require('../controllers/volunteerController');
const { protect, authorize, adminOrRescueOnly } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('Volunteer'), createVolunteerProfile);
router.get('/', protect, adminOrRescueOnly, getVolunteers);
router.get('/:id', protect, getVolunteerById);
router.put('/:id', protect, updateVolunteerProfile);

module.exports = router;
