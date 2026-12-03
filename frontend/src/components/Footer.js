import React from 'react';
import Icon from './Icon';
import '../style/Footer.css';

const Footer = () => (
  <footer className="footer">
    <div className="footer-container">
      <div className="footer-brand">
        <div className="footer-logo">
          <span className="logo-mark"><Icon name="shield" size={20} /></span>
          <h3>Kerala<span>Safe</span></h3>
        </div>
        <p>
          A smart disaster alert and rescue coordination network supporting
          citizens, emergency services, and local volunteers across Kerala.
        </p>
      </div>

      <div className="footer-hotlines">
        <h4><Icon name="phone" size={16} /> Emergency helplines</h4>
        <ul>
          <li><span>State disaster management</span><strong>1070</strong></li>
          <li><span>District helpline</span><strong>1077</strong></li>
          <li><span>National emergency</span><strong>112</strong></li>
          <li><span>Fire and rescue services</span><strong>101</strong></li>
        </ul>
      </div>
    </div>
    <div className="footer-bottom">
      <p>&copy; {new Date().getFullYear()} KeralaSafe. Built for faster, clearer disaster response.</p>
      <span className="footer-live"><i></i> State network online</span>
    </div>
  </footer>
);

export default Footer;
