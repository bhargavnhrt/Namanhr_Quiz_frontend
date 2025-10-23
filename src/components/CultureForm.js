import React, { useState, useEffect } from 'react';
import './CultureForm.css';
import { assessmentAPI, questionAPI } from '../services/api';

const CultureForm = ({ onClose }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    companyName: '',
    industry: '',
    companySize: '',
    role: ''
  });
  const [openDropdown, setOpenDropdown] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [assessmentResult, setAssessmentResult] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);
  const [questionsError, setQuestionsError] = useState(null);

  const dropdownOptions = {
    industry: [
      'Technology and Telecommunications',
      'Finance, Insurance, and Real Estate', 
      'Healthcare and Social Services',
      'Manufacturing and Construction',
      'Retail and Wholesale Trade',
      'Professional and Business Services'
    ],
    companySize: [
      '<50 employees',
      '50 - 200 employees', 
      '200 - 500 employees',
      '500+ employees'
    ],
    role: [
      'CEO/Founder',
      'HR Manager',
      'Manager', 
      'Employee',
      'Other'
    ]
  };

  // Fetch questions from database on component mount
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setIsLoadingQuestions(true);
        setQuestionsError(null);
        
        const response = await questionAPI.getAllQuestions();
        
        if (response.success && response.data) {
          // Map questions to match the expected format
          const formattedQuestions = response.data.map(q => ({
            id: q.questionId,
            question: q.question,
            icon: q.icon,
            options: q.options
          }));
          
          setQuestions(formattedQuestions);
          
          // Initialize form data for questions
          const questionFields = {};
          formattedQuestions.forEach(q => {
            questionFields[q.id] = '';
          });
          setFormData(prev => ({ ...prev, ...questionFields }));
        } else {
          setQuestionsError('Failed to load questions');
        }
      } catch (error) {
        console.error('Error fetching questions:', error);
        setQuestionsError('Failed to load questions. Please try again later.');
      } finally {
        setIsLoadingQuestions(false);
      }
    };

    fetchQuestions();
  }, []);

  const handleInputChange = (questionId, value) => {
    setFormData({
      ...formData,
      [questionId]: value
    });
    
    // Auto-progress to next question immediately
    const totalSteps = questions.length + 2;
    if (currentStep > 1 && currentStep < (totalSteps - 1)) {
      setCurrentStep(currentStep + 1);
    }
  };

  const CustomDropdown = ({ name, label, options, value, onChange }) => {
    const isOpen = openDropdown === name;
    
    return (
      <div className="custom-dropdown">
        <label className="form-group-label">{label}</label>
        <div 
          className={`dropdown-trigger ${isOpen ? 'open' : ''}`}
          onClick={() => setOpenDropdown(isOpen ? null : name)}
        >
          <span className="dropdown-value">
            {value || `Select ${label.toLowerCase()}`}
          </span>
          <svg className="dropdown-arrow" width="16" height="16" viewBox="0 0 16 16">
            <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          </svg>
        </div>
        {isOpen && (
          <div className="dropdown-options">
            {options.map((option, index) => (
              <div
                key={index}
                className={`dropdown-option ${value === option ? 'selected' : ''}`}
                onClick={() => {
                  onChange(option);
                  setOpenDropdown(null);
                }}
              >
                {option}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const handleNext = () => {
    const totalSteps = questions.length + 2; // +2 for basic info and results
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const calculateScore = () => {
    let totalScore = 0;
    questions.forEach((question) => {
      const answer = formData[question.id];
      if (answer && question.options) {
        const optionIndex = question.options.indexOf(answer);
        if (optionIndex !== -1) {
          totalScore += optionIndex + 1; // Score 1-4 based on option position
        }
      }
    });
    return totalScore;
  };

  const getCultureHealth = (score) => {
    // Dynamic scoring based on number of questions
    const totalQuestions = questions.length;
    const maxScore = totalQuestions * 4; // Assuming 4 options per question
    const minScore = totalQuestions;
    
    const range = maxScore - minScore;
    const lowThreshold = minScore + (range * 0.33);
    const midThreshold = minScore + (range * 0.67);
    
    if (score <= lowThreshold) return 'Needs Attention';
    if (score <= midThreshold) return 'Developing';
    if (score <= maxScore) return 'Strong';
    return 'Unknown';
  };

  const getHealthColor = (health) => {
    switch (health) {
      case 'Needs Attention': return '#FF6B6B';
      case 'Developing': return '#FFA726';
      case 'Strong': return '#4CAF50';
      default: return '#9C4DF4';
    }
  };

  const getHealthIcon = (health) => {
    switch (health) {
      case 'Needs Attention': return '⚠️';
      case 'Developing': return '📈';
      case 'Strong': return '✅';
      default: return '📊';
    }
  };

  const getHealthDescription = (health) => {
    switch (health) {
      case 'Needs Attention': 
        return 'Your culture needs immediate attention. Focus on building trust, communication, and employee engagement.';
      case 'Developing': 
        return 'Your culture is on the right track but has room for improvement. Continue building on your strengths.';
      case 'Strong': 
        return 'Congratulations! Your culture is strong and well-developed. Keep nurturing these positive aspects.';
      default: 
        return 'Complete the assessment to get your culture health insights.';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    
    try {
      // Map questions with their answers
      const questionsWithAnswers = questions.map(q => ({
        questionId: q.id,
        question: q.question,
        answer: formData[q.id],
        icon: q.icon
      }));

      // Prepare data for API
      const assessmentData = {
        companyName: formData.companyName,
        industry: formData.industry,
        companySize: formData.companySize,
        role: formData.role,
        questions: questionsWithAnswers,
        tenantId: 'default',
        createdBy: 'web-user'
      };

      // Call API to save assessment
      const response = await assessmentAPI.createAssessment(assessmentData);
      
      console.log('Assessment submitted successfully:', response);
      
      // Store the result from backend
      setAssessmentResult(response.data);
      
      // Show results page
      setCurrentStep(12);
      
    } catch (error) {
      console.error('Error submitting assessment:', error);
      setSubmitError(error.message || 'Failed to submit assessment. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderResults = () => {
    // Use backend data if available, otherwise calculate locally
    const score = assessmentResult ? assessmentResult.totalScore : calculateScore();
    const health = assessmentResult ? assessmentResult.cultureHealth : getCultureHealth(score);
    const healthColor = getHealthColor(health);
    const healthIcon = getHealthIcon(health);
    const healthDescription = getHealthDescription(health);
    const maxScore = questions.length * 4; // Dynamic max score

    return (
      <div className="results-container">
        <div className="results-header">
          <div className="results-icon">{healthIcon}</div>
          <h2>Your Culture Assessment Results</h2>
          <p>Based on your responses, here's your organization's culture health</p>
          {assessmentResult && (
            <p style={{ fontSize: '14px', color: '#666', marginTop: '8px' }}>
              Assessment ID: {assessmentResult._id}
            </p>
          )}
        </div>
        
        <div className="results-content">
          <div className="score-card">
            <div className="score-circle" style={{ borderColor: healthColor }}>
              <div className="score-value" style={{ color: healthColor }}>
                {score}
              </div>
              <div className="score-total">/{maxScore}</div>
            </div>
            <div className="score-label">Culture Health Score</div>
          </div>
          
          <div className="health-card" style={{ borderColor: healthColor }}>
            <div className="health-status" style={{ color: healthColor }}>
              {health}
            </div>
            <div className="health-description">
              {healthDescription}
            </div>
          </div>
        </div>
        
        <div className="results-actions">
          <button 
            onClick={() => {
              setCurrentStep(1);
              setAssessmentResult(null);
              setSubmitError(null);
            }} 
            className="btn btn-secondary"
          >
            Retake Assessment
          </button>
          <button 
            onClick={onClose} 
            className="btn btn-primary"
          >
            Get Detailed Report
          </button>
        </div>
      </div>
    );
  };

  const renderStep = () => {
    // Show loading state while fetching questions
    if (isLoadingQuestions) {
      return (
        <div className="form-step" style={{ textAlign: 'center', padding: '40px' }}>
          <h3>Loading questions...</h3>
          <p>Please wait while we prepare your assessment.</p>
        </div>
      );
    }

    // Show error state if questions failed to load
    if (questionsError) {
      return (
        <div className="form-step" style={{ textAlign: 'center', padding: '40px' }}>
          <h3 style={{ color: '#FF6B6B' }}>Error Loading Questions</h3>
          <p>{questionsError}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="btn btn-primary"
            style={{ marginTop: '20px' }}
          >
            Reload Page
          </button>
        </div>
      );
    }

    if (currentStep === 1) {
      return (
        <div className="form-step">
          <h3>Let's get started with some basic information</h3>
          <div className="form-group">
            <label htmlFor="companyName">Company Name</label>
            <input
              type="text"
              id="companyName"
              value={formData.companyName}
              onChange={(e) => handleInputChange('companyName', e.target.value)}
              required
            />
          </div>
          <CustomDropdown
            name="industry"
            label="Industry"
            options={dropdownOptions.industry}
            value={formData.industry}
            onChange={(value) => handleInputChange('industry', value)}
          />
          <CustomDropdown
            name="companySize"
            label="Company Size"
            options={dropdownOptions.companySize}
            value={formData.companySize}
            onChange={(value) => handleInputChange('companySize', value)}
          />
          <CustomDropdown
            name="role"
            label="Your Role"
            options={dropdownOptions.role}
            value={formData.role}
            onChange={(value) => handleInputChange('role', value)}
          />
        </div>
      );
    }

    const resultsStep = questions.length + 2;
    if (currentStep === resultsStep) {
      return renderResults();
    }

    const question = questions[currentStep - 2];
    if (!question) {
      return <div>Question not found</div>;
    }

    return (
      <div className="form-step">
        <div className="question-header">
          <div className="question-progress">
            <span className="question-number">Question {currentStep - 1} of {questions.length}</span>
            <div className="progress-bar">
              <div className="progress-fill" style={{width: `${((currentStep - 1) / questions.length) * 100}%`}}></div>
            </div>
          </div>
          <div className="question-content">
            <div className="question-icon">{question.icon}</div>
            <h3>{question.question}</h3>
          </div>
        </div>
        <div className="options-container">
          {question.options && question.options.map((option, index) => (
            <label key={index} className="option-label">
              <input
                type="radio"
                name={question.id}
                value={option}
                checked={formData[question.id] === option}
                onChange={(e) => handleInputChange(question.id, e.target.value)}
                required
              />
              <div className="option-content">
                <span className="option-text">{option}</span>
              </div>
            </label>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="culture-form-overlay">
      <div className="culture-form">
        <div className="form-header">
          <h2>Culture Assessment</h2>
          <p>Help us understand your organization's culture in just 3 minutes</p>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <form onSubmit={handleSubmit}>
          {renderStep()}
          
          {currentStep !== (questions.length + 2) && !isLoadingQuestions && !questionsError && (
            <>
              {submitError && (
                <div className="error-message" style={{
                  padding: '12px',
                  backgroundColor: '#ffebee',
                  color: '#c62828',
                  borderRadius: '8px',
                  marginBottom: '16px',
                  textAlign: 'center'
                }}>
                  {submitError}
                </div>
              )}
              
              <div className="form-navigation">
                {currentStep > 1 && (
                  <button 
                    type="button" 
                    onClick={handlePrevious} 
                    className="btn btn-secondary"
                    disabled={isSubmitting}
                  >
                    Previous
                  </button>
                )}
                
                {currentStep < (questions.length + 1) ? (
                  <button type="button" onClick={handleNext} className="btn btn-primary">
                    {currentStep === 1 ? 'Start Assessment' : 'Next Question'}
                  </button>
                ) : (
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Assessment'}
                  </button>
                )}
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};

export default CultureForm;
