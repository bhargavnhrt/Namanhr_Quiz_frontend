import React from 'react';
import './About.css';

const About = () => {
  return (
    <section id="about" className="about section">
      <div className="container">
        <div className="about-content">
          <div className="about-text">
            <h2 className="section-title">About Transform Your Culture</h2>
            <p className="about-description">
              We are passionate about helping organizations create cultures that not only 
              attract top talent but also foster innovation, collaboration, and sustainable 
              growth. Our approach combines data-driven insights with human-centered design 
              to create lasting cultural transformation.
            </p>
            <p className="about-description">
              With years of experience in organizational development and culture change, 
              we understand the unique challenges that companies face in today's rapidly 
              evolving business landscape.
            </p>
            <div className="stats">
              <div className="stat">
                <div className="stat-number">500+</div>
                <div className="stat-label">Organizations Transformed</div>
              </div>
              <div className="stat">
                <div className="stat-number">95%</div>
                <div className="stat-label">Success Rate</div>
              </div>
              <div className="stat">
                <div className="stat-number">10+</div>
                <div className="stat-label">Years Experience</div>
              </div>
            </div>
          </div>
          <div className="about-visual">
            <div className="visual-card">
              <div className="card-header">
                <div className="card-icon">🎯</div>
                <h3>Our Mission</h3>
              </div>
              <p>To empower organizations to build cultures that drive innovation, engagement, and sustainable success.</p>
            </div>
            <div className="visual-card">
              <div className="card-header">
                <div className="card-icon">👥</div>
                <h3>Our Team</h3>
              </div>
              <p>Experienced consultants and culture experts dedicated to your organization's transformation journey.</p>
            </div>
            <div className="visual-card">
              <div className="card-header">
                <div className="card-icon">🌟</div>
                <h3>Our Values</h3>
              </div>
              <p>Integrity, innovation, and impact guide everything we do in service of our clients.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;






