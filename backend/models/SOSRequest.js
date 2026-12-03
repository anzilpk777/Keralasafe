const mongoose = require('mongoose');
const { KERALA_DISTRICTS } = require('../utils/districts');

const SOSRequestSchema = new mongoose.Schema({
  citizen: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  emergencyType: {
    type: String,
    required: [true, 'Please add an emergency type'],
    enum: [
      'Flood Rescue',
      'Landslide Rescue',
      'Medical Emergency',
      'Food/Water Needed',
      'Shelter Needed',
      'Road Blocked',
      'Missing Person',
    ],
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
  },
  contactNumber: {
    type: String,
    required: [true, 'Please add a contact phone number'],
  },
  district: {
    type: String,
    required: [true, 'Please select a district'],
    enum: KERALA_DISTRICTS,
  },
  latitude: {
    type: Number,
    required: [true, 'Please add latitude coordinate'],
    min: [-90, 'Latitude must be at least -90'],
    max: [90, 'Latitude must be at most 90'],
  },
  longitude: {
    type: Number,
    required: [true, 'Please add longitude coordinate'],
    min: [-180, 'Longitude must be at least -180'],
    max: [180, 'Longitude must be at most 180'],
  },
  numberOfPeopleAffected: {
    type: Number,
    required: [true, 'Please add number of affected individuals'],
    default: 1,
    min: [1, 'At least one affected individual is required'],
  },
  imageUrl: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['Pending', 'Verified', 'Assigned', 'In Progress', 'Rescued', 'Closed'],
    default: 'Pending',
  },
  assignedVolunteer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  assignedRescueTeam: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  adminNotes: {
    type: String,
    default: '',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('SOSRequest', SOSRequestSchema);
