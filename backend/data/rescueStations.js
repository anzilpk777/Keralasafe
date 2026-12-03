const DEFAULT_RESCUE_TEAM_PASSWORD = 'rescue123';

const DISTRICT_CENTERS = {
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
  Wayanad: { latitude: 11.6050, longitude: 76.0830 },
};

const RESCUE_STATIONS_BY_DISTRICT = {
  Thiruvananthapuram: [
    'Kerala Fire and Rescue Services Station, Thiruvananthapuram',
    'Parassala',
    'Neyyattinkara',
    'Kattakada',
    'Nedumangad',
    'Attingal',
    'Varkala',
    'Poovar',
  ],
  Kollam: [
    'Kollam',
    'Chavara',
    'Karunagappally',
    'Kottarakkara',
    'Pathanapuram',
    'Punalur',
    'Anchal',
  ],
  Pathanamthitta: ['Pathanamthitta', 'Adoor', 'Thiruvalla', 'Ranni', 'Konni'],
  Alappuzha: ['Alappuzha', 'Cherthala', 'Kayamkulam', 'Haripad', 'Mavelikkara', 'Chengannur'],
  Kottayam: ['Kottayam', 'Pala', 'Ettumanoor', 'Pampady', 'Kaduthuruthy', 'Vaikom'],
  Idukki: ['Thodupuzha', 'Munnar', 'Kattappana', 'Peerumedu', 'Idukki', 'Moolamattom', 'Adimali', 'Nedumkandam'],
  Ernakulam: [
    'Ernakulam',
    'Club Road',
    'Mattancherry',
    'Thrikkakara',
    'Aluva',
    'Angamaly',
    'Perumbavoor',
    'Kothamangalam',
    'Muvattupuzha',
    'Piravom',
    'Thrippunithura',
    'North Paravur',
    'Kalloorkkad',
    'Eloor',
    'Pattimattom',
    'Koothattukulam',
    'Mulanthuruthy',
    'Vypin',
  ],
  Thrissur: ['Thrissur', 'Chalakudy', 'Guruvayur', 'Irinjalakuda', 'Kunnamkulam', 'Wadakkanchery', 'Kodungallur', 'Mala', 'Puthukkad', 'Nattika'],
  Palakkad: ['Palakkad', 'Kanjikode', 'Chittur', 'Ottapalam', 'Pattambi', 'Mannarkkad', 'Alathur', 'Shornur'],
  Malappuram: ['Malappuram', 'Manjeri', 'Perinthalmanna', 'Tirur', 'Tirurangadi', 'Nilambur', 'Kondotty', 'Ponnani'],
  Kozhikode: ['Kozhikode', 'Vadakara', 'Koyilandy', 'narikuni', 'mukkam', 'Ramanattukara'],
  Wayanad: ['Kalpetta', 'Sulthan Bathery', 'Mananthavady'],
  Kannur: ['Kannur', 'Thalassery', 'Mattannur', 'Payyannur', 'Iritty', 'Taliparamba'],
  Kasaragod: ['Kasaragod', 'Kanhangad', 'Uppala', 'Trikaripur'],
};

const slugify = (value) => value
  .toLowerCase()
  .replace(/&/g, 'and')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

const buildRescueTeamUsers = () => {
  let stationNumber = 0;

  return Object.entries(RESCUE_STATIONS_BY_DISTRICT).flatMap(([district, stations]) => {
    const center = DISTRICT_CENTERS[district];

    return stations.map((station, districtIndex) => {
      stationNumber += 1;
      const offset = (districtIndex % 5) * 0.002;
      const isDemoStation = district === 'Idukki' && station === 'Idukki';

      return {
        name: station.includes('Fire') ? station : `${station} Fire & Rescue Station`,
        email: isDemoStation
          ? 'rescue@keralasafe.org'
          : `rescue.${slugify(district)}.${slugify(station)}@keralasafe.org`,
        phone: String(9100000000 + stationNumber),
        password: DEFAULT_RESCUE_TEAM_PASSWORD,
        role: 'Rescue Team',
        district,
        latitude: center.latitude + offset,
        longitude: center.longitude - offset,
      };
    });
  });
};

module.exports = {
  DEFAULT_RESCUE_TEAM_PASSWORD,
  DISTRICT_CENTERS,
  RESCUE_STATIONS_BY_DISTRICT,
  buildRescueTeamUsers,
};
