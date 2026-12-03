const ReliefCamp = require('../models/ReliefCamp');

// @desc    Create relief camp
// @route   POST /api/camps
// @access  Private (Admin)
exports.createCamp = async (req, res) => {
  try {
    const {
      name,
      district,
      address,
      capacity,
      currentOccupancy,
      contactNumber,
      facilities,
      latitude,
      longitude,
    } = req.body;

    const camp = await ReliefCamp.create({
      name,
      district,
      address,
      capacity: Number(capacity),
      currentOccupancy: Number(currentOccupancy) || 0,
      contactNumber,
      facilities: Array.isArray(facilities) ? facilities : [],
      latitude: Number(latitude),
      longitude: Number(longitude),
    });

    return res.status(201).json({ success: true, camp });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all relief camps (with district filter)
// @route   GET /api/camps
// @access  Public
exports.getCamps = async (req, res) => {
  try {
    const { district } = req.query;
    const filter = {};
    if (district) filter.district = district;

    const camps = await ReliefCamp.find(filter).sort({ name: 1 });
    return res.json({ success: true, count: camps.length, camps });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single camp by ID
// @route   GET /api/camps/:id
// @access  Public
exports.getCampById = async (req, res) => {
  try {
    const camp = await ReliefCamp.findById(req.params.id);
    if (!camp) {
      return res.status(404).json({ success: false, message: 'Relief camp not found' });
    }
    return res.json({ success: true, camp });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update relief camp details
// @route   PUT /api/camps/:id
// @access  Private (Admin)
exports.updateCamp = async (req, res) => {
  try {
    let camp = await ReliefCamp.findById(req.params.id);
    if (!camp) {
      return res.status(404).json({ success: false, message: 'Relief camp not found' });
    }

    const {
      name,
      district,
      address,
      capacity,
      currentOccupancy,
      contactNumber,
      facilities,
      latitude,
      longitude,
    } = req.body;

    camp.name = name || camp.name;
    camp.district = district || camp.district;
    camp.address = address || camp.address;
    if (capacity !== undefined) camp.capacity = Number(capacity);
    if (currentOccupancy !== undefined) camp.currentOccupancy = Number(currentOccupancy);
    camp.contactNumber = contactNumber || camp.contactNumber;
    if (facilities !== undefined) camp.facilities = Array.isArray(facilities) ? facilities : [];
    if (latitude !== undefined) camp.latitude = Number(latitude);
    if (longitude !== undefined) camp.longitude = Number(longitude);

    await camp.save();
    return res.json({ success: true, camp });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete relief camp
// @route   DELETE /api/camps/:id
// @access  Private (Admin)
exports.deleteCamp = async (req, res) => {
  try {
    const camp = await ReliefCamp.findById(req.params.id);
    if (!camp) {
      return res.status(404).json({ success: false, message: 'Relief camp not found' });
    }

    await camp.deleteOne();
    return res.json({ success: true, message: 'Relief camp deleted successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
