import React, { useState } from 'react';
import './Hero.css';
import OrganizationSetup from './OrganizationSetup';
import CultureAssessment from './CultureAssessment';

const Hero = () => {
  const [showAssessment, setShowAssessment] = useState(false);
  const [organizationData, setOrganizationData] = useState(null);
  const [showOrganizationSetup, setShowOrganizationSetup] = useState(false);

  const handleStartAssessment = () => {
    setShowOrganizationSetup(true);
  };

  const handleOrganizationComplete = (data) => {
    setOrganizationData(data);
    setShowOrganizationSetup(false);
    setShowAssessment(true);
  };

  const handleBackToHome = () => {
    setShowAssessment(false);
    setShowOrganizationSetup(false);
    setOrganizationData(null);
  };

  return (
    <section id="home" className="hero">
      <div className="container">
        <div className="hero-content">
          <div className="hero-text">
            <h1 className="hero-title">
              Unlock insights for a <span className="highlight">thriving workplace</span>
            </h1>
            <div className="hero-features">
              <p className="feature-item">✓ Identify hidden strengths that drive team success</p>
              <p className="feature-item">✓ Pinpoint blind spots hindering growth and performance</p>
              <p className="feature-item">✓ Gain actionable insights to boost employee satisfaction</p>
              <p className="feature-item">✓ Foster a positive environment that attracts and retains top talent</p>
            </div>
            <p className="hero-subtitle">
              Map your organization's cultural strengths and blind spots in under 3 minutes
            </p>
            <div className="hero-buttons">
              <button onClick={handleStartAssessment} className="btn btn-primary">
                Start Assessment
              </button>
              <a href="#about" className="btn btn-secondary">Learn More</a>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-card card-purple">
              <div className="card-icon">
                <svg width="48" height="48" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="32" cy="32" r="24" stroke="#9C4DF4" strokeWidth="3" fill="none"/>
                  <path d="M24 32l8 8 16-16" stroke="#9C4DF4" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="hero-card-content">
                <h3>Culture Transformation</h3>
                <p>Build a culture that attracts and retains top talent</p>
              </div>
            </div>
            <div className="hero-card card-teal">
              <div className="card-icon">
                <svg width="48" height="48" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M32 8l8 16h16l-12 12 4 16-16-8-16 8 4-16-12-12h16z" stroke="#3D9C9C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                  <circle cx="32" cy="32" r="4" fill="#3D9C9C"/>
                </svg>
              </div>
              <div className="hero-card-content">
                <h3>Innovation Drive</h3>
                <p>Foster creativity and innovation at every level</p>
              </div>
            </div>
            <div className="hero-card card-gradient">
              <div className="card-icon">
                <svg width="48" height="48" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="20" cy="32" r="12" stroke="#6BBFBF" strokeWidth="3" fill="none"/>
                  <circle cx="44" cy="32" r="12" stroke="#6BBFBF" strokeWidth="3" fill="none"/>
                  <path d="M32 20v24" stroke="#6BBFBF" strokeWidth="3" strokeLinecap="round"/>
                  <path d="M20 32h24" stroke="#6BBFBF" strokeWidth="3" strokeLinecap="round"/>
                </svg>
              </div>
              <div className="hero-card-content">
                <h3>Employee Engagement</h3>
                <p>Create an environment where people thrive</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Organization Setup Modal */}
        {showOrganizationSetup && (
          <div className="assessment-overlay">
            <div className="assessment-container">
              <div className="assessment-header">
                <h2>Organization Setup</h2>
                <button onClick={handleBackToHome} className="close-btn">×</button>
              </div>
              <OrganizationSetup onComplete={handleOrganizationComplete} />
            </div>
          </div>
        )}
        
        {/* Culture Assessment */}
        {showAssessment && (
          <div className="assessment-overlay">
            <div className="assessment-container">
              <div className="assessment-header">
                <h2>Culture Assessment</h2>
                <button onClick={handleBackToHome} className="close-btn">×</button>
              </div>
              <CultureAssessment organizationData={organizationData} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Hero;
