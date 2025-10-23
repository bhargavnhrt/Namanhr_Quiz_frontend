import React from 'react';
import './Footer.css';
import logo from '../Assets/Logo.png';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-brand">
            <div className="footer-logo">
              <img src={logo} alt="Transform Your Culture" className="footer-logo-img" />
            </div>
            <p>Building thriving cultures that drive innovation and growth.</p>
          </div>
          
          <div className="footer-links">
            <div className="footer-section">
              <h4>Services</h4>
              <ul>
                <li><a href="#services">Culture Assessment</a></li>
                <li><a href="#services">Growth Strategy</a></li>
                <li><a href="#services">Team Building</a></li>
                <li><a href="#services">Leadership Development</a></li>
              </ul>
            </div>
            
            <div className="footer-section">
              <h4>Company</h4>
              <ul>
                <li><a href="#about">About Us</a></li>
                <li><a href="#contact">Contact</a></li>
                <li><a href="#services">Our Services</a></li>
                <li><a href="#contact">Get Started</a></li>
              </ul>
            </div>
            
            <div className="footer-section">
              <h4>Connect</h4>
              <ul>
                <li><a href="#">LinkedIn</a></li>
                <li><a href="#">Twitter</a></li>
                <li><a href="#">Facebook</a></li>
                <li><a href="#">Instagram</a></li>
              </ul>
            </div>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; 2024 Transform Your Culture. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
