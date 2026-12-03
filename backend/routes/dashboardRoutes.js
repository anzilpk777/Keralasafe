const express = require('express');
const router = express.Router();
const { getAdminDashboard } = require('../controllers/dashboardController');
const { protect, adminOrRescueOnly } = require('../middleware/authMiddleware');

router.get('/admin', protect, adminOrRescueOnly, getAdminDashboard);

module.exports = router;
