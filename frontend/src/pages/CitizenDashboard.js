import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { alertAPI, campAPI, sosAPI } from '../services/api';
import WeatherWidget from '../components/WeatherWidget';
import Icon from '../components/Icon';
import '../style/CitizenDashboard.css';

const CitizenDashboard = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [alerts, setAlerts] = useState([]);
  const [camps, setCamps] = useState([]);
  const [mySOS, setMySOS] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');

        // 1. Fetch active alerts in citizen's district
        const alertsRes = await alertAPI.getAlerts({ district: user.district, status: 'Active' });
        if (alertsRes.data.success) {
          setAlerts(alertsRes.data.alerts);
        }

        // 2. Fetch relief camps in citizen's district
        const campsRes = await campAPI.getCamps({ district: user.district });
        if (campsRes.data.success) {
          setCamps(campsRes.data.camps);
        }

        // 3. Fetch citizen's personal SOS requests status
        const sosRes = await sosAPI.getMySOS();
        if (sosRes.data.success) {
          setMySOS(sosRes.data.sosRequests);
        }
      } catch (err) {
        console.error('Error fetching citizen dashboard data:', err);
        setError('Failed to load dashboard data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchData();
    }
  }, [user]);

  // Find if there is a critical alert active in their district
  const hasCriticalAlert = alerts.some((a) => a.severity === 'Critical');

  return (
    <div className="citizen-dashboard-container">
      {/* Welcome & District Info Header */}
      <header className="dashboard-header glass-card">
        <div className="header-info">
          <span className="welcome-tag">{t('citProfile')}</span>
          <h2>{t('citWelcome')}{user?.name}</h2>
          <p>
            {t('citHomeDist')} <strong>{user?.district}</strong> | {t('citRegPhone')} {user?.phone}
          </p>
        </div>
        <div className="header-actions">
          <Link to="/sos-request" className="btn btn-danger btn-sos-pulse">
            <Icon name="siren" size={18} /> {t('citSOSBtn')}
          </Link>
        </div>
      </header>

      {/* Critical Warning Callout */}
      {hasCriticalAlert && (
        <div className="critical-district-warning animate-pulse-danger">
          <h3>⚠️ {t('citCritAlert')}</h3>
          <p>{t('citCritAlertDesc')}</p>
        </div>
      )}

      {error && <div className="alert-message alert-message-danger">{error}</div>}

      {loading ? (
        <div className="loading-spinner-container">
          <div className="spinner"></div>
          <p>Loading dashboard metrics...</p>
        </div>
      ) : (
        <div className="dashboard-grid">
          {/* Column 1: Personal SOS Logs & Active Warnings */}
          <div className="dashboard-column flex-column gap-1-5">
            {/* SOS Requests Status Tracker */}
            <div className="glass-card section-card">
              <div className="section-title-bar">
                <h3>{t('citMySOS')}</h3>
                <Link to="/my-requests" className="view-all-link">{t('citManageLogs')}</Link>
              </div>

              {mySOS.length === 0 ? (
                <div className="empty-section-info">
                  <p>{t('citNoSOS')}</p>
                  <Link to="/sos-request" className="btn btn-secondary btn-sm">{t('citCreateSOSLink')}</Link>
                </div>
              ) : (
                <div className="sos-list-small">
                  {mySOS.slice(0, 3).map((sos) => (
                    <div key={sos._id} className="sos-small-item">
                      <div className="sos-item-header">
                        <strong className="sos-type-label">🚨 {sos.emergencyType}</strong>
                        <span className={`status-badge status-${sos.status.toLowerCase().replace(' ', '-')}`}>
                          {sos.status}
                        </span>
                      </div>
                      <p className="sos-desc-preview">{sos.description.substring(0, 75)}...</p>
                      {sos.assignedVolunteer || sos.assignedRescueTeam ? (
                        <div className="sos-assignment-tag">
                          {t('citRespondersAssigned')} {sos.assignedVolunteer?.phone || sos.assignedRescueTeam?.phone}
                        </div>
                      ) : (
                        <span className="waiting-tag">{t('citWaitingAssign')}</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Local Active Warnings */}
            <div className="glass-card section-card">
              <div className="section-title-bar">
                <h3>{t('citActiveAlertsDist')} ({user?.district})</h3>
                <Link to="/alerts" className="view-all-link">{t('citOtherDistricts')}</Link>
              </div>

              {alerts.length === 0 ? (
                <div className="empty-section-info">
                  <p>✅ {t('citNoAlertsDist')}{user?.district}.</p>
                </div>
              ) : (
                <div className="local-alerts-list">
                  {alerts.map((alert) => (
                    <div key={alert._id} className={`local-alert-item severity-border-${alert.severity.toLowerCase()}`}>
                      <div className="alert-top-row">
                        <span className={`badge badge-${alert.severity.toLowerCase()}`}>{alert.severity}</span>
                        <strong className="alert-type">{alert.alertType} Warning</strong>
                      </div>
                      <p className="alert-msg">{alert.message}</p>
                      <small className="alert-expiry">{t('citExpires')}{new Date(alert.expiresAt).toLocaleString()}</small>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Column 2: Relief Camps Nearby & Navigation Guides */}
          <div className="dashboard-column flex-column gap-1-5">
            {/* Live Weather Widget */}
            <WeatherWidget district={user?.district} />

            {/* Relief Camps list */}
            <div className="glass-card section-card">
              <div className="section-title-bar">
                <h3>{t('citNearbyCamps')}</h3>
                <Link to="/camps" className="view-all-link">{t('citBrowseMap')}</Link>
              </div>

              {camps.length === 0 ? (
                <div className="empty-section-info">
                  <p>{t('citNoCampsDist')}</p>
                  <Link to="/camps" className="btn btn-secondary btn-sm">{t('citSearchOther')}</Link>
                </div>
              ) : (
                <div className="local-camps-list">
                  {camps.map((camp) => {
                    const available = camp.capacity - camp.currentOccupancy;
                    const safeCapacity = Math.max(Number(camp.capacity) || 1, 1);
                    const occupancyPercentage = Math.round((camp.currentOccupancy / safeCapacity) * 100);

                    return (
                      <div key={camp._id} className="local-camp-item">
                        <div className="camp-top-row">
                          <strong className="camp-title">🏕️ {camp.name}</strong>
                          <span className="camp-capacity-count">{available} {t('citVacancies')}</span>
                        </div>
                        
                        {/* Occupancy Indicator Bar */}
                        <div className="occupancy-progress-bar-container">
                          <div
                            className={`occupancy-bar-fill ${occupancyPercentage > 85 ? 'full' : ''}`}
                            style={{ width: `${Math.min(occupancyPercentage, 100)}%` }}
                          ></div>
                        </div>
                        
                        <div className="camp-footer-row">
                          <span>📞 {t('citEmergencyContact')} <strong>{camp.contactNumber}</strong></span>
                          <span>🏢 {t('citOccupied')}{occupancyPercentage}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Quick Portals Links */}
            <div className="glass-card section-card quick-portals-card">
              <h3>{t('citActionPortal')}</h3>
              <p>{t('citActionPortalDesc')}</p>
              <div className="actions-buttons-grid">
                <Link to="/map-view" className="portal-btn">
                  <span className="portal-btn-icon"><Icon name="map" size={27} /></span>
                  <span>{t('citInteractiveMap')}</span>
                </Link>
                <Link to="/safety-tips" className="portal-btn">
                  <span className="portal-btn-icon"><Icon name="book" size={27} /></span>
                  <span>{t('citSafetyTips')}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CitizenDashboard;
