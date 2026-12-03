import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { sosAPI } from '../services/api';
import Icon from '../components/Icon';
import '../style/MyRequests.css';

const MyRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMyRequests = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await sosAPI.getMySOS();
      if (response.data.success) {
        setRequests(response.data.sosRequests);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch your SOS logs. Please refresh page.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyRequests();
  }, []);

  return (
    <div className="my-requests-page">
      <div className="page-header-row">
        <div>
          <h2>My SOS Rescue Logs</h2>
          <p>View the progress of your submitted distress signals and coordinate with responders.</p>
        </div>
        <Link to="/sos-request" className="btn btn-danger">
          <Icon name="siren" size={17} /> Trigger New SOS
        </Link>
      </div>

      {error && <div className="alert-message alert-message-danger">{error}</div>}

      {loading ? (
        <div className="loading-spinner-container">
          <div className="spinner"></div>
          <p>Loading emergency logs...</p>
        </div>
      ) : requests.length === 0 ? (
        <div className="glass-card empty-state-card">
          <span className="empty-icon">🛡️</span>
          <h3>No SOS Requests Recorded</h3>
          <p>
            You have not submitted any emergency distress signals. If you are in danger or need supplies, trigger a GPS-located SOS signal now.
          </p>
          <Link to="/sos-request" className="btn btn-primary">File SOS Request</Link>
        </div>
      ) : (
        <div className="requests-grid">
          {requests.map((req) => {
            const dateStr = new Date(req.createdAt).toLocaleString();
            
            return (
              <div key={req._id} className="glass-card request-item-detail">
                <div className="request-card-top">
                  <div className="request-type-badge">
                    <span className="icon">🚨</span>
                    <h4>{req.emergencyType}</h4>
                  </div>
                  <span className={`status-badge status-${req.status.toLowerCase().replace(' ', '-')}`}>
                    {req.status}
                  </span>
                </div>

                <div className="request-body-details">
                  <p className="request-desc">"{req.description}"</p>
                  
                  <div className="metadata-list">
                    <div>📍 <strong>District:</strong> {req.district}</div>
                    <div>👥 <strong>Headcount:</strong> {req.numberOfPeopleAffected} affected</div>
                    <div>📞 <strong>Registered Phone:</strong> {req.contactNumber}</div>
                    <div>🕒 <strong>Submitted:</strong> {dateStr}</div>
                    <div>🌐 <strong>GPS coordinates:</strong> {Number(req.latitude).toFixed(4)}, {Number(req.longitude).toFixed(4)}</div>
                  </div>

                  {/* Responders Details */}
                  {(req.assignedVolunteer || req.assignedRescueTeam) && (
                    <div className="responders-assignment-box">
                      <h5>Assigned Responders Details:</h5>
                      {req.assignedRescueTeam && (
                        <div className="responder-row">
                          <span className="tag">Rescue Team</span>
                          <strong>{req.assignedRescueTeam.name}</strong>
                          <span className="phone">📞 {req.assignedRescueTeam.phone}</span>
                        </div>
                      )}
                      {req.assignedVolunteer && (
                        <div className="responder-row">
                          <span className="tag green">Volunteer</span>
                          <strong>{req.assignedVolunteer.name}</strong>
                          <span className="phone">📞 {req.assignedVolunteer.phone}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Admin Notes */}
                  {req.adminNotes && (
                    <div className="admin-notes-callout">
                      <strong>Control Room Feedbacks:</strong>
                      <p>{req.adminNotes}</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyRequests;
