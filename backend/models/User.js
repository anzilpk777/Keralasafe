const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { KERALA_DISTRICTS } = require('../utils/districts');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please add a valid email'],
  },
  phone: {
    type: String,
    required: [true, 'Please add a phone number'],
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6,
    select: false,
  },
  role: {
    type: String,
    enum: ['Citizen', 'Volunteer', 'Rescue Team', 'Admin'],
    default: 'Citizen',
  },
  district: {
    type: String,
    required: [true, 'Please specify a district'],
    enum: KERALA_DISTRICTS,
  },
  latitude: {
    type: Number,
    required: false,
    min: [-90, 'Latitude must be at least -90'],
    max: [90, 'Latitude must be at most 90'],
  },
  longitude: {
    type: Number,
    required: false,
    min: [-180, 'Longitude must be at least -180'],
    max: [180, 'Longitude must be at most 180'],
  },
}, {
  timestamps: true,
});

// Encrypt password using bcryptjs
UserSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
