const KERALA_DISTRICTS = [
  'Alappuzha',
  'Ernakulam',
  'Idukki',
  'Kannur',
  'Kasaragod',
  'Kollam',
  'Kottayam',
  'Kozhikode',
  'Malappuram',
  'Palakkad',
  'Pathanamthitta',
  'Thiruvananthapuram',
  'Thrissur',
  'Wayanad',
];

const WATER_BODY_DISTRICTS = new Set([
  'Alappuzha',
  'Ernakulam',
  'Kannur',
  'Kasaragod',
  'Kollam',
  'Kozhikode',
  'Malappuram',
  'Thiruvananthapuram',
  'Thrissur',
]);

const DISTRICT_COORDINATES = {
  Alappuzha: { latitude: 9.4981, longitude: 76.3388 },
  Ernakulam: { latitude: 9.9816, longitude: 76.2999 },
  Idukki: { latitude: 9.9189, longitude: 77.0627 },
  Kannur: { latitude: 11.8745, longitude: 75.3704 },
  Kasaragod: { latitude: 12.5102, longitude: 74.9852 },
  Kollam: { latitude: 8.8932, longitude: 76.6141 },
  Kottayam: { latitude: 9.5916, longitude: 76.5220 },
  Kozhikode: { latitude: 11.2588, longitude: 75.7804 },
  Malappuram: { latitude: 11.0722, longitude: 76.0740 },
  Palakkad: { latitude: 10.7867, longitude: 76.6548 },
  Pathanamthitta: { latitude: 9.2648, longitude: 76.7870 },
  Thiruvananthapuram: { latitude: 8.5241, longitude: 76.9366 },
  Thrissur: { latitude: 10.5276, longitude: 76.2144 },
  Wayanad: { latitude: 11.6050, longitude: 76.0830 }
};

module.exports = {
  KERALA_DISTRICTS,
  WATER_BODY_DISTRICTS,
  DISTRICT_COORDINATES
};

