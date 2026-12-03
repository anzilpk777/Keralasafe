const express = require('express');
const router = express.Router();
const { getWeatherByDistrict } = require('../controllers/weatherController');
const { protect } = require('../middleware/authMiddleware');

router.get('/:district', protect, getWeatherByDistrict);

module.exports = router;
