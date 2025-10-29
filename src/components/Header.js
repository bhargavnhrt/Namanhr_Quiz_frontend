import React from 'react';
import { Link } from 'react-router-dom';

const Header = () => {
  return (
    <header className="header">
      <div className="container">
        <div className="logo-container">
          <Link to="/" className="logo-link">
            <img src="/enculture-logo.png" alt="Enculture" className="logo" />
            <h1 className="logo-text">
              <span className="logo-enculture">Enculture</span>
            </h1>
          </Link>
        </div>
        <nav className="nav-menu">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/culture-assessment" className="nav-link">Culture Assessment</Link>
          <Link to="/admin" className="nav-link">Admin</Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;
