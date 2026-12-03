import React, { useState, useEffect } from 'react';
import { sosAPI, volunteerAPI, userAPI } from '../services/api';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import '../style/AllSOSRequests.css';

const AllSOSRequests = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [requests, setRequests] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [rescueTeams, setRescueTeams] = useState([]);
  
  // Filters state
  const [filterDistrict, setFilterDistrict] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');

  // Row selection or edit state
  const [notesInputs, setNotesInputs] = useState({});

  const keralaDistricts = [
    'Kozhikode', 'Wayanad', 'Malappuram', 'Ernakulam', 'Idukki', 'Thrissur', 'Alappuzha', 'Thiruvananthapuram',
    'Kollam', 'Pathanamthitta', 'Kottayam', 'Palakkad', 'Kannur', 'Kasaragod'
  ];

  const emergencyTypes = [
    'Flood Rescue', 'Landslide Rescue', 'Medical Emergency', 'Food/Water Needed', 'Shelter Needed', 'Road Blocked', 'Missing Person'
  ];

  const statuses = ['Pending', 'Verified', 'Assigned', 'In Progress', 'Rescued', 'Closed'];

  const fetchSOSRequests = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const params = {};
      if (filterDistrict) params.district = filterDistrict;
      if (filterType) params.emergencyType = filterType;
      if (filterStatus) params.status = filterStatus;

      const response = await sosAPI.getAllSOS(params);
      if (response.data.success) {
        setRequests(response.data.sosRequests);
        // Pre-fill notes inputs
        const inputs = {};
        response.data.sosRequests.forEach(req => {
          inputs[req._id] = req.adminNotes || '';
        });
        setNotesInputs(inputs);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to load SOS requests list.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAssignmentData = async () => {
    try {
      // 1. Fetch available volunteers
      const volResponse = await volunteerAPI.getVolunteers({ availabilityStatus: 'Available' });
      if (volResponse.data.success) {
        setVolunteers(volResponse.data.volunteers);
      }

      // 2. Fetch rescue teams users
      const teamResponse = await userAPI.getUsers({ role: 'Rescue Team' });
      if (teamResponse.data.success) {
        setRescueTeams(teamResponse.data.users);
      }
    } catch (err) {
      console.error('Error fetching responders for assignment:', err);
    }
  };

  useEffect(() => {
    if (user?.role === 'Rescue Team' && user?.district) {
      setFilterDistrict(user.district);
    }
  }, [user]);

  useEffect(() => {
    fetchSOSRequests();
    fetchAssignmentData();
  }, [filterDistrict, filterType, filterStatus]);

  const handleStatusChange = async (id, newStatus) => {
    setActionSuccessMsg('');
    try {
      const response = await sosAPI.updateSOSStatus(id, {
        status: newStatus,
        adminNotes: notesInputs[id] || ''
      });
      if (response.data.success) {
        setActionSuccessMsg(`Status updated successfully to: ${newStatus}`);
        fetchSOSRequests();
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Error updating status.');
    }
  };

  const handleAssignmentChange = async (id, type, responderId) => {
    setActionSuccessMsg('');
    try {
      const payload = {};
      if (type === 'volunteer') {
        payload.assignedVolunteer = responderId || '';
      } else if (type === 'rescueTeam') {
        payload.assignedRescueTeam = responderId || '';
      }
      payload.adminNotes = notesInputs[id] || '';

      const response = await sosAPI.assignSOS(id, payload);
      if (response.data.success) {
        setActionSuccessMsg('Dispatch responder assigned. Alerts transmitted.');
        fetchSOSRequests();
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Error updating assignment.');
    }
  };

  const handleSaveNotes = async (id) => {
    setActionSuccessMsg('');
    try {
      const response = await sosAPI.updateSOSStatus(id, {
        adminNotes: notesInputs[id]
      });
      if (response.data.success) {
        setActionSuccessMsg('Control notes updated successfully.');
        fetchSOSRequests();
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Error saving notes.');
    }
  };

  const handleNotesInputChange = (id, val) => {
    setNotesInputs(prev => ({
      ...prev,
      [id]: val
    }));
  };

  return (
    <div className="all-sos-page">
      <div className="page-header-row">
        <div>
          <h2>{t('allSOSTitle')}</h2>
          <p>{t('allSOSSubtitle')}</p>
        </div>
        <Link to="/map-view" className="btn btn-primary">
          <Icon name="map" size={17} /> {t('allSOSLiveMap')}
        </Link>
      </div>

      {actionSuccessMsg && <div className="alert-message alert-message-success">{actionSuccessMsg}</div>}
      {errorMsg && <div className="alert-message alert-message-danger">{errorMsg}</div>}

      {/* Filters Section */}
      <section className="glass-card filters-card">
        <h3>🔍 {t('allSOSFilters')}</h3>
        <div className="grid-3">
          <div className="form-group">
            <label htmlFor="filterDistrict">District</label>
            <select
              id="filterDistrict"
              className="form-control"
              value={filterDistrict}
              onChange={e => setFilterDistrict(e.target.value)}
            >
              <option value="">-- All Districts --</option>
              {keralaDistricts.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="filterType">Emergency Type</label>
            <select
              id="filterType"
              className="form-control"
              value={filterType}
              onChange={e => setFilterType(e.target.value)}
            >
              <option value="">-- All Types --</option>
              {emergencyTypes.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="filterStatus">Status</label>
            <select
              id="filterStatus"
              className="form-control"
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
            >
              <option value="">-- All Statuses --</option>
              {statuses.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* SOS List Container */}
      {loading ? (
        <div className="loading-spinner-container">
          <div className="spinner"></div>
          <p>Parsing live emergency calls...</p>
        </div>
      ) : requests.length === 0 ? (
        <div className="glass-card empty-state-card">
          <h3>{t('allSOSEmpty')}</h3>
          <p>{t('allSOSEmptyDesc')}</p>
        </div>
      ) : (
        <div className="sos-requests-dashboard-list">
          {requests.map(req => {
            const dateStr = new Date(req.createdAt).toLocaleString();
            
            // Dispatch suggestions are limited to responders allocated to the SOS district.
            const districtVolunteers = volunteers.filter(v => v.user && v.district === req.district);
            const districtRescueTeams = rescueTeams.filter(team => team.district === req.district);

            return (
              <div key={req._id} className="glass-card sos-expanded-card">
                {/* Header */}
                <div className="sos-card-header">
                  <div className="type-badge-container">
                    <span className="icon">🚨</span>
                    <h4>{req.emergencyType}</h4>
                    <span className="bullet">&bull;</span>
                    <span className="district-tag">📍 {req.district}</span>
                  </div>
                  
                  <div className="status-dropdown-container">
                    <label>Status: </label>
                    <select
                      className="form-control status-select"
                      value={req.status}
                      onChange={e => handleStatusChange(req._id, e.target.value)}
                    >
                      {statuses.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Grid details */}
                <div className="sos-card-body grid-2">
                  {/* Left Column: Details */}
                  <div className="details-col flex-column gap-1-5">
                    <p className="desc-text">"{req.description}"</p>
                    
                    <div className="sos-details-grid">
                      <div>👥 <strong>Stuck Headcount:</strong> {req.numberOfPeopleAffected} affected</div>
                      <div>🕒 <strong>Time Filed:</strong> {dateStr}</div>
                      <div>👤 <strong>Citizen Name:</strong> {req.citizen?.name || 'Anonymous'}</div>
                      <div>📞 <strong>Contact Number:</strong> {req.contactNumber}</div>
                      <div className="gps-row">
                        🌐 <strong>Coordinates:</strong> {Number(req.latitude).toFixed(5)}, {Number(req.longitude).toFixed(5)}
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${req.latitude},${req.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="gmaps-link"
                        >
                          Google Maps &rarr;
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Responder Assignments & Notes */}
                  <div className="assignment-col flex-column gap-1-5">
                    {/* Assignment controls */}
                    <div className="assignment-form">
                      <div className="form-group select-wrapper">
                        <label>🚒 {t('allSOSDispatchTeam')}</label>
                        <select
                          className="form-control"
                          value={req.assignedRescueTeam?._id || ''}
                          onChange={e => handleAssignmentChange(req._id, 'rescueTeam', e.target.value)}
                        >
                          <option value="">-- Unassigned --</option>
                          {req.assignedRescueTeam && !districtRescueTeams.some(t => t._id === req.assignedRescueTeam._id) && (
                            <option value={req.assignedRescueTeam._id}>
                              {req.assignedRescueTeam.name}
                            </option>
                          )}
                          {districtRescueTeams.map(t => (
                            <option key={t._id} value={t._id}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                        {districtRescueTeams.length === 0 && !req.assignedRescueTeam && (
                          <small className="assignment-empty-note">{t('allSOSNoTeams')}{req.district}.</small>
                        )}
                      </div>

                      <div className="form-group select-wrapper">
                        <label>🙋 {t('allSOSAllocateVol')}</label>
                        <select
                          className="form-control"
                          value={req.assignedVolunteer?._id || ''}
                          onChange={e => handleAssignmentChange(req._id, 'volunteer', e.target.value)}
                        >
                          <option value="">-- Unassigned --</option>
                          {req.assignedVolunteer && !districtVolunteers.some(v => v.user?._id === req.assignedVolunteer._id) && (
                            <option value={req.assignedVolunteer._id}>
                              {req.assignedVolunteer.name} (Assigned)
                            </option>
                          )}
                          {districtVolunteers.length > 0 ? (
                            <optgroup label={`Volunteers in ${req.district}`}>
                              {districtVolunteers.map(v => (
                                <option key={v.user._id} value={v.user._id}>
                                  {v.user.name} (Skills: {v.skills.join('/')})
                                </option>
                              ))}
                            </optgroup>
                          ) : null}
                        </select>
                        {districtVolunteers.length === 0 && !req.assignedVolunteer && (
                          <small className="assignment-empty-note">{t('allSOSNoVols')}{req.district}.</small>
                        )}
                      </div>
                    </div>

                    {/* Admin notes input */}
                    <div className="notes-action-wrapper">
                      <label htmlFor={`notes-${req._id}`}>{t('allSOSControlNotes')}</label>
                      <div className="notes-input-group">
                        <input
                          type="text"
                          id={`notes-${req._id}`}
                          className="form-control"
                          placeholder={t('allSOSPlaceholderNotes')}
                          value={notesInputs[req._id] || ''}
                          onChange={e => handleNotesInputChange(req._id, e.target.value)}
                        />
                        <button
                          onClick={() => handleSaveNotes(req._id)}
                          className="btn btn-secondary"
                        >
                          {t('allSOSSaveNotes')}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AllSOSRequests;

