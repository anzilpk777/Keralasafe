import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { sosAPI, campAPI } from '../services/api';
import MapComponent from '../components/MapComponent';
import Icon from '../components/Icon';
import '../style/SOSRequestPage.css';

const SOSRequestPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [emergencyType, setEmergencyType] = useState('Flood Rescue');
  const [description, setDescription] = useState('');
  const [contactNumber, setContactNumber] = useState(user?.phone || '');
  const [district, setDistrict] = useState(user?.district || 'Wayanad');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [numberOfPeopleAffected, setNumberOfPeopleAffected] = useState(1);
  const [imageUrl, setImageUrl] = useState('');

  const [camps, setCamps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // District default centers to position the map
  const districtCenters = {
    Wayanad: [11.6050, 76.0830],
    Kozhikode: [11.2588, 75.7804],
    Ernakulam: [9.9816, 76.2999],
    Idukki: [9.9189, 77.0627],
    Alappuzha: [9.4981, 76.3388],
    Thrissur: [10.5276, 76.2144],
    Malappuram: [11.0722, 76.0740],
    Thiruvananthapuram: [8.5241, 76.9366],
    Kollam: [8.8932, 76.6141],
    Pathanamthitta: [9.2648, 76.7870],
    Kottayam: [9.5916, 76.5220],
    Palakkad: [10.7867, 76.6548],
    Kannur: [11.8745, 75.3704],
    Kasaragod: [12.5102, 74.9852]
  };

  const [mapCenter, setMapCenter] = useState(districtCenters[user?.district || 'Wayanad']);

  // Fetch relief camps coordinates to plot on the selector map as references
  useEffect(() => {
    const fetchCampsRef = async () => {
      try {
        const response = await campAPI.getCamps();
        if (response.data.success) {
          setCamps(response.data.camps);
        }
      } catch (err) {
        console.error('Error fetching camps reference:', err);
      }
    };
    fetchCampsRef();
  }, []);

  // Update map position when user switches the district selection dropdown
  const handleDistrictChange = (e) => {
    const selectedDist = e.target.value;
    setDistrict(selectedDist);
    if (districtCenters[selectedDist]) {
      setMapCenter(districtCenters[selectedDist]);
      // Pre-fill coordinate fields to district center if empty
      setLatitude(districtCenters[selectedDist][0]);
      setLongitude(districtCenters[selectedDist][1]);
    }
  };

  const handleMapLocationSelect = (coords) => {
    setLatitude(coords.lat);
    setLongitude(coords.lng);
  };

  // Pre-populate coordinates with current district default coordinates on mount
  useEffect(() => {
    if (user?.district && districtCenters[user.district]) {
      setLatitude(districtCenters[user.district][0]);
      setLongitude(districtCenters[user.district][1]);
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!emergencyType || !description || !contactNumber || !district || !latitude || !longitude) {
      setErrorMsg('Please complete all required fields. Select coordinates on the map.');
      return;
    }

    setLoading(true);
    try {
      const response = await sosAPI.createSOS({
        emergencyType,
        description,
        contactNumber,
        district,
        latitude: Number(latitude),
        longitude: Number(longitude),
        numberOfPeopleAffected: Number(numberOfPeopleAffected),
        imageUrl,
      });

      if (response.data.success) {
        setSuccessMsg('🚨 EMERGENCY SOS BROADCASTED SUCCESSFULLY. Rescue teams are notified.');
        // Redirect to citizen logs after 2 seconds
        setTimeout(() => {
          navigate('/my-requests');
        }, 2000);
      } else {
        setErrorMsg('Failed to submit SOS. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Error transmitting SOS. Check internet connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sos-request-page">
      <div className="sos-title-section">
        <h2 className="text-gradient-danger"><Icon name="siren" size={28} /> File Emergency SOS Request</h2>
        <p>
          Broadcast your exact coordinates, contact details, and rescue needs. This data goes immediately to control rooms and nearby active volunteers.
        </p>
      </div>

      {successMsg && <div className="alert-message alert-message-success">{successMsg}</div>}
      {errorMsg && <div className="alert-message alert-message-danger">{errorMsg}</div>}

      <div className="sos-form-grid">
        {/* Form Column */}
        <div className="glass-card sos-form-card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="emergencyType">Emergency Type *</label>
              <select
                id="emergencyType"
                className="form-control"
                value={emergencyType}
                onChange={(e) => setEmergencyType(e.target.value)}
              >
                <option value="Flood Rescue">Flood Rescue (Stranded in Water)</option>
                <option value="Landslide Rescue">Landslide Rescue (Soil/Mud Collapse)</option>
                <option value="Medical Emergency">Medical Emergency (First Aid Needed)</option>
                <option value="Food/Water Needed">Food/Water Needed (Isolated Community)</option>
                <option value="Shelter Needed">Shelter Needed (House Damaged)</option>
                <option value="Road Blocked">Road Blocked (Cannot Evacuate)</option>
                <option value="Missing Person">Missing Person (Search Coordinate)</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="description">Situation Description *</label>
              <textarea
                id="description"
                className="form-control"
                rows="4"
                placeholder="Detail what is happening. E.g., 'Water level at first floor. 4 adults, 2 kids stuck. Power lines are broken.'"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              ></textarea>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label htmlFor="contactNumber">Contact Phone Number *</label>
                <input
                  type="tel"
                  id="contactNumber"
                  className="form-control"
                  placeholder="E.g., 9445100100"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="numberOfPeopleAffected">People Affected *</label>
                <input
                  type="number"
                  id="numberOfPeopleAffected"
                  className="form-control"
                  min="1"
                  value={numberOfPeopleAffected}
                  onChange={(e) => setNumberOfPeopleAffected(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="district">District of Incident *</label>
              <select
                id="district"
                className="form-control"
                value={district}
                onChange={handleDistrictChange}
              >
                {Object.keys(districtCenters).map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label htmlFor="latitude">Latitude Coordinate *</label>
                <input
                  type="number"
                  id="latitude"
                  className="form-control"
                  step="0.000001"
                  placeholder="E.g., 11.605"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="longitude">Longitude Coordinate *</label>
                <input
                  type="number"
                  id="longitude"
                  className="form-control"
                  step="0.000001"
                  placeholder="E.g., 76.083"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="imageUrl">Photo URL (Optional)</label>
              <input
                type="url"
                id="imageUrl"
                className="form-control"
                placeholder="E.g., http://image-service.com/flood-pic.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-danger btn-auth-submit btn-sos-submit"
              disabled={loading}
            >
              {loading ? 'Transmitting Distress Signal...' : <><Icon name="siren" size={18} /> Broadcast SOS Signal</>}
            </button>
          </form>
        </div>

        {/* Map Selection Column */}
        <div className="glass-card map-selection-card">
          <div className="map-card-header">
            <h3><Icon name="pin" size={18} /> Click Map to Lock GPS Location</h3>
            <p>
              Your emergency markers will pop up here. You can also view nearby relief camps (camps plotted in blue) to check if one is within walking distance.
            </p>
          </div>
          <div className="selector-map-container">
            <MapComponent
              camps={camps}
              center={mapCenter}
              zoom={11}
              interactive={true}
              onLocationSelect={handleMapLocationSelect}
              selectedLocation={
                latitude && longitude ? { lat: Number(latitude), lng: Number(longitude) } : null
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SOSRequestPage;
