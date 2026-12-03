import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { volunteerAPI, sosAPI } from '../services/api';
import '../style/Volunteers.css';

const Volunteers = () => {
  const { user } = useAuth();
  
  // Volunteer own profile state
  const [skills, setSkills] = useState([]);
  const [availabilityStatus, setAvailabilityStatus] = useState('Available');
  const [volunteerDistrict, setVolunteerDistrict] = useState(user?.district || 'Wayanad');
  const [ownProfileId, setOwnProfileId] = useState('');
  const [assignedRequests, setAssignedRequests] = useState([]);
  
  // Admin list state
  const [volunteersList, setVolunteersList] = useState([]);
  const [filterDistrict, setFilterDistrict] = useState('');
  const [filterSkill, setFilterSkill] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const standardSkills = [
    'First Aid', 'Swimming', 'Driving', 'Food Distribution', 'Medical Support', 'Local Guide'
  ];

  const keralaDistricts = [
    'Kozhikode', 'Wayanad', 'Malappuram', 'Ernakulam', 'Idukki', 'Thrissur', 'Alappuzha', 'Thiruvananthapuram',
    'Kollam', 'Pathanamthitta', 'Kottayam', 'Palakkad', 'Kannur', 'Kasaragod'
  ];

  // Fetch volunteer details for own status updating
  const fetchOwnProfile = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const response = await volunteerAPI.getVolunteerById(user.id);
      if (response.data.success && response.data.profile) {
        const p = response.data.profile;
        setOwnProfileId(p._id);
        setSkills(p.skills || []);
        setAvailabilityStatus(p.availabilityStatus || 'Available');
        setVolunteerDistrict(p.district || user.district);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to load volunteer profile.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAssignedRequests = async () => {
    try {
      const response = await sosAPI.getMySOS();
      if (response.data.success) {
        setAssignedRequests(response.data.sosRequests);
      }
    } catch (err) {
      console.error('Error fetching assigned requests:', err);
    }
  };

  // Fetch all volunteers for Admin panel viewing
  const fetchVolunteersList = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const params = {};
      if (filterDistrict) params.district = filterDistrict;
      if (filterSkill) params.skill = filterSkill;

      const response = await volunteerAPI.getVolunteers(params);
      if (response.data.success) {
        setVolunteersList(response.data.volunteers);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to retrieve volunteer register.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'Volunteer') {
      fetchOwnProfile();
      fetchAssignedRequests();
    } else if (user?.role === 'Admin' || user?.role === 'Rescue Team') {
      fetchVolunteersList();
    }
  }, [user, filterDistrict, filterSkill]);

  const handleSkillToggle = (skill) => {
    if (skills.includes(skill)) {
      setSkills(skills.filter((s) => s !== skill));
    } else {
      setSkills([...skills, skill]);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const response = await volunteerAPI.updateVolunteerProfile(ownProfileId || user.id, {
        skills,
        availabilityStatus,
        district: volunteerDistrict,
      });

      if (response.data.success) {
        setSuccessMsg('Your Volunteer profile updated successfully.');
        // Refresh
        fetchOwnProfile();
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to update volunteer profile attributes.');
    }
  };

  // Layout 1: VOLUNTEER EDIT PANEL
  if (user?.role === 'Volunteer') {
    const activeAssignments = assignedRequests.filter(req => ['Assigned', 'In Progress'].includes(req.status));
    const hasActiveAssignment = activeAssignments.length > 0;

    return (
      <div className="volunteer-setting-page">
        {hasActiveAssignment && (
          <div className="glass-card urgent-assignment-banner animate-pulse-danger">
            <h3>⚠️ ACTIVE EMERGENCY DISPATCH ASSIGNED</h3>
            <p>
              You have been dispatched to an active rescue mission in <strong>{activeAssignments[0].district}</strong>! Scroll down to review coordinate location details.
            </p>
          </div>
        )}

        <div className="glass-card volunteer-form-container">
          <div className="form-header">
            <h2>🙋 Volunteer Profile Status</h2>
            <p>Keep your availability and local skills updated to help emergency coordination control rooms.</p>
          </div>

          {successMsg && <div className="alert-message alert-message-success">{successMsg}</div>}
          {errorMsg && <div className="alert-message alert-message-danger">{errorMsg}</div>}

          {loading ? (
            <div className="loading-spinner-container">
              <div className="spinner"></div>
              <p>Loading profile details...</p>
            </div>
          ) : (
            <form onSubmit={handleUpdateProfile}>
              <div className="grid-2">
                <div className="form-group">
                  <label htmlFor="availStatus">Availability Status</label>
                  <select
                    id="availStatus"
                    className="form-control"
                    value={availabilityStatus}
                    onChange={(e) => setAvailabilityStatus(e.target.value)}
                  >
                    <option value="Available">Available (Ready to deploy)</option>
                    <option value="Busy">Busy (Assigned/deploying)</option>
                    <option value="Unavailable">Unavailable</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="volDistrict">Active District</label>
                  <select
                    id="volDistrict"
                    className="form-control"
                    value={volunteerDistrict}
                    onChange={(e) => setVolunteerDistrict(e.target.value)}
                  >
                    {keralaDistricts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Emergency Support Skills</label>
                <div className="skills-checkbox-list">
                  {standardSkills.map((skill) => (
                    <label key={skill} className="checkbox-skill-item">
                      <input
                        type="checkbox"
                        checked={skills.includes(skill)}
                        onChange={() => handleSkillToggle(skill)}
                      />
                      <span>{skill}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-update-vol">
                💾 Save Volunteer Status
              </button>
            </form>
          )}
        </div>

        {/* Volunteer Active Rescue Assignments Section */}
        <div className="glass-card volunteer-assignments-container margin-t-2">
          <div className="form-header">
            <h2>🚨 My Active Rescue Assignments</h2>
            <p>You have been dispatched to the following coordinate zones. Coordinate with local citizens and rescue teams.</p>
          </div>

          {assignedRequests.length === 0 ? (
            <div className="empty-section-info">
              <p>✅ No active emergency dispatches currently assigned to you. Keep your status 'Available' to receive alerts.</p>
            </div>
          ) : (
            <div className="assignments-list">
              {assignedRequests.map(req => {
                const dateStr = new Date(req.createdAt).toLocaleString();
                return (
                  <div key={req._id} className="assignment-item margin-v-1">
                    <div className="assignment-item-header">
                      <span className="badge badge-danger">🚨 {req.emergencyType}</span>
                      <span className={`status-badge status-${req.status.toLowerCase().replace(' ', '-')}`}>{req.status}</span>
                    </div>
                    <div className="assignment-item-body">
                      <p className="desc-text">"{req.description}"</p>
                      <div className="sos-details-grid margin-t-1">
                        <div>📍 <strong>District:</strong> {req.district}</div>
                        <div>👥 <strong>Stuck Headcount:</strong> {req.numberOfPeopleAffected} affected</div>
                        <div>👤 <strong>Citizen Name:</strong> {req.citizen?.name || 'Anonymous'}</div>
                        <div>📞 <strong>Contact Number:</strong> {req.contactNumber}</div>
                        <div>🕒 <strong>Time Filed:</strong> {dateStr}</div>
                        <div>🌐 <strong>GPS Coordinates:</strong> {Number(req.latitude).toFixed(5)}, {Number(req.longitude).toFixed(5)}</div>
                      </div>
                      
                      {req.adminNotes && (
                        <div className="admin-notes-callout margin-t-1">
                          <strong>Control Room Feedbacks:</strong>
                          <p>{req.adminNotes}</p>
                        </div>
                      )}

                      <div className="assignment-actions margin-t-1">
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${req.latitude},${req.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary btn-sm"
                        >
                          Google Maps Navigation &rarr;
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Layout 2: ADMIN VIEW LIST
  return (
    <div className="volunteers-list-page">
      <div className="page-header-row">
        <div>
          <h2>Emergency Volunteer Network</h2>
          <p>Search registered volunteers, verify special skills, and monitor live availability status.</p>
        </div>
      </div>

      {errorMsg && <div className="alert-message alert-message-danger">{errorMsg}</div>}

      {/* Admin Filters */}
      <section className="glass-card filter-card-volunteers">
        <h3>🔍 Filter Volunteers</h3>
        <div className="grid-2">
          <div className="form-group">
            <label htmlFor="filterDistrict">District</label>
            <select
              id="filterDistrict"
              className="form-control"
              value={filterDistrict}
              onChange={(e) => setFilterDistrict(e.target.value)}
            >
              <option value="">-- All Districts --</option>
              {keralaDistricts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="filterSkill">Specialized Skill</label>
            <select
              id="filterSkill"
              className="form-control"
              value={filterSkill}
              onChange={(e) => setFilterSkill(e.target.value)}
            >
              <option value="">-- All Skills --</option>
              {standardSkills.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Volunteers Table list */}
      {loading ? (
        <div className="loading-spinner-container">
          <div className="spinner"></div>
          <p>Parsing volunteer list...</p>
        </div>
      ) : volunteersList.length === 0 ? (
        <div className="glass-card empty-volunteers-card">
          <h3>No Volunteers Found</h3>
          <p>No registered volunteers match the selected filters.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Volunteer Name</th>
                <th>District</th>
                <th>Specialized Skills</th>
                <th>Contact Number</th>
                <th>Email</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {volunteersList.map((vol) => (
                <tr key={vol._id}>
                  <td><strong>👤 {vol.user?.name}</strong></td>
                  <td>{vol.district}</td>
                  <td>
                    <div className="skills-tags-td">
                      {vol.skills.map((s, i) => (
                        <span key={i} className="skill-bubble">
                          {s}
                        </span>
                      ))}
                      {vol.skills.length === 0 && <span className="no-skills-tag">General Help</span>}
                    </div>
                  </td>
                  <td>📞 {vol.user?.phone}</td>
                  <td>{vol.user?.email}</td>
                  <td>
                    <span className={`status-badge status-${vol.availabilityStatus.toLowerCase()}`}>
                      {vol.availabilityStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Volunteers;
