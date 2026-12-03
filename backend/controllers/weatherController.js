const https = require('https');
const { DISTRICT_COORDINATES } = require('../utils/districts');

// @desc    Get live weather metrics by district
// @route   GET /api/weather/:district
// @access  Private (Authenticated)
exports.getWeatherByDistrict = async (req, res) => {
  try {
    const { district } = req.params;

    if (!district) {
      return res.status(400).json({ success: false, message: 'Please specify a district' });
    }

    const coords = DISTRICT_COORDINATES[district];
    if (!coords) {
      return res.status(400).json({ success: false, message: `Invalid district name: ${district}` });
    }

    const { latitude, longitude } = coords;

    // Fetch from Open-Meteo (No API Key Required)
    const fetchFromAPI = () => {
      return new Promise((resolve, reject) => {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;
        
        https.get(url, { headers: { 'User-Agent': 'KeralaSafe' } }, (apiRes) => {
          if (apiRes.statusCode !== 200) {
            reject(new Error(`API returned status ${apiRes.statusCode}`));
            return;
          }

          let rawData = '';
          apiRes.on('data', (chunk) => {
            rawData += chunk;
          });
          apiRes.on('end', () => {
            try {
              const parsed = JSON.parse(rawData);
              if (parsed && parsed.current_weather) {
                resolve({
                  temperature: parsed.current_weather.temperature,
                  windspeed: parsed.current_weather.windspeed,
                  weathercode: parsed.current_weather.weathercode,
                  isFallback: false,
                });
              } else {
                reject(new Error('Invalid response structure'));
              }
            } catch (e) {
              reject(e);
            }
          });
        }).on('error', (err) => {
          reject(err);
        });
      });
    };

    try {
      // Set a 4 second timeout for Open-Meteo request
      const weatherData = await Promise.race([
        fetchFromAPI(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Request Timeout')), 4000))
      ]);

      return res.json({
        success: true,
        weather: weatherData
      });
    } catch (apiError) {
      console.warn(`[WEATHER API ERROR] Falling back to simulated weather for ${district}: ${apiError.message}`);
      
      // Safe fallback data: simulate temperature/rain based on alert warnings or default state
      return res.json({
        success: true,
        weather: {
          temperature: 27.2,
          windspeed: 14.5,
          weathercode: 3, // Overcast
          isFallback: true
        }
      });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
