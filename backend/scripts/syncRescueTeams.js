require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const { buildRescueTeamUsers } = require('../data/rescueStations');

const syncRescueTeams = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/keralasafe');

    const rescueTeams = buildRescueTeamUsers();
    let created = 0;
    let updated = 0;

    for (const rescueTeam of rescueTeams) {
      const existingTeam = await User.findOne({ email: rescueTeam.email }).select('+password');

      if (!existingTeam) {
        await User.create(rescueTeam);
        created += 1;
        continue;
      }

      existingTeam.name = rescueTeam.name;
      existingTeam.phone = rescueTeam.phone;
      existingTeam.role = rescueTeam.role;
      existingTeam.district = rescueTeam.district;
      existingTeam.latitude = rescueTeam.latitude;
      existingTeam.longitude = rescueTeam.longitude;
      await existingTeam.save();
      updated += 1;
    }

    console.log(`Rescue station sync complete. Created: ${created}. Updated: ${updated}. Total defaults: ${rescueTeams.length}.`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Error syncing rescue stations:', error);
    process.exit(1);
  }
};

syncRescueTeams();
