require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Alert = require('../models/Alert');
const SOSRequest = require('../models/SOSRequest');
const ReliefCamp = require('../models/ReliefCamp');
const Volunteer = require('../models/Volunteer');
const { buildRescueTeamUsers } = require('../data/rescueStations');

const seedData = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/keralasafe');
    console.log('MongoDB connected for seeding...');

    // Clear existing data
    await User.deleteMany();
    await Alert.deleteMany();
    await SOSRequest.deleteMany();
    await ReliefCamp.deleteMany();
    await Volunteer.deleteMany();
    console.log('Existing collections cleared.');

    // 1. Create Users
    console.log('Seeding Users...');
    
    // Admin User
    const admin = await User.create({
      name: 'KeralaSafe Administrator',
      email: 'admin@keralasafe.org',
      phone: '9000100010',
      password: 'admin123', // Will be hashed automatically
      role: 'Admin',
      district: 'Ernakulam',
      latitude: 9.9816,
      longitude: 76.2999,
    });

    // Citizen User
    const citizen = await User.create({
      name: 'Anil Kumar',
      email: 'citizen@gmail.com',
      phone: '9000200020',
      password: 'citizen123',
      role: 'Citizen',
      district: 'Wayanad',
      latitude: 11.6050,
      longitude: 76.0830,
    });

    // Volunteer User
    const volunteer = await User.create({
      name: 'Rahul R',
      email: 'volunteer@gmail.com',
      phone: '9000300030',
      password: 'volunteer123',
      role: 'Volunteer',
      district: 'Kozhikode',
      latitude: 11.2588,
      longitude: 75.7804,
    });

    // District-wise Fire & Rescue Station accounts
    const rescueTeams = await User.create(buildRescueTeamUsers());
    const rescueTeam = rescueTeams.find((team) => team.email === 'rescue@keralasafe.org');

    console.log(`Users seeded, including ${rescueTeams.length} district-wise rescue stations.`);

    // 2. Initialize Volunteer profile
    console.log('Seeding Volunteer Details...');
    await Volunteer.create({
      user: volunteer._id,
      skills: ['First Aid', 'Swimming', 'Driving', 'Local Guide'],
      availabilityStatus: 'Available',
      district: 'Kozhikode',
    });
    console.log('Volunteer details seeded.');

    // 3. Create Alerts
    console.log('Seeding Alerts...');
    const oneDay = 24 * 60 * 60 * 1000;
    
    await Alert.create([
      {
        alertType: 'Landslide',
        district: 'Wayanad',
        severity: 'Critical',
        message: 'Severe landslide warning triggered for Kalpetta and Vythiri regions. Immediate evacuation requested.',
        status: 'Active',
        expiresAt: new Date(Date.now() + 2 * oneDay),
      },
      {
        alertType: 'Flood',
        district: 'Alappuzha',
        severity: 'High',
        message: 'Kuttanad region river levels exceed safety levels. Heavy flooding reported in low-lying areas.',
        status: 'Active',
        expiresAt: new Date(Date.now() + oneDay),
      },
      {
        alertType: 'Heavy Rain',
        district: 'Idukki',
        severity: 'High',
        message: 'Extremely heavy rainfall expected in high range zones. Night travel ban enforced.',
        status: 'Active',
        expiresAt: new Date(Date.now() + 1.5 * oneDay),
      },
      {
        alertType: 'Dam Alert',
        district: 'Ernakulam',
        severity: 'Medium',
        message: 'Sholayar dam shutters to open partially. People residing on river banks advised to stay vigilant.',
        status: 'Active',
        expiresAt: new Date(Date.now() + 12 * 60 * 60 * 1000),
      },
      {
        alertType: 'Coastal Warning',
        district: 'Thiruvananthapuram',
        severity: 'Low',
        message: 'Rough sea alert. Fishermen advised not to venture into deep sea for 12 hours.',
        status: 'Expired',
        expiresAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // Expired 2h ago
      },
    ]);
    console.log('Alerts seeded.');

    // 4. Create Relief Camps
    console.log('Seeding Relief Camps...');
    await ReliefCamp.create([
      {
        name: 'Kalpetta Government Model School Camp',
        district: 'Wayanad',
        address: 'Near Civil Station, Kalpetta, Wayanad',
        capacity: 500,
        currentOccupancy: 120,
        contactNumber: '9446011223',
        facilities: ['Food', 'Water', 'Medical Support', 'First Aid', 'Power Backup'],
        latitude: 11.6080,
        longitude: 76.0865,
      },
      {
        name: 'Kuttanad Community Parish Hall',
        district: 'Alappuzha',
        address: 'St. Joseph Parish, Kuttanad, Alappuzha',
        capacity: 300,
        currentOccupancy: 80,
        contactNumber: '9446011224',
        facilities: ['Food', 'Water', 'First Aid', 'Local Guide'],
        latitude: 9.4988,
        longitude: 76.3388,
      },
      {
        name: 'Kakkanad Town Hall Camp',
        district: 'Ernakulam',
        address: 'Kakkanad Junction, Kochi',
        capacity: 400,
        currentOccupancy: 10,
        contactNumber: '9446011225',
        facilities: ['Food', 'Water', 'Power Backup', 'Sanitation'],
        latitude: 9.9818,
        longitude: 76.3299,
      },
      {
        name: 'Munnar Town Hall Relief Center',
        district: 'Idukki',
        address: 'Munnar High Range Rd, Munnar, Idukki',
        capacity: 250,
        currentOccupancy: 45,
        contactNumber: '9446011226',
        facilities: ['Food', 'Water', 'Medical Support'],
        latitude: 9.9192,
        longitude: 77.0630,
      },
      {
        name: 'Kozhikode Town Beach Shelter',
        district: 'Kozhikode',
        address: 'Beach Rd Grounds, Kozhikode',
        capacity: 350,
        currentOccupancy: 15,
        contactNumber: '9446011227',
        facilities: ['Food', 'Water', 'First Aid', 'Blankets'],
        latitude: 11.2592,
        longitude: 75.7724,
      },
    ]);
    console.log('Relief camps seeded.');

    // 5. Create SOS requests
    console.log('Seeding SOS Requests...');
    await SOSRequest.create([
      {
        citizen: citizen._id,
        emergencyType: 'Landslide Rescue',
        description: 'Mudslide blocking back exit of the house. We are 4 people trapped inside. Heavy rains continuing.',
        contactNumber: '9845098450',
        district: 'Wayanad',
        latitude: 11.6050,
        longitude: 76.0830,
        numberOfPeopleAffected: 4,
        status: 'Pending',
      },
      {
        citizen: citizen._id,
        emergencyType: 'Flood Rescue',
        description: 'First floor flooded completely in Alappuzha low range area. Family of 6 stuck on rooftop. Urgent evacuation needed.',
        contactNumber: '9845098451',
        district: 'Alappuzha',
        latitude: 9.4975,
        longitude: 76.3380,
        numberOfPeopleAffected: 6,
        status: 'Verified',
      },
      {
        citizen: citizen._id,
        emergencyType: 'Medical Emergency',
        description: 'Elderly patient having severe breathing trouble. Road blocked by fallen tree. Need immediate medical transport or oxygen kit.',
        contactNumber: '9845098452',
        district: 'Idukki',
        latitude: 9.9189,
        longitude: 77.0627,
        numberOfPeopleAffected: 1,
        status: 'Assigned',
        assignedRescueTeam: rescueTeam._id,
        adminNotes: 'Assigned Idukki Fire & Rescue Station. Responders moving with oxygen cylinders.',
      },
      {
        citizen: citizen._id,
        emergencyType: 'Food/Water Needed',
        description: 'A local neighborhood of 10 people has run out of drinking water and dry rations due to isolation by water logging.',
        contactNumber: '9845098453',
        district: 'Kozhikode',
        latitude: 11.2588,
        longitude: 75.7804,
        numberOfPeopleAffected: 10,
        status: 'In Progress',
        assignedVolunteer: volunteer._id,
        adminNotes: 'Assigned Volunteer Rahul R to coordinate food packets distribution.',
      },
      {
        citizen: citizen._id,
        emergencyType: 'Missing Person',
        description: 'Relative last seen near Thrissur river crossing before bridge overflowed. Not answering phone.',
        contactNumber: '9845098454',
        district: 'Thrissur',
        latitude: 10.5276,
        longitude: 76.2144,
        numberOfPeopleAffected: 1,
        status: 'Rescued',
        adminNotes: 'Found and relocated to safety at camp. Citizen notified.',
      },
    ]);
    console.log('SOS Requests seeded.');

    console.log('Database Seeding Complete!');
    process.exit(0);
  } catch (error) {
    console.error('Error during seeding database:', error);
    process.exit(1);
  }
};

seedData();
