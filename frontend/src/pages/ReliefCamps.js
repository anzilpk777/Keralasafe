import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { campAPI } from '../services/api';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import '../style/ReliefCamps.css';

const ReliefCamps = () => {
  const { user } = useAuth();
  const [camps, setCamps] = useState([]);
  const [districtFilter, setDistrictFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const keralaDistricts = [
    'Kozhikode', 'Wayanad', 'Malappuram', 'Ernakulam', 'Idukki', 'Thrissur', 'Alappuzha', 'Thiruvananthapuram',
    'Kollam', 'Pathanamthitta', 'Kottayam', 'Palakkad', 'Kannur', 'Kasaragod'
  ];

  const fetchCamps = async () => {
    try {
      setLoading(true);
      setError('');
      const params = {};
      if (districtFilter) {
        params.district = districtFilter;
      }
      const response = await campAPI.getCamps(params);
      if (response.data.success) {
        setCamps(response.data.camps);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch relief camps list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCamps();
  }, [districtFilter]);

  // Set local district filter on mount for logged-in users
  useEffect(() => {
    if (user?.district) {
      setDistrictFilter(user.district);
    }
  }, [user]);

  return (
    <div className="camps-page">
      <div className="page-header-row">
        <div>
          <h2>Relief Camps & Shelters</h2>
          <p>Find secure shelters, water facilities, and medical hubs. Monitor live vacancies and capacity status.</p>
        </div>
        {user?.role === 'Admin' && (
          <Link to="/add-camp" className="btn btn-primary">
            <Icon name="camp" size={17} /> Add Relief Camp
          </Link>
        )}
      </div>

      {error && <div className="alert-message alert-message-danger">{error}</div>}

      {/* Filter panel */}
      <section className="glass-card filter-card-camps">
        <div className="district-filter-group">
          <label htmlFor="campsDistrict">Filter by District:</label>
          <select
            id="campsDistrict"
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

      {/* Camps Cards list */}
      {loading ? (
        <div className="loading-spinner-container">
          <div className="spinner"></div>
          <p>Loading relief shelters...</p>
        </div>
      ) : camps.length === 0 ? (
        <div className="glass-card empty-camps-card">
          <span className="camp-icon">🏕️</span>
          <h3>No Relief Camps Found</h3>
          <p>There are no shelters registered in the selected district.</p>
        </div>
      ) : (
        <div className="camps-grid">
          {camps.map((camp) => {
            const available = camp.capacity - camp.currentOccupancy;
            const safeCapacity = Math.max(Number(camp.capacity) || 1, 1);
            const occupancyPercentage = Math.round((camp.currentOccupancy / safeCapacity) * 100);
            
            return (
              <div key={camp._id} className="glass-card camp-detail-card">
                <div className="camp-card-header">
                  <div className="header-info">
                    <span className="camp-badge-district">📍 {camp.district}</span>
                    <h3>{camp.name}</h3>
                  </div>
                  <div className="vacancy-counter">
                    <span className="num">{available}</span>
                    <span className="lbl">vacancies</span>
                  </div>
                </div>

                <div className="camp-card-body">
                  <p className="address-text">🏠 {camp.address}</p>
                  
                  {/* Occupancy details */}
                  <div className="occupancy-section">
                    <div className="occupancy-labels">
                      <span>Occupancy: {camp.currentOccupancy} / {camp.capacity} residents</span>
                      <strong>{occupancyPercentage}% full</strong>
                    </div>
                    <div className="progress-bar-container">
                      <div
                        className={`progress-bar-fill ${occupancyPercentage > 85 ? 'full' : ''}`}
                        style={{ width: `${Math.min(occupancyPercentage, 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Facilities list */}
                  <div className="facilities-section">
                    <strong>Included Facilities:</strong>
                    <div className="facilities-tags-list">
                      {camp.facilities.length > 0 ? (
                        camp.facilities.map((fac, idx) => (
                          <span key={idx} className="facility-tag-item">
                            ✅ {fac}
                          </span>
                        ))
                      ) : (
                        <span className="facility-tag-item">Basic supplies available</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="camp-card-footer">
                  <span className="camp-phone-number">📞 Emergency Contact: <strong>{camp.contactNumber}</strong></span>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${camp.latitude},${camp.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="directions-link-camp"
                  >
                    Get Coordinates &rarr;
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ReliefCamps;
