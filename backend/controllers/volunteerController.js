const Volunteer = require('../models/Volunteer');
const User = require('../models/User');

// @desc    Create/initialize volunteer profile (Optional fallback)
// @route   POST /api/volunteers
// @access  Private (Volunteer)
exports.createVolunteerProfile = async (req, res) => {
  try {
    const { skills, availabilityStatus, district } = req.body;

    // Check if profile exists
    let profile = await Volunteer.findOne({ user: req.user.id });
    if (profile) {
      return res.status(400).json({ success: false, message: 'Volunteer profile already exists' });
    }

    profile = await Volunteer.create({
      user: req.user.id,
      skills: skills || [],
      availabilityStatus: availabilityStatus || 'Available',
      district: district || req.user.district,
    });

    return res.status(201).json({ success: true, profile });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all volunteers
// @route   GET /api/volunteers
// @access  Private (Admin/Rescue Team)
exports.getVolunteers = async (req, res) => {
  try {
    const { district, skill, availabilityStatus } = req.query;
    const filter = {};
    if (district) filter.district = district;
    if (availabilityStatus) filter.availabilityStatus = availabilityStatus;
    if (skill) filter.skills = { $in: [skill] };

    // Enforce district limit for Rescue Team role
    if (req.user && req.user.role === 'Rescue Team') {
      filter.district = req.user.district;
    }

    const volunteers = await Volunteer.find(filter)
      .populate('user', 'name email phone role district latitude longitude');

    return res.json({ success: true, count: volunteers.length, volunteers });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get volunteer profile details
// @route   GET /api/volunteers/:id
// @access  Private
exports.getVolunteerById = async (req, res) => {
  try {
    // Check if ID matches volunteer schema ID or User ID
    let profile = await Volunteer.findById(req.params.id).populate('user', 'name email phone role');
    if (!profile) {
      profile = await Volunteer.findOne({ user: req.params.id }).populate('user', 'name email phone role');
    }

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Volunteer profile not found' });
    }

    if (
      req.user.role !== 'Admin' &&
      req.user.role !== 'Rescue Team' &&
      (!profile.user || req.user.id !== profile.user._id.toString())
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this volunteer profile' });
    }

    return res.json({ success: true, profile });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update volunteer profile
// @route   PUT /api/volunteers/:id
// @access  Private (Volunteer or Admin)
exports.updateVolunteerProfile = async (req, res) => {
  try {
    let profile = await Volunteer.findById(req.params.id);
    if (!profile) {
      // Look up by user id
      profile = await Volunteer.findOne({ user: req.params.id });
    }

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Volunteer profile not found' });
    }

    // Auth validation: only owner or Admin
    if (req.user.role !== 'Admin' && req.user.id !== profile.user.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this volunteer profile' });
    }

    const { skills, availabilityStatus, district } = req.body;

    if (skills !== undefined) profile.skills = skills;
    if (availabilityStatus !== undefined) profile.availabilityStatus = availabilityStatus;
    if (district !== undefined) {
      profile.district = district;
      // Also update parent User's district for consistency
      await User.findByIdAndUpdate(profile.user, { district });
    }

    await profile.save();

    const updatedProfile = await Volunteer.findById(profile._id).populate('user', 'name email phone role');

    return res.json({
      success: true,
      message: 'Volunteer profile updated successfully',
      profile: updatedProfile,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
