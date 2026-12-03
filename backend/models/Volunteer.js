const mongoose = require('mongoose');
const { KERALA_DISTRICTS } = require('../utils/districts');

const VolunteerSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  skills: {
    type: [String],
    enum: [
      'First Aid',
      'Swimming',
      'Driving',
      'Food Distribution',
      'Medical Support',
      'Local Guide',
    ],
    default: [],
  },
  availabilityStatus: {
    type: String,
    enum: ['Available', 'Busy', 'Unavailable'],
    default: 'Available',
  },
  district: {
    type: String,
    required: [true, 'Please specify district'],
    enum: KERALA_DISTRICTS,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Volunteer', VolunteerSchema);
