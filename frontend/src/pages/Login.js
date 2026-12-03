import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../style/Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loadingLocal, setLoadingLocal] = useState(false);

  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // If already authenticated, redirect
  React.useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !password) {
      setErrorMsg('Please fill in all credentials fields.');
      return;
    }

    setLoadingLocal(true);
    const result = await login(email, password);
    setLoadingLocal(false);

    if (result.success) {
      // Redirect to the page they were trying to visit, or home
      const destination = location.state?.from?.pathname || '/';
      navigate(destination);
    } else {
      setErrorMsg(result.message);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-card glass-card">
        <div className="auth-header">
          <h2>Welcome Back</h2>
          <p>Login to your KeralaSafe account to access dashboards</p>
        </div>

        {location.search.includes('expired') && (
          <div className="alert-message alert-message-info">
            🔑 Your authentication session expired. Please login again.
          </div>
        )}

        {errorMsg && (
          <div className="alert-message alert-message-danger">
            ❌ {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              className="form-control"
              placeholder="e.g. citizen@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-auth-submit"
            disabled={loadingLocal}
          >
            {loadingLocal ? (
              <>
                <span className="button-spinner"></span> Authenticating...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Don't have an account? <Link to="/register">Create one here</Link>
          </p>
        </div>

        <div className="credentials-helper glass-card">
          <h4>💡 Demo Credentials</h4>
          <ul>
            <li><strong>Admin:</strong> admin@keralasafe.org / admin123</li>
            <li><strong>Citizen:</strong> citizen@gmail.com / citizen123</li>
            <li><strong>Volunteer:</strong> volunteer@gmail.com / volunteer123</li>
            <li><strong>Rescue Team:</strong> rescue@keralasafe.org / rescue123</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Login;
