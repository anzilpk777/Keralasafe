import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../style/Register.css';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Citizen');
  const [district, setDistrict] = useState('Wayanad');
  const [errorMsg, setErrorMsg] = useState('');
  const [loadingLocal, setLoadingLocal] = useState(false);

  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // If already authenticated, redirect
  React.useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name || !email || !phone || !password || !role || !district) {
      setErrorMsg('Please fill in all mandatory registration fields.');
      return;
    }

    setLoadingLocal(true);
    
    // Fetch default coordinates based on district
    const coords = districtCoords[district] || { lat: 10.8505, lng: 76.2711 };
    
    const result = await register({
      name,
      email,
      phone,
      password,
      role,
      district,
      latitude: coords.lat,
      longitude: coords.lng
    });
    
    setLoadingLocal(false);

    if (result.success) {
      navigate(role === 'Citizen' ? '/citizen-dashboard' : '/volunteers');
    } else {
      setErrorMsg(result.message);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-card register-card glass-card">
        <div className="auth-header">
          <h2>Create Account</h2>
          <p>Register as a Citizen (to request SOS help) or a Volunteer (to aid rescues)</p>
        </div>

        {errorMsg && (
          <div className="alert-message alert-message-danger">
            ❌ {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              className="form-control"
              placeholder="e.g. Rahul Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              className="form-control"
              placeholder="e.g. rahul@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                type="tel"
                id="phone"
                className="form-control"
                placeholder="e.g. 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="role">Sign Up As</label>
              <select
                id="role"
                className="form-control"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="Citizen">Citizen (SOS / Alerts)</option>
                <option value="Volunteer">Volunteer (Help Rescues)</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="district">Home District</label>
              <select
                id="district"
                className="form-control"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
              >
                {Object.keys(districtCoords).map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password (min 6 chars)</label>
              <input
                type="password"
                id="password"
                className="form-control"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-auth-submit"
            disabled={loadingLocal}
          >
            {loadingLocal ? (
              <>
                <span className="button-spinner"></span> Registering...
              </>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account? <Link to="/login">Sign In here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
