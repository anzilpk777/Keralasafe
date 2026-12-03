import React from 'react';
import { Link } from 'react-router-dom';
import '../style/NotFound.css';

const NotFound = () => {
  return (
    <div className="notfound-page">
      <div className="glass-card notfound-card">
        <span className="notfound-icon">🛡️</span>
        <h1>404 - Safety Zone</h1>
        <p>The page coordinates you requested do not exist. Please return to safe ground.</p>
        <Link to="/" className="btn btn-primary">Back to Home</Link>
      </div>
    </div>
  );
};

export default NotFound;
