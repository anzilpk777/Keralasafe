import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { alertAPI } from '../services/api';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import '../style/Alerts.css';

const Alerts = () => {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [districtFilter, setDistrictFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const keralaDistricts = [
    'Kozhikode', 'Wayanad', 'Malappuram', 'Ernakulam', 'Idukki', 'Thrissur', 'Alappuzha', 'Thiruvananthapuram',
    'Kollam', 'Pathanamthitta', 'Kottayam', 'Palakkad', 'Kannur', 'Kasaragod'
  ];

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      setError('');
      const params = {};
      if (districtFilter) {
        params.district = districtFilter;
      }
      const response = await alertAPI.getAlerts(params);
      if (response.data.success) {
        setAlerts(response.data.alerts);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch disaster alerts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [districtFilter]);

  // Set local district filter on mount for logged-in users
  useEffect(() => {
    if (user?.district) {
      setDistrictFilter(user.district);
    }
  }, [user]);

  return (
    <div className="alerts-page">
      <div className="page-header-row">
        <div>
          <h2>Disaster Alerts & Warnings</h2>
          <p>Browse current active and past warning announcements issued by the State Disaster Management authorities.</p>
        </div>
        {user?.role === 'Admin' && (
          <Link to="/create-alert" className="btn btn-warning">
            <Icon name="radio" size={17} /> Create New Alert
          </Link>
        )}
      </div>

      {error && <div className="alert-message alert-message-danger">{error}</div>}

      {/* Filter bar */}
      <section className="glass-card filter-card-alerts">
        <div className="district-filter-group">
          <label htmlFor="alertsDistrict">Filter by District:</label>
          <select
            id="alertsDistrict"
            className="form-control district-select-filter"
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
          >
            <option value="">-- All Districts --</option>
            {keralaDistricts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Alerts Grid */}
      {loading ? (
        <div className="loading-spinner-container">
          <div className="spinner"></div>
          <p>Checking active warnings...</p>
        </div>
      ) : alerts.length === 0 ? (
        <div className="glass-card empty-alerts-card">
          <span className="smile-icon">✅</span>
          <h3>No Active Alerts Found</h3>
          <p>There are no environmental warnings matching your search filter. All clear.</p>
        </div>
      ) : (
        <div className="alerts-masonry">
          {alerts.map((alert) => {
            const isExpired = alert.status === 'Expired' || new Date(alert.expiresAt) < new Date();
            const dateStr = new Date(alert.createdAt).toLocaleString();
            
            return (
              <div
                key={alert._id}
                className={`glass-card alert-item-box severity-${alert.severity.toLowerCase()} ${
                  isExpired ? 'expired-opacity' : ''
                }`}
              >
                <div className="alert-box-top">
                  <span className={`badge badge-${alert.severity.toLowerCase()}`}>{alert.severity}</span>
                  <span className="alert-district-pin">📍 {alert.district}</span>
                </div>

                <div className="alert-box-body">
                  <h4>
                    {alert.alertType} Warning{' '}
                    {isExpired && <span className="expired-text-tag">(Expired)</span>}
                  </h4>
                  <p className="message-content">"{alert.message}"</p>
                </div>

                <div className="alert-box-footer">
                  <span>Issued: {dateStr}</span>
                  <span>Expires: {new Date(alert.expiresAt).toLocaleDateString()}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Alerts;
