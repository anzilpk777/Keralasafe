const SOSRequest = require('../models/SOSRequest');
const User = require('../models/User');
const Volunteer = require('../models/Volunteer');
const { sendEmail, sendSMS, sendWhatsApp } = require('../utils/notifier');

// @desc    Create SOS Emergency Request
// @route   POST /api/sos
// @access  Private (Citizen)
exports.createSOS = async (req, res) => {
  try {
    const {
      emergencyType,
      description,
      contactNumber,
      district,
      latitude,
      longitude,
      numberOfPeopleAffected,
      imageUrl,
    } = req.body;

    const sos = await SOSRequest.create({
      citizen: req.user.id,
      emergencyType,
      description,
      contactNumber,
      district,
      latitude: Number(latitude),
      longitude: Number(longitude),
      numberOfPeopleAffected: Number(numberOfPeopleAffected) || 1,
      imageUrl: imageUrl || '',
      status: 'Pending',
    });

    console.log(`[SOS INCOMING] Citizen ${req.user.name} submitted SOS: ${emergencyType} in ${district}`);

    // Notify Admins and Rescue Teams in system (or log simulation)
    const notificationMsg = `NEW SOS REQUEST: ${emergencyType} in ${district}. People affected: ${numberOfPeopleAffected}. Description: ${description}. Phone: ${contactNumber}`;
    // Simulate logging
    console.log(`[ALERT] Mock broadcast to admins and rescue personnel: ${notificationMsg}`);

    return res.status(201).json({ success: true, sos });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all SOS requests (with filters)
// @route   GET /api/sos
// @access  Private (Admin or Rescue Team)
exports.getAllSOS = async (req, res) => {
  try {
    const { district, emergencyType, status } = req.query;
    const filter = {};
    if (district) filter.district = district;
    if (emergencyType) filter.emergencyType = emergencyType;
    if (status) filter.status = status;

    // Enforce district limit for Rescue Team role
    if (req.user && req.user.role === 'Rescue Team') {
      filter.district = req.user.district;
    }

    const sosRequests = await SOSRequest.find(filter)
      .populate('citizen', 'name email phone')
      .populate('assignedVolunteer', 'name email phone')
      .populate('assignedRescueTeam', 'name email phone')
      .sort({ createdAt: -1 });

    return res.json({ success: true, count: sosRequests.length, sosRequests });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user's SOS requests
// @route   GET /api/sos/my
// @access  Private (Citizen or any user)
exports.getMySOS = async (req, res) => {
  try {
    let query = { citizen: req.user.id };

    if (req.user && req.user.role === 'Volunteer') {
      query = { assignedVolunteer: req.user.id };
    }

    const sosRequests = await SOSRequest.find(query)
      .populate('citizen', 'name email phone')
      .populate('assignedVolunteer', 'name email phone')
      .populate('assignedRescueTeam', 'name email phone')
      .sort({ createdAt: -1 });

    return res.json({ success: true, count: sosRequests.length, sosRequests });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single SOS details
// @route   GET /api/sos/:id
// @access  Private
exports.getSOSById = async (req, res) => {
  try {
    const sos = await SOSRequest.findById(req.params.id)
      .populate('citizen', 'name email phone')
      .populate('assignedVolunteer', 'name email phone')
      .populate('assignedRescueTeam', 'name email phone');

    if (!sos) {
      return res.status(404).json({ success: false, message: 'SOS request not found' });
    }

    // Citizen can view their own, Admin or Rescue Team can view any
    if (
      req.user.role !== 'Admin' &&
      req.user.role !== 'Rescue Team' &&
      (!sos.citizen || sos.citizen._id.toString() !== req.user.id)
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this request' });
    }

    return res.json({ success: true, sos });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update SOS status
// @route   PUT /api/sos/:id/status
// @access  Private (Admin or Rescue Team)
exports.updateSOSStatus = async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    
    let sos = await SOSRequest.findById(req.params.id).populate('citizen');
    if (!sos) {
      return res.status(404).json({ success: false, message: 'SOS request not found' });
    }

    const citizen = sos.citizen;
    if (!citizen) {
      return res.status(409).json({
        success: false,
        message: 'SOS request is missing its citizen account',
      });
    }

    sos.status = status || sos.status;
    if (adminNotes !== undefined) {
      sos.adminNotes = adminNotes;
    }

    await sos.save();

    // Trigger mock notification to Citizen
    const msg = `Dear ${citizen.name}, your SOS request status for ${sos.emergencyType} has been updated to "${sos.status}". Note: ${adminNotes || 'None'}`;
    
    sendSMS(citizen.phone, msg);
    sendEmail(citizen.email, `SOS Request Update - Status: ${sos.status}`, msg);
    sendWhatsApp(citizen.phone, msg);

    return res.json({ success: true, message: 'SOS status updated successfully', sos });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Assign Rescue Team or Volunteer to SOS request
// @route   PUT /api/sos/:id/assign
// @access  Private (Admin or Rescue Team)
exports.assignSOS = async (req, res) => {
  try {
    const { assignedVolunteer, assignedRescueTeam, adminNotes } = req.body;

    let sos = await SOSRequest.findById(req.params.id).populate('citizen');
    if (!sos) {
      return res.status(404).json({ success: false, message: 'SOS request not found' });
    }
    if (!sos.citizen) {
      return res.status(409).json({
        success: false,
        message: 'SOS request is missing its citizen account',
      });
    }

    if (assignedVolunteer) {
      const isAlreadyAssigned = sos.assignedVolunteer && sos.assignedVolunteer.toString() === assignedVolunteer;
      
      const volunteerQuery = {
        user: assignedVolunteer,
        district: sos.district,
      };
      
      if (!isAlreadyAssigned) {
        volunteerQuery.availabilityStatus = 'Available';
      }

      const volunteerProfile = await Volunteer.findOne(volunteerQuery).populate('user', 'role');

      if (!volunteerProfile || volunteerProfile.user?.role !== 'Volunteer') {
        return res.status(400).json({
          success: false,
          message: `Select an available volunteer allocated to ${sos.district}`,
        });
      }
    }

    if (assignedRescueTeam) {
      const rescueTeamUser = await User.findOne({
        _id: assignedRescueTeam,
        role: 'Rescue Team',
        district: sos.district,
      });
      if (!rescueTeamUser) {
        return res.status(400).json({
          success: false,
          message: `Select a rescue team allocated to ${sos.district}`,
        });
      }
    }

    if (assignedVolunteer !== undefined) {
      sos.assignedVolunteer = assignedVolunteer || null;
    }
    if (assignedRescueTeam !== undefined) {
      sos.assignedRescueTeam = assignedRescueTeam || null;
    }
    if (adminNotes !== undefined) {
      sos.adminNotes = adminNotes;
    }

    // Automatically transition status to Assigned if not already
    if ((sos.assignedVolunteer || sos.assignedRescueTeam) && (sos.status === 'Pending' || sos.status === 'Verified')) {
      sos.status = 'Assigned';
    }

    await sos.save();

    // Fetch assigned entities to send mock notifications
    const citizen = sos.citizen;
    let volunteerUser = null;
    let rescueTeamUser = null;

    if (sos.assignedVolunteer) {
      volunteerUser = await User.findById(sos.assignedVolunteer);
    }
    if (sos.assignedRescueTeam) {
      rescueTeamUser = await User.findById(sos.assignedRescueTeam);
    }

    // 1. Notify Citizen
    let assignmentDetails = '';
    if (rescueTeamUser) assignmentDetails += `Rescue Team: ${rescueTeamUser.name} (${rescueTeamUser.phone}). `;
    if (volunteerUser) assignmentDetails += `Volunteer: ${volunteerUser.name} (${volunteerUser.phone}). `;

    if (assignmentDetails && citizen) {
      const citizenMsg = `Urgent Update: Rescue responders have been assigned to your SOS location! Details: ${assignmentDetails}. Status is now "${sos.status}".`;
      sendSMS(citizen.phone, citizenMsg);
      sendEmail(citizen.email, 'KeralaSafe Rescue Responders Assigned', citizenMsg);
      sendWhatsApp(citizen.phone, citizenMsg);
    }

    // 2. Notify Rescue Team / Volunteer
    const alertMsg = `EMERGENCY DISPATCH: You have been assigned to a ${sos.emergencyType} SOS in ${sos.district}. Contact Person: ${citizen?.name || 'Citizen'} (${sos.contactNumber}). Coordinates: Lat ${sos.latitude}, Lng ${sos.longitude}. Description: ${sos.description}`;

    if (rescueTeamUser) {
      sendSMS(rescueTeamUser.phone, alertMsg);
      sendEmail(rescueTeamUser.email, 'KeralaSafe Emergency Dispatch Assignment', alertMsg);
      sendWhatsApp(rescueTeamUser.phone, alertMsg);
    }

    if (volunteerUser) {
      sendSMS(volunteerUser.phone, alertMsg);
      sendEmail(volunteerUser.email, 'KeralaSafe Emergency Volunteer Assignment', alertMsg);
      sendWhatsApp(volunteerUser.phone, alertMsg);
    }

    return res.json({
      success: true,
      message: 'SOS assignment complete. Mock notifications dispatched.',
      sos,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete SOS Request
// @route   DELETE /api/sos/:id
// @access  Private (Admin only)
exports.deleteSOS = async (req, res) => {
  try {
    const sos = await SOSRequest.findById(req.params.id);
    if (!sos) {
      return res.status(404).json({ success: false, message: 'SOS request not found' });
    }

    await sos.deleteOne();
    return res.json({ success: true, message: 'SOS request deleted successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
