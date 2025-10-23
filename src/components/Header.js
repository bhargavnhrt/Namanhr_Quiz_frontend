import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Header.css';
import logo from '../Assets/Logo.png';

const Header = () => {
  const navigate = useNavigate();

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <div className="logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
            <img src={logo} alt="Listen, Engage & Perform" className="logo-img" />
            <div className="logo-text">
              <h1>Listen, Engage & Perform</h1>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
