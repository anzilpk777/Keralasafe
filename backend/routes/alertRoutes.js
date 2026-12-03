const express = require('express');
const router = express.Router();
const { createAlert, getAlerts, getAlertById, updateAlert, deleteAlert } = require('../controllers/alertController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/', protect, adminOnly, createAlert);
router.get('/', getAlerts);
router.get('/:id', getAlertById);
router.put('/:id', protect, adminOnly, updateAlert);
router.delete('/:id', protect, adminOnly, deleteAlert);

module.exports = router;
