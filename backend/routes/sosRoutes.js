const express = require('express');
const router = express.Router();
const {
  createSOS,
  getAllSOS,
  getMySOS,
  getSOSById,
  updateSOSStatus,
  assignSOS,
  deleteSOS,
} = require('../controllers/sosController');
const { protect, authorize, adminOnly, adminOrRescueOnly } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('Citizen'), createSOS);
router.get('/', protect, adminOrRescueOnly, getAllSOS);
router.get('/my', protect, getMySOS);
router.get('/:id', protect, getSOSById);
router.put('/:id/status', protect, adminOrRescueOnly, updateSOSStatus);
router.put('/:id/assign', protect, adminOrRescueOnly, assignSOS);
router.delete('/:id', protect, adminOnly, deleteSOS);

module.exports = router;
