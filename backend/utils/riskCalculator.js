/**
 * Calculates disaster risk score based on local conditions
 * @param {Object} params
 * @param {number} params.rainfallLevel - Rainfall level (0-100 index or mm)
 * @param {string} params.severity - Alert severity ('Low' | 'Medium' | 'High' | 'Critical')
 * @param {number} params.sosCount - Count of active SOS requests in district
 * @param {boolean} params.nearWaterBody - Proximity to rivers/coast
 * @returns {Object} { score, level }
 */
const calculateRiskScore = ({ rainfallLevel = 0, severity = 'Low', sosCount = 0, nearWaterBody = false }) => {
  let score = 0;

  // 1. Rainfall Level contribution (Max 35 points)
  // Assume input is 0-150+ mm, normalize to 100
  const normalizedRainfall = Math.min(Number(rainfallLevel) || 0, 150);
  score += Math.round((normalizedRainfall / 150) * 35);

  // 2. Alert Severity contribution (Max 30 points)
  switch (severity) {
    case 'Critical':
      score += 30;
      break;
    case 'High':
      score += 20;
      break;
    case 'Medium':
      score += 10;
      break;
    case 'Low':
    default:
      score += 0;
      break;
  }

  // 3. SOS requests volume contribution (Max 25 points)
  const count = Number(sosCount) || 0;
  score += Math.min(count * 5, 25);

  // 4. Proximity to water body (Max 10 points)
  if (nearWaterBody === true || String(nearWaterBody) === 'true') {
    score += 10;
  }

  // Determine Level
  let level = 'Low';
  if (score >= 60) {
    level = 'High';
  } else if (score >= 30) {
    level = 'Medium';
  }

  return {
    score,
    level,
  };
};

module.exports = { calculateRiskScore };
