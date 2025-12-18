import React from 'react';
import './WhyCultureMatters.css';

const WhyCultureMatters = () => {
  const benefits = [
    {
      icon: (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="32" cy="32" r="24" stroke="#272727" strokeWidth="3" fill="none"/>
          <path d="M24 32l8 8 16-16" stroke="#3D9C9C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ),
      title: 'Boost Retention',
      description: 'Reduce turnover costs and retain your most valuable asset: your people.'
    },
    {
      icon: (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M32 8l8 16h16l-12 12 4 16-16-8-16 8 4-16-12-12h16z" stroke="#272727" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          <circle cx="32" cy="32" r="4" fill="#3D9C9C"/>
        </svg>
      ),
      title: 'Enhance Innovation',
      description: 'A positive culture encourages creativity and new ideas from every level.'
    },
    {
      icon: (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="20" cy="32" r="12" stroke="#272727" strokeWidth="3" fill="none"/>
          <circle cx="44" cy="32" r="12" stroke="#272727" strokeWidth="3" fill="none"/>
          <path d="M32 20v24" stroke="#3D9C9C" strokeWidth="3" strokeLinecap="round"/>
          <path d="M20 32h24" stroke="#3D9C9C" strokeWidth="3" strokeLinecap="round"/>
        </svg>
      ),
      title: 'Improve Collaboration',
      description: 'Foster environments where teams work together seamlessly and effectively.'
    }
  ];

  return (
    <section className="why-culture-matters section">
      <div className="container">
        <div className="why-culture-header">
          <h2 className="section-title">Why Culture Transformation Matters Now</h2>
          <p className="section-description">
            In today's dynamic business landscape, a healthy culture isn't just a perk—it's a strategic imperative. High retention, engaged teams, and boosted productivity are direct outcomes of intentional culture building.
          </p>
        </div>
        
        <div className="benefits-grid">
          {benefits.map((benefit, index) => (
            <div key={index} className="benefit-card">
              <div className="benefit-icon">
                {benefit.icon}
              </div>
              <h3 className="benefit-title">{benefit.title}</h3>
              <p className="benefit-description">{benefit.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyCultureMatters;
