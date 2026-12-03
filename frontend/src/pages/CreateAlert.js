import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { alertAPI } from '../services/api';
import Icon from '../components/Icon';
import '../style/CreateAlert.css';

const CreateAlert = () => {
  const navigate = useNavigate();

  const [alertType, setAlertType] = useState('Flood');
  const [district, setDistrict] = useState('Wayanad');
  const [severity, setSeverity] = useState('Medium');
  const [message, setMessage] = useState('');
  const [durationHours, setDurationHours] = useState(24);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const keralaDistricts = [
    'Kozhikode', 'Wayanad', 'Malappuram', 'Ernakulam', 'Idukki', 'Thrissur', 'Alappuzha', 'Thiruvananthapuram',
    'Kollam', 'Pathanamthitta', 'Kottayam', 'Palakkad', 'Kannur', 'Kasaragod'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!message) {
      setErrorMsg('Please enter a alert warning message.');
      return;
    }

    setLoading(true);
    try {
      const expiresAt = new Date(Date.now() + Number(durationHours) * 60 * 60 * 1000);
      
      const response = await alertAPI.createAlert({
        alertType,
        district,
        severity,
        message,
        expiresAt,
      });

      if (response.data.success) {
        setSuccessMsg(`Disaster Warning broadcast successfully. ${severity === 'Critical' ? 'Resident notifications triggered.' : ''}`);
        setTimeout(() => {
          navigate('/alerts');
        }, 1800);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Error publishing warning alert.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-alert-page">
      <div className="glass-card form-container-alert">
        <div className="form-header">
          <h2><Icon name="radio" size={25} /> Broadcast Disaster Alert</h2>
          <p>Broadcast environmental warnings, dam releases, landslides warnings, or coastal advisories.</p>
        </div>

        {successMsg && <div className="alert-message alert-message-success">{successMsg}</div>}
        {errorMsg && <div className="alert-message alert-message-danger">{errorMsg}</div>}

        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="alertType">Disaster / Alert Type</label>
              <select
                id="alertType"
                className="form-control"
                value={alertType}
                onChange={(e) => setAlertType(e.target.value)}
              >
                <option value="Flood">Flood</option>
                <option value="Landslide">Landslide</option>
                <option value="Heavy Rain">Heavy Rain</option>
                <option value="Coastal Warning">Coastal Warning</option>
                <option value="Dam Alert">Dam Alert</option>
                <option value="Road Block">Road Block</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="district">Target District</label>
              <select
                id="district"
                className="form-control"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
              >
                {keralaDistricts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="severity">Severity Level</label>
              <select
                id="severity"
                className="form-control"
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
              >
                <option value="Low">Low (Caution advice)</option>
                <option value="Medium">Medium (Vigilance)</option>
                <option value="High">High (Relocation advised)</option>
                <option value="Critical">Critical (Immediate Evacuation! Triggers SMS)</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="durationHours">Expiry Duration (Hours)</label>
              <input
                type="number"
                id="durationHours"
                className="form-control"
                min="1"
                value={durationHours}
                onChange={(e) => setDurationHours(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="message">Warning Announcement Message</label>
            <textarea
              id="message"
              className="form-control"
              rows="5"
              placeholder="E.g., Coastal warning issued due to high wave tide. Fishermen advised to avoid harbor launch for next 24 hours."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            ></textarea>
          </div>

          <button
            type="submit"
            className="btn btn-warning btn-auth-submit btn-broadcast"
            disabled={loading}
          >
            {loading ? 'Disseminating Alert Warning...' : <><Icon name="radio" size={18} /> Broadcast Warning</>}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateAlert;
