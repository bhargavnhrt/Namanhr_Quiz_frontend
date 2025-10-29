import React from 'react';
import { Link } from 'react-router-dom';
import './Header.css';
import logoImage from '../Assets/Logo.png';

const Header = () => {
  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <div className="logo">
            <Link to="/" className="logo-link">
              <img src={logoImage} alt="Enculture" className="logo-img" />
              <div className="logo-text">
                <h1>Enculture</h1>
              </div>
            </Link>
          </div>
          <nav className="nav">
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/culture-assessment" className="nav-link">Culture Assessment</Link>
            <Link to="/admin" className="nav-link">Admin</Link>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
