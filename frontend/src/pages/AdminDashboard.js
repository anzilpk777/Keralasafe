import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { dashboardAPI } from '../services/api';
import WeatherWidget from '../components/WeatherWidget';
import Icon from '../components/Icon';
import '../style/AdminDashboard.css';

const AdminDashboard = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [metrics, setMetrics] = useState(null);
  const [recentSOS, setRecentSOS] = useState([]);
  const [districtRisks, setDistrictRisks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await dashboardAPI.getAdminDashboard();
      if (response.data.success) {
        setMetrics(response.data.metrics);
        setRecentSOS(response.data.recentSOS);
        setDistrictRisks(response.data.districtRisks);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch admin metrics. Make sure you are authenticated as Admin/Rescue Team.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="admin-dashboard-page">
      <header className="dashboard-header-row">
        <div>
          <h2>{t('admTitle')}</h2>
          <p>{t('admSubtitle')}</p>
        </div>
        <div className="admin-quick-actions">
          <Link to="/create-alert" className="btn btn-warning">
            <Icon name="radio" size={17} /> {t('admBroadcast')}
          </Link>
          <Link to="/add-camp" className="btn btn-primary">
            <Icon name="camp" size={17} /> {t('admRegisterCamp')}
          </Link>
        </div>
      </header>

      {error && <div className="alert-message alert-message-danger">{error}</div>}

      {loading ? (
        <div className="loading-spinner-container">
          <div className="spinner"></div>
          <p>Aggregating state-wide disaster metrics...</p>
        </div>
      ) : (
        <>
          {/* Live Weather Widget for Command Center */}
          <WeatherWidget district={user?.district || 'Ernakulam'} />

          {/* Metrics Grid */}
          <div className="grid-4 metrics-grid">
            <div className="glass-card metric-card border-blue">
              <span className="metric-icon"><Icon name="users" size={24} /></span>
              <div className="metric-data">
                <span className="metric-title">{t('admRegUsers')}</span>
                <span className="metric-num">{metrics?.totalUsers}</span>
              </div>
            </div>

            <div className="glass-card metric-card border-red">
              <span className="metric-icon"><Icon name="siren" size={24} /></span>
              <div className="metric-data">
                <span className="metric-title">{t('admSOSReqs')}</span>
                <span className="metric-num">{metrics?.totalSOS}</span>
                <span className="metric-subtext">{metrics?.pendingSOS} {t('admPendingSOS')}</span>
              </div>
            </div>

            <div className="glass-card metric-card border-green">
              <span className="metric-icon"><Icon name="shield" size={24} /></span>
              <div className="metric-data">
                <span className="metric-title">{t('admRescuedCit')}</span>
                <span className="metric-num">{metrics?.rescuedSOS}</span>
                <span className="metric-subtext">{t('admCompletedRescues')}</span>
              </div>
            </div>

            <div className="glass-card metric-card border-orange">
              <span className="metric-icon"><Icon name="radio" size={24} /></span>
              <div className="metric-data">
                <span className="metric-title">{t('admActiveAlerts')}</span>
                <span className="metric-num">{metrics?.activeAlerts}</span>
                <span className="metric-subtext">{t('admLiveWarnings')}</span>
              </div>
            </div>

            <div className="glass-card metric-card border-purple">
              <span className="metric-icon"><Icon name="camp" size={24} /></span>
              <div className="metric-data">
                <span className="metric-title">{t('admReliefCamps')}</span>
                <span className="metric-num">{metrics?.totalCamps}</span>
                <span className="metric-subtext">{t('admActiveShelters')}</span>
              </div>
            </div>

            <div className="glass-card metric-card border-emerald">
              <span className="metric-icon"><Icon name="users" size={24} /></span>
              <div className="metric-data">
                <span className="metric-title">{t('admVolunteers')}</span>
                <span className="metric-num">{metrics?.totalVolunteers}</span>
                <span className="metric-subtext">{t('admEmergForce')}</span>
              </div>
            </div>
          </div>

          {/* Risk Score Analysis Matrix (District Threats) */}
          <section className="glass-card risk-matrix-section">
            <h3>⚠️ {t('admThreatMatrix')}</h3>
            <p className="section-desc">{t('admThreatDesc')}</p>

            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>{t('admColDist')}</th>
                    <th>{t('admColRain')}</th>
                    <th>{t('admColSeverity')}</th>
                    <th>{t('admColWater')}</th>
                    <th>{t('admColActiveSOS')}</th>
                    <th>{t('admColScore')}</th>
                    <th>{t('admColStatus')}</th>
                  </tr>
                </thead>
                <tbody>
                  {districtRisks.map((d) => (
                    <tr key={d.district}>
                      <td><strong>{d.district}</strong></td>
                      <td>{d.rainfallLevel} mm</td>
                      <td>
                        <span className={`badge badge-${d.alertSeverity.toLowerCase()}`}>
                          {d.alertSeverity}
                        </span>
                      </td>
                      <td>{d.nearWaterBody ? '🌊 Yes (River/Coast)' : '⛰️ No (Highlands)'}</td>
                      <td>{d.sosCount} requests</td>
                      <td>
                        <div className="score-cell-container">
                          <strong>{d.riskScore} / 100</strong>
                          <div className="small-score-bar">
                            <div
                              className={`bar-fill bg-${d.riskLevel.toLowerCase()}`}
                              style={{ width: `${d.riskScore}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`badge badge-risk-${d.riskLevel.toLowerCase()}`}>
                          {d.riskLevel} Risk
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Recent SOS Requests Table */}
          <section className="glass-card recent-sos-section">
            <div className="section-title-bar">
              <h3>{t('admRecentSOS')}</h3>
              <Link to="/all-sos" className="btn btn-secondary btn-sm">{t('admManageAllSOS')}</Link>
            </div>

            {recentSOS.length === 0 ? (
              <div className="empty-section-info">
                <p>{t('admNoSOS')}</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>{t('admColType')}</th>
                      <th>{t('admColDist')}</th>
                      <th>{t('admColCitizen')}</th>
                      <th>{t('admColHeadcount')}</th>
                      <th>{t('admColTime')}</th>
                      <th>{t('admColResponders')}</th>
                      <th>{t('admColStatusLabel')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentSOS.map((sos) => {
                      const dateStr = new Date(sos.createdAt).toLocaleTimeString();
                      return (
                        <tr key={sos._id}>
                          <td><strong>🚨 {sos.emergencyType}</strong></td>
                          <td>{sos.district}</td>
                          <td>
                            <div>{sos.citizen?.name}</div>
                            <small className="text-muted">📞 {sos.contactNumber}</small>
                          </td>
                          <td>{sos.numberOfPeopleAffected} persons</td>
                          <td>{dateStr}</td>
                          <td>
                            {sos.assignedVolunteer || sos.assignedRescueTeam ? (
                              <div className="responder-summary-cell">
                                {sos.assignedRescueTeam && <span className="team-tag">{t('admRescueTeamTag')}</span>}
                                {sos.assignedVolunteer && <span className="volunteer-tag">{t('admVolunteerTag')}</span>}
                              </div>
                            ) : (
                              <span className="unassigned-cell">{t('admUnassigned')}</span>
                            )}
                          </td>
                          <td>
                            <span className={`status-badge status-${sos.status.toLowerCase().replace(' ', '-')}`}>
                              {sos.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;

