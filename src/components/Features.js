import React from 'react';
import './Features.css';

const Features = () => {
  const features = [
    {
      icon: (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="8" y="12" width="48" height="40" rx="4" stroke="#272727" strokeWidth="3" fill="none"/>
          <path d="M16 24h32M16 32h24M16 40h16" stroke="#3D9C9C" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      ),
      title: 'Concise Survey',
      description: 'An 8-question survey designed for maximum insight with minimal time investment from your employees.'
    },
    {
      icon: (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="32" cy="32" r="24" stroke="#272727" strokeWidth="3" fill="none"/>
          <path d="M20 32h24M32 20v24" stroke="#3D9C9C" strokeWidth="2" strokeLinecap="round"/>
          <circle cx="32" cy="32" r="4" fill="#272727"/>
        </svg>
      ),
      title: 'Deep Analysis',
      description: 'Our platform analyzes responses to reveal underlying patterns and connections shaping your culture.'
    },
    {
      icon: (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M8 48L32 16l24 32" stroke="#272727" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M16 40L32 24l16 16" stroke="#3D9C9C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
      title: 'Actionable Report',
      description: 'Receive a comprehensive Culture Health Report with clear recommendations tailored to your organization.'
    }
  ];

  return (
    <section id="services" className="features section">
      <div className="container">
        <div className="features-header">
          <h2 className="section-title">The Enculture Difference: Data-Driven Insights</h2>
          <p className="section-description">
            Move beyond assumptions and gut feelings. Enculture leverages an innovative, concise survey to gather critical data, providing you with a clear, objective picture of your culture's health.
          </p>
        </div>
        
        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card">
              <div className="feature-icon">
                {feature.icon}
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
