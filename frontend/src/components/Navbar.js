import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import Icon from './Icon';
import '../style/Navbar.css';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => setMobileMenuOpen(false);
  const navClass = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');

  const handleLogout = () => {
    console.log('handleLogout called in Navbar');
    logout();
    closeMobileMenu();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" onClick={closeMobileMenu}>
          <span className="logo-mark"><Icon name="shield" size={22} /></span>
          <span className="logo-copy">
            <span className="logo-text">Kerala<span className="accent">Safe</span></span>
            <span className="logo-subtitle">{t('heroLiveTag')}</span>
          </span>
        </Link>

        <button
          aria-expanded={mobileMenuOpen}
          aria-label="Toggle navigation menu"
          className={`hamburger-menu ${mobileMenuOpen ? 'open' : ''}`}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          type="button"
        >
          <span className="bar1"></span>
          <span className="bar2"></span>
          <span className="bar3"></span>
        </button>

        <ul className={`navbar-links ${mobileMenuOpen ? 'active' : ''}`}>
          <li><NavLink to="/" className={navClass} onClick={closeMobileMenu} end>{t('navHome')}</NavLink></li>
          <li><NavLink to="/alerts" className={navClass} onClick={closeMobileMenu}>{t('navAlerts')}</NavLink></li>
          <li><NavLink to="/camps" className={navClass} onClick={closeMobileMenu}>{t('navCamps')}</NavLink></li>
          <li><NavLink to="/safety-tips" className={navClass} onClick={closeMobileMenu}>{t('navSafety')}</NavLink></li>

          {isAuthenticated && (
            <li><NavLink to="/map-view" className={navClass} onClick={closeMobileMenu}>{t('navLiveMap')}</NavLink></li>
          )}

          {isAuthenticated && user?.role === 'Admin' && (
            <>
              <li><NavLink to="/admin-dashboard" className={navClass} onClick={closeMobileMenu}>{t('navControlRoom')}</NavLink></li>
              <li><NavLink to="/all-sos" className={navClass} onClick={closeMobileMenu}>{t('navSOSQueue')}</NavLink></li>
              <li><NavLink to="/volunteers" className={navClass} onClick={closeMobileMenu}>{t('navVolunteers')}</NavLink></li>
            </>
          )}

          {isAuthenticated && user?.role === 'Rescue Team' && (
            <>
              <li><NavLink to="/all-sos" className={navClass} onClick={closeMobileMenu}>{t('navMissions')}</NavLink></li>
              <li><NavLink to="/volunteers" className={navClass} onClick={closeMobileMenu}>{t('navVolunteers')}</NavLink></li>
            </>
          )}

          {isAuthenticated && user?.role === 'Citizen' && (
            <>
              <li><NavLink to="/citizen-dashboard" className={navClass} onClick={closeMobileMenu}>{t('navDashboard')}</NavLink></li>
              <li><NavLink to="/my-requests" className={navClass} onClick={closeMobileMenu}>{t('navSOSLogs')}</NavLink></li>
            </>
          )}

          {isAuthenticated && user?.role === 'Volunteer' && (
            <li><NavLink to="/volunteers" className={navClass} onClick={closeMobileMenu}>{t('navMyStatus')}</NavLink></li>
          )}

          <li className="lang-toggle-nav-item">
            <select
              aria-label="Select Language"
              className="lang-select-control"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="en">EN</option>
              <option value="ml">മലയാളം</option>
            </select>
          </li>

          {isAuthenticated ? (
            <li className="user-profile-nav">
              <span className="user-avatar">{user?.name?.charAt(0) || 'K'}</span>
              <span className="user-nav-copy">
                <span className="user-name-display">{user?.name?.split(' ')[0]}</span>
                <span className="user-role-tag">{user?.role}</span>
              </span>
              <button onClick={handleLogout} className="btn-logout" type="button">{t('navLogout')}</button>
            </li>
          ) : (
            <li className="auth-nav-actions">
              <NavLink to="/login" className="nav-btn nav-btn-login" onClick={closeMobileMenu}>{t('navSignIn')}</NavLink>
              <NavLink to="/register" className="nav-btn nav-btn-register" onClick={closeMobileMenu}>{t('navJoinNetwork')}</NavLink>
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
