const mongoose = require('mongoose');
const { KERALA_DISTRICTS } = require('../utils/districts');

const AlertSchema = new mongoose.Schema({
  alertType: {
    type: String,
    required: [true, 'Please add an alert type'],
    enum: ['Flood', 'Landslide', 'Heavy Rain', 'Coastal Warning', 'Dam Alert', 'Road Block'],
  },
  district: {
    type: String,
    required: [true, 'Please add a district'],
    enum: KERALA_DISTRICTS,
  },
  severity: {
    type: String,
    required: [true, 'Please add severity level'],
    enum: ['Low', 'Medium', 'High', 'Critical'],
  },
  message: {
    type: String,
    required: [true, 'Please add alert message'],
    trim: true,
  },
  status: {
    type: String,
    enum: ['Active', 'Expired'],
    default: 'Active',
  },
  expiresAt: {
    type: Date,
    required: [true, 'Please add expiry date'],
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Alert', AlertSchema);
