const express = require('express');
const router = express.Router();
const { getUsers, getUserById, updateUser } = require('../controllers/userController');
const { protect, adminOrRescueOnly } = require('../middleware/authMiddleware');

router.get('/', protect, adminOrRescueOnly, getUsers);
router.get('/:id', protect, getUserById);
router.put('/:id', protect, updateUser);

module.exports = router;
