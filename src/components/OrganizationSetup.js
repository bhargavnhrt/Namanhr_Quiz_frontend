import React, { useState, useEffect } from 'react';
import './OrganizationSetup.css';

const OrganizationSetup = ({ onComplete }) => {
  const [formData, setFormData] = useState({
    organizationName: '',
    industry: '',
    companySize: '',
    role: '',
    maturityStage: ''
  });
  const [maturityStages, setMaturityStages] = useState([]);
  const [loading, setLoading] = useState(true);

  const companySizes = [
    'Up to 100',
    '100 to 500',
    '500 to 5,000',
    '5,000 to 10,000',
    '10,000 to 25,000',
    '25,000 to 1,00,000',
    '1,00,000 and above'
  ];

  const roles = [
    'CEO/CXO/Founder',
    'Human Resources',
    'Managing Managers',
    'People Manager',
    'Individual Contributor'
  ];

  const industries = [
    'Agriculture, Forestry & Fishing',
    'Automotive & Auto Components',
    'Aviation, Aerospace & Defense',
    'Banking & Financial Services',
    'Biotechnology & Pharmaceuticals',
    'Chemicals & Petrochemicals',
    'Construction & Infrastructure',
    'Consumer Goods (FMCG, Durables)',
    'Consulting & Professional Services',
    'E-commerce & Internet Services',
    'Education & EdTech',
    'Energy (Oil, Gas, Renewables)',
    'Engineering, Capital Goods & Industrial Manufacturing',
    'Government, Public Sector & Defense',
    'Healthcare, Hospitals & Diagnostics',
    'Hospitality, Travel & Tourism',
    'Information Technology (IT & ITES)',
    'Insurance',
    'Logistics, Transportation & Warehousing',
    'Media, Entertainment & Publishing',
    'Mining, Metals & Natural Resources',
    'NGOs, Foundations & Not-for-Profits',
    'Real Estate & Construction Services',
    'Retail, Wholesale & Trade',
    'Telecom & Communication Services',
    'Other'
  ];

  useEffect(() => {
    fetchMaturityStages();
  }, []);

  const fetchMaturityStages = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/maturity-stages');
      const data = await response.json();
      
      if (data.success) {
        setMaturityStages(data.data);
      } else {
        console.error('Error fetching maturity stages:', data.message);
        // Fallback to hardcoded stages if API fails
        setMaturityStages(getFallbackStages());
      }
    } catch (error) {
      console.error('Error fetching maturity stages:', error);
      // Fallback to hardcoded stages
      setMaturityStages(getFallbackStages());
    } finally {
      setLoading(false);
    }
  };

  const getFallbackStages = () => [
    {
      code: 'STARTUP',
      label: 'Start-Up',
      description: 'Fast-growing, still setting structure and processes.'
    },
    {
      code: 'TURNAROUND',
      label: 'Turnaround',
      description: 'Regaining performance and focus after a difficult phase.'
    },
    {
      code: 'GROWTH',
      label: 'Accelerated Growth',
      description: 'Scaling quickly, adding people, markets, or products.'
    },
    {
      code: 'REALIGN',
      label: 'Realignment',
      description: 'Changing direction, structure, or leadership to stay relevant.'
    },
    {
      code: 'SUSTAIN',
      label: 'Sustaining Success',
      description: 'Established and stable; focused on innovation and renewal.'
    }
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.maturityStage) {
      onComplete(formData);
    }
  };

  if (loading) {
    return (
      <div className="organization-setup">
        <div className="setup-container">
          <div className="loading">
            <div className="spinner"></div>
            <p>Loading maturity stages...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="organization-setup">
      <div className="setup-container">
        <div className="setup-header">
          <h1>Culture Assessment</h1>
          <p>Help us understand your organization to provide more accurate insights.</p>
        </div>

        <form onSubmit={handleSubmit} className="setup-form">
          <div className="form-group">
            <label htmlFor="organizationName">Company Name</label>
            <input
              type="text"
              id="organizationName"
              value={formData.organizationName}
              onChange={(e) => handleInputChange('organizationName', e.target.value)}
              placeholder="Enter your company name"
              className="form-input"
              autoComplete="off"
            />
          </div>

          <div className="form-group">
            <label htmlFor="industry">Industry</label>
            <select
              id="industry"
              value={formData.industry}
              onChange={(e) => handleInputChange('industry', e.target.value)}
              className="form-select"
            >
              <option value="">Select your industry</option>
              {industries.map(industry => (
                <option key={industry} value={industry}>{industry}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="companySize">Company Size</label>
            <select
              id="companySize"
              value={formData.companySize}
              onChange={(e) => handleInputChange('companySize', e.target.value)}
              className="form-select"
            >
              <option value="">Select company size</option>
              {companySizes.map(size => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="role">Your Role</label>
            <select
              id="role"
              value={formData.role}
              onChange={(e) => handleInputChange('role', e.target.value)}
              className="form-select"
            >
              <option value="">Select your role</option>
              {roles.map(role => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="maturityStage" className="required">
              Our organization could be best described as:
            </label>
            <div className="maturity-options">
              {maturityStages.map(stage => (
                <div
                  key={stage.code}
                  className={`maturity-option ${formData.maturityStage === stage.code ? 'selected' : ''}`}
                  onClick={() => handleInputChange('maturityStage', stage.code)}
                  title={stage.description}
                >
                  <div className="option-header">
                    <input
                      type="radio"
                      name="maturityStage"
                      value={stage.code}
                      checked={formData.maturityStage === stage.code}
                      onChange={() => handleInputChange('maturityStage', stage.code)}
                      className="radio-input"
                    />
                    <span className="option-label">{stage.label}</span>
                    <span className="hover-tooltip">{stage.description}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={!formData.maturityStage}
            className="submit-button"
          >
            Start Assessment
          </button>
        </form>
      </div>
    </div>
  );
};

export default OrganizationSetup;