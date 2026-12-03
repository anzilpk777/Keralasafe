const User = require('../models/User');

// @desc    Get all users (with optional role/district filtering)
// @route   GET /api/users
// @access  Private (Admin/Rescue Team)
exports.getUsers = async (req, res) => {
  try {
    const { role, district } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (district) filter.district = district;

    // Enforce district limit for Rescue Team role
    if (req.user && req.user.role === 'Rescue Team') {
      filter.district = req.user.district;
    }

    const users = await User.find(filter).select('-password');
    return res.json({ success: true, count: users.length, users });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single user details
// @route   GET /api/users/:id
// @access  Private
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    if (
      req.user.role !== 'Admin' &&
      req.user.role !== 'Rescue Team' &&
      req.user.id !== req.params.id
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this profile' });
    }
    return res.json({ success: true, user });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user details
// @route   PUT /api/users/:id
// @access  Private
exports.updateUser = async (req, res) => {
  try {
    let user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Only allow user to update their own profile, or allow Admin
    if (req.user.role !== 'Admin' && req.user.id !== req.params.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this profile' });
    }

    const { name, phone, district, latitude, longitude } = req.body;

    user.name = name || user.name;
    user.phone = phone || user.phone;
    user.district = district || user.district;
    if (latitude !== undefined) user.latitude = latitude;
    if (longitude !== undefined) user.longitude = longitude;

    await user.save();

    // Sync volunteer profile district if role is Volunteer
    if (district && user.role === 'Volunteer') {
      const Volunteer = require('../models/Volunteer');
      await Volunteer.findOneAndUpdate({ user: user._id }, { district });
    }

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        district: user.district,
        latitude: user.latitude,
        longitude: user.longitude,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
