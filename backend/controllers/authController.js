const User = require('../models/User');
const Volunteer = require('../models/Volunteer');
const jwt = require('jsonwebtoken');

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  district: user.district,
  latitude: user.latitude,
  longitude: user.longitude,
});

// Helper to sign JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'keralasafe_super_secret_key_12345!', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, role, district, latitude, longitude } = req.body;
    const allowedPublicRoles = ['Citizen', 'Volunteer'];
    const requestedRole = role || 'Citizen';

    if (!allowedPublicRoles.includes(requestedRole)) {
      return res.status(403).json({
        success: false,
        message: 'Public registration is limited to Citizen and Volunteer accounts',
      });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already registered with this email' });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      phone,
      password,
      role: requestedRole,
      district,
      latitude: latitude || 10.8505, // Default Kerala latitude
      longitude: longitude || 76.2711, // Default Kerala longitude
    });

    // If role is Volunteer, auto-create a Volunteer entry
    if (user.role === 'Volunteer') {
      await Volunteer.create({
        user: user._id,
        skills: [],
        availabilityStatus: 'Available',
        district: user.district,
      });
    }

    // Generate token
    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      token,
      user: formatUser(user),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate fields
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken(user._id);

    return res.json({
      success: true,
      token,
      user: formatUser(user),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    return res.json({
      success: true,
      user: formatUser(user),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
