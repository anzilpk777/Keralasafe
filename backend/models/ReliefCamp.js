const mongoose = require('mongoose');
const { KERALA_DISTRICTS } = require('../utils/districts');

const ReliefCampSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a camp name'],
    trim: true,
  },
  district: {
    type: String,
    required: [true, 'Please specify district'],
    enum: KERALA_DISTRICTS,
  },
  address: {
    type: String,
    required: [true, 'Please add address details'],
  },
  capacity: {
    type: Number,
    required: [true, 'Please specify total capacity'],
    min: [1, 'Camp capacity must be at least one'],
  },
  currentOccupancy: {
    type: Number,
    required: [true, 'Please specify current occupancy count'],
    default: 0,
    min: [0, 'Current occupancy cannot be negative'],
    validate: {
      validator(value) {
        return value <= this.capacity;
      },
      message: 'Current occupancy cannot exceed camp capacity',
    },
  },
  contactNumber: {
    type: String,
    required: [true, 'Please add camp contact number'],
  },
  facilities: {
    type: [String],
    default: [],
  },
  latitude: {
    type: Number,
    required: [true, 'Please specify latitude coordinate'],
    min: [-90, 'Latitude must be at least -90'],
    max: [90, 'Latitude must be at most 90'],
  },
  longitude: {
    type: Number,
    required: [true, 'Please specify longitude coordinate'],
    min: [-180, 'Longitude must be at least -180'],
    max: [180, 'Longitude must be at most 180'],
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('ReliefCamp', ReliefCampSchema);
