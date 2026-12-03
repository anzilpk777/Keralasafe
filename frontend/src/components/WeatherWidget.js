import React, { useState, useEffect } from 'react';
import { weatherAPI } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import Icon from './Icon';
import '../style/WeatherWidget.css';

const WeatherWidget = ({ district }) => {
  const { t } = useLanguage();
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchWeather = async () => {
      if (!district) return;
      try {
        setLoading(true);
        setError(false);
        const response = await weatherAPI.getWeather(district);
        if (response.data && response.data.success) {
          setWeather(response.data.weather);
        } else {
          setError(true);
        }
      } catch (err) {
        console.error('Error loading weather data:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [district]);

  if (!district) return null;

  const getWeatherCondition = (code) => {
    if (code === 0) return { label: t('weatherClear'), icon: 'sun' };
    if ([1, 2, 3].includes(code)) return { label: t('weatherPartlyCloudy'), icon: 'cloud' };
    if ([45, 48].includes(code)) return { label: t('weatherFog'), icon: 'cloud' };
    if ([51, 53, 55, 56, 57].includes(code)) return { label: t('weatherDrizzle'), icon: 'cloudRain' };
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { label: t('weatherRain'), icon: 'cloudRain' };
    if ([95, 96, 99].includes(code)) return { label: t('weatherStorm'), icon: 'cloudLightning' };
    return { label: t('weatherCloudy'), icon: 'cloud' };
  };

  const currentCondition = weather ? getWeatherCondition(weather.weathercode) : { label: t('weatherCloudy'), icon: 'cloud' };

  return (
    <div className="weather-widget-card glass-card">
      <div className="widget-header">
        <div className="header-meta">
          <span className="live-badge">
            <span className="dot pulse-green"></span>
            {t('liveWeatherStatus')}
          </span>
          <h4>{district}</h4>
        </div>
        <span className="weather-header-icon">
          <Icon name={currentCondition.icon} size={28} className="weather-animate" />
        </span>
      </div>

      {loading ? (
        <div className="weather-widget-loader">
          <div className="spinner-mini"></div>
          <p>{t('weatherLoading')}</p>
        </div>
      ) : error || !weather ? (
        <div className="weather-widget-error">
          <p>Weather feed unavailable</p>
        </div>
      ) : (
        <div className="weather-body">
          <div className="weather-main-row">
            <span className="temp-display">{weather.temperature}°C</span>
            <span className="condition-tag">{currentCondition.label}</span>
          </div>

          <div className="weather-details-grid">
            <div className="detail-item">
              <span className="detail-icon"><Icon name="wind" size={15} /></span>
              <div className="detail-text">
                <span className="detail-title">{t('weatherWind')}</span>
                <span className="detail-val">{weather.windspeed} km/h</span>
              </div>
            </div>
          </div>

          {weather.isFallback && (
            <span className="weather-fallback-badge">
              ⚠️ {t('weatherFallback')}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default WeatherWidget;
