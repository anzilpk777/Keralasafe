const User = require('../models/User');
const SOSRequest = require('../models/SOSRequest');
const Alert = require('../models/Alert');
const ReliefCamp = require('../models/ReliefCamp');
const Volunteer = require('../models/Volunteer');
const { calculateRiskScore } = require('../utils/riskCalculator');
const { KERALA_DISTRICTS, WATER_BODY_DISTRICTS } = require('../utils/districts');

// @desc    Get dashboard metrics for Admin
// @route   GET /api/dashboard/admin
// @access  Private (Admin or Rescue Team)
exports.getAdminDashboard = async (req, res) => {
  try {
    const filter = {};
    if (req.user && req.user.role === 'Rescue Team') {
      filter.district = req.user.district;
    }

    const totalUsers = await User.countDocuments(filter);
    const totalSOS = await SOSRequest.countDocuments(filter);
    const pendingSOS = await SOSRequest.countDocuments({ status: 'Pending', ...filter });
    const rescuedSOS = await SOSRequest.countDocuments({ status: 'Rescued', ...filter });
    const activeAlerts = await Alert.countDocuments({
      status: 'Active',
      expiresAt: { $gt: new Date() },
      ...filter
    });
    const totalCamps = await ReliefCamp.countDocuments(filter);
    const totalVolunteers = await Volunteer.countDocuments(filter);

    const recentSOS = await SOSRequest.find(filter)
      .populate('citizen', 'name email phone')
      .sort({ createdAt: -1 })
      .limit(6);

    // Group SOS requests by district
    const districtSOSRaw = await SOSRequest.aggregate([
      { $match: { status: { $nin: ['Rescued', 'Closed'] } } },
      { $group: { _id: '$district', count: { $sum: 1 } } },
    ]);

    // Map to simple key-value dictionary for easy display
    const districtSOSCount = {};
    districtSOSRaw.forEach((item) => {
      if (item._id) {
        districtSOSCount[item._id] = item.count;
      }
    });

    const districtRisks = [];
    const severityRank = { Low: 0, Medium: 1, High: 2, Critical: 3 };

    for (const dist of KERALA_DISTRICTS) {
      const activeDistrictAlerts = await Alert.find({
        district: dist,
        status: 'Active',
        expiresAt: { $gt: new Date() },
      });
      const highestAlert = activeDistrictAlerts.sort(
        (a, b) => severityRank[b.severity] - severityRank[a.severity]
      )[0];

      let alertSeverity = 'Low';
      let rainfallLevel = 25; // Base default rainfall mm

      if (highestAlert) {
        alertSeverity = highestAlert.severity;
        if (alertSeverity === 'Critical') rainfallLevel = 130;
        else if (alertSeverity === 'High') rainfallLevel = 90;
        else if (alertSeverity === 'Medium') rainfallLevel = 50;
      }

      const sosCount = districtSOSCount[dist] || 0;
      const nearWaterBody = WATER_BODY_DISTRICTS.has(dist);

      // Add extra rainfall factor if there are many SOS requests
      if (sosCount > 2) {
        rainfallLevel += 20;
      }

      const risk = calculateRiskScore({
        rainfallLevel,
        severity: alertSeverity,
        sosCount,
        nearWaterBody,
      });

      districtRisks.push({
        district: dist,
        sosCount,
        alertSeverity,
        rainfallLevel,
        nearWaterBody,
        riskScore: risk.score,
        riskLevel: risk.level,
      });
    }

    return res.json({
      success: true,
      metrics: {
        totalUsers,
        totalSOS,
        pendingSOS,
        rescuedSOS,
        activeAlerts,
        totalCamps,
        totalVolunteers,
      },
      recentSOS,
      districtSOSCount,
      districtRisks,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
