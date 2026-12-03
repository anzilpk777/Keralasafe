import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { campAPI } from '../services/api';
import Icon from '../components/Icon';
import '../style/AddReliefCamp.css';

const AddReliefCamp = () => {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [district, setDistrict] = useState('Wayanad');
  const [address, setAddress] = useState('');
  const [capacity, setCapacity] = useState('');
  const [currentOccupancy, setCurrentOccupancy] = useState(0);
  const [contactNumber, setContactNumber] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [facilities, setFacilities] = useState([]);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const keralaDistricts = [
    'Kozhikode', 'Wayanad', 'Malappuram', 'Ernakulam', 'Idukki', 'Thrissur', 'Alappuzha', 'Thiruvananthapuram',
    'Kollam', 'Pathanamthitta', 'Kottayam', 'Palakkad', 'Kannur', 'Kasaragod'
  ];

  const standardFacilities = ['Food', 'Water', 'First Aid', 'Medical Support', 'Power Backup', 'Sanitation', 'Blankets'];

  // Handle facilities list checkbox shifts
  const handleFacilityCheckbox = (facility) => {
    if (facilities.includes(facility)) {
      setFacilities(facilities.filter((f) => f !== facility));
    } else {
      setFacilities([...facilities, facility]);
    }
  };

  const districtCoords = {
    Wayanad: { lat: 11.6050, lng: 76.0830 },
    Kozhikode: { lat: 11.2588, lng: 75.7804 },
    Ernakulam: { lat: 9.9816, lng: 76.2999 },
    Idukki: { lat: 9.9189, lng: 77.0627 },
    Alappuzha: { lat: 9.4981, lng: 76.3388 },
    Thrissur: { lat: 10.5276, lng: 76.2144 },
    Malappuram: { lat: 11.0722, lng: 76.0740 },
    Thiruvananthapuram: { lat: 8.5241, lng: 76.9366 },
    Kollam: { lat: 8.8932, lng: 76.6141 },
    Pathanamthitta: { lat: 9.2648, lng: 76.7870 },
    Kottayam: { lat: 9.5916, lng: 76.5220 },
    Palakkad: { lat: 10.7867, lng: 76.6548 },
    Kannur: { lat: 11.8745, lng: 75.3704 },
    Kasaragod: { lat: 12.5102, lng: 74.9852 }
  };

  const handleDistrictChange = (e) => {
    const selectedDist = e.target.value;
    setDistrict(selectedDist);
    if (districtCoords[selectedDist]) {
      setLatitude(districtCoords[selectedDist].lat);
      setLongitude(districtCoords[selectedDist].lng);
    }
  };

  // Pre-fill coordinates on mount
  React.useEffect(() => {
    setLatitude(districtCoords.Wayanad.lat);
    setLongitude(districtCoords.Wayanad.lng);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!name || !district || !address || !capacity || !contactNumber || !latitude || !longitude) {
      setErrorMsg('Please fill in all mandatory camps fields.');
      return;
    }

    setLoading(true);
    try {
      const response = await campAPI.createCamp({
        name,
        district,
        address,
        capacity: Number(capacity),
        currentOccupancy: Number(currentOccupancy),
        contactNumber,
        facilities,
        latitude: Number(latitude),
        longitude: Number(longitude),
      });

      if (response.data.success) {
        setSuccessMsg('Camp registered successfully in database.');
        setTimeout(() => {
          navigate('/camps');
        }, 1800);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Error creating camp.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-camp-page">
      <div className="glass-card form-container-camp">
        <div className="form-header">
          <h2><Icon name="camp" size={25} /> Add Relief Shelter Camp</h2>
          <p>Register a physical safety camp space, facilities parameters, and GPS coordinate tracking.</p>
        </div>

        {successMsg && <div className="alert-message alert-message-success">{successMsg}</div>}
        {errorMsg && <div className="alert-message alert-message-danger">{errorMsg}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="campName">Relief Camp / Shelter Name *</label>
            <input
              type="text"
              id="campName"
              className="form-control"
              placeholder="E.g., St. Thomas Parish School Camp"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="campAddress">Physical Address *</label>
            <input
              type="text"
              id="campAddress"
              className="form-control"
              placeholder="E.g., Near KSRTC Stand, Munnar"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="campDistrict">District *</label>
              <select
                id="campDistrict"
                className="form-control"
                value={district}
                onChange={handleDistrictChange}
              >
                {keralaDistricts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="campPhone">Contact Hot Line *</label>
              <input
                type="tel"
                id="campPhone"
                className="form-control"
                placeholder="E.g., 9445101010"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="campCapacity">Total Headcount Capacity *</label>
              <input
                type="number"
                id="campCapacity"
                className="form-control"
                placeholder="E.g., 500"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="campOccupancy">Current Occupants Count</label>
              <input
                type="number"
                id="campOccupancy"
                className="form-control"
                min="0"
                value={currentOccupancy}
                onChange={(e) => setCurrentOccupancy(e.target.value)}
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="campLatitude">Latitude Coordinate *</label>
              <input
                type="number"
                id="campLatitude"
                className="form-control"
                step="0.000001"
                placeholder="E.g., 9.9192"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="campLongitude">Longitude Coordinate *</label>
              <input
                type="number"
                id="campLongitude"
                className="form-control"
                step="0.000001"
                placeholder="E.g., 77.063"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Facilities Included</label>
            <div className="facilities-checkbox-grid">
              {standardFacilities.map((fac) => (
                <label key={fac} className="checkbox-item-label">
                  <input
                    type="checkbox"
                    checked={facilities.includes(fac)}
                    onChange={() => handleFacilityCheckbox(fac)}
                  />
                  <span>{fac}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-auth-submit"
            disabled={loading}
          >
            {loading ? 'Registering Camp Spaces...' : <><Icon name="camp" size={18} /> Create Relief Camp</>}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddReliefCamp;
