const express = require('express');
const router = express.Router();
const { createCamp, getCamps, getCampById, updateCamp, deleteCamp } = require('../controllers/campController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/', protect, adminOnly, createCamp);
router.get('/', getCamps);
router.get('/:id', getCampById);
router.put('/:id', protect, adminOnly, updateCamp);
router.delete('/:id', protect, adminOnly, deleteCamp);

module.exports = router;
