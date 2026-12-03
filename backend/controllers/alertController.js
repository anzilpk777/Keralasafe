const Alert = require('../models/Alert');
const User = require('../models/User');
const { sendEmail, sendSMS, sendWhatsApp } = require('../utils/notifier');

// @desc    Create a disaster alert
// @route   POST /api/alerts
// @access  Private (Admin)
exports.createAlert = async (req, res) => {
  try {
    const { alertType, district, severity, message, expiresAt } = req.body;

    const alert = await Alert.create({
      alertType,
      district,
      severity,
      message,
      expiresAt: expiresAt || new Date(Date.now() + 24 * 60 * 60 * 1000), // Default 24h
      status: 'Active',
    });

    // Check if severity is Critical to notify affected citizens in that district
    if (severity === 'Critical') {
      // Find all users in the affected district
      const usersToNotify = await User.find({ district });
      
      console.log(`[DISASTER NOTIFIER] Critical Alert created for ${district}. Broadcasting to ${usersToNotify.length} residents...`);
      
      usersToNotify.forEach(user => {
        const alertMsg = `CRITICAL WARNING: A ${alertType} alert has been issued for ${district}. Message: ${message}. Take shelter immediately.`;
        sendSMS(user.phone, alertMsg);
        sendEmail(user.email, `CRITICAL DISASTER ALERT - ${alertType} in ${district}`, alertMsg);
        sendWhatsApp(user.phone, alertMsg);
      });
    }

    return res.status(201).json({ success: true, alert });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all alerts (filtered by district, status)
// @route   GET /api/alerts
// @access  Public
exports.getAlerts = async (req, res) => {
  try {
    const { district, status } = req.query;
    const filter = {};
    if (district) filter.district = district;
    if (status) {
      filter.status = status;
      if (status === 'Active') {
        filter.expiresAt = { $gt: new Date() };
      }
    }

    const alerts = await Alert.find(filter).sort({ createdAt: -1 });
    return res.json({ success: true, count: alerts.length, alerts });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single alert details
// @route   GET /api/alerts/:id
// @access  Public
exports.getAlertById = async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id);
    if (!alert) {
      return res.status(404).json({ success: false, message: 'Alert not found' });
    }
    return res.json({ success: true, alert });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update alert
// @route   PUT /api/alerts/:id
// @access  Private (Admin)
exports.updateAlert = async (req, res) => {
  try {
    let alert = await Alert.findById(req.params.id);
    if (!alert) {
      return res.status(404).json({ success: false, message: 'Alert not found' });
    }

    const { alertType, district, severity, message, status, expiresAt } = req.body;

    alert.alertType = alertType || alert.alertType;
    alert.district = district || alert.district;
    alert.severity = severity || alert.severity;
    alert.message = message || alert.message;
    alert.status = status || alert.status;
    if (expiresAt) alert.expiresAt = expiresAt;

    await alert.save();
    return res.json({ success: true, alert });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete alert
// @route   DELETE /api/alerts/:id
// @access  Private (Admin)
exports.deleteAlert = async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id);
    if (!alert) {
      return res.status(404).json({ success: false, message: 'Alert not found' });
    }

    await alert.deleteOne();
    return res.json({ success: true, message: 'Alert removed successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
