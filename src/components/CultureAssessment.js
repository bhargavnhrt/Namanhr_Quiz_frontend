import React, { useState, useEffect } from 'react';
import { ResponsiveRadar } from '@nivo/radar';
import GaugeChart from 'react-gauge-chart';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import './CultureAssessment.css';

const CultureAssessment = ({ organizationData }) => {
  const [questions, setQuestions] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [responses, setResponses] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [result, setResult] = useState(null);
  const [generatingPDF, setGeneratingPDF] = useState(false);
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);

  const questionsPerPage = 2;
  const totalPages = Math.ceil(questions.length / questionsPerPage);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/culture/questions');
      const data = await response.json();
      
      if (data.success) {
        setQuestions(data.data);
      } else {
        console.error('Failed to fetch questions:', data.message);
      }
    } catch (error) {
      console.error('Error fetching questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleScoreChange = (questionId, score) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: score
    }));
  };

  const handleNext = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentPage > 0) {
      setCurrentPage(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    
    try {
      // Convert responses to the format expected by the API
      const formattedResponses = Object.entries(responses).map(([questionId, score]) => {
        const question = questions.find(q => q.id === parseInt(questionId));
        return {
          questionId: parseInt(questionId),
          score: parseInt(score),
          orientation: question.orientation,
          subtheme: question.subtheme
        };
      });

      const response = await fetch('http://localhost:3000/api/culture/results', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId,
          responses: formattedResponses,
          organizationType: organizationData?.maturityStage || 'GROWTH',
          organizationName: organizationData?.organizationName || '',
          industry: organizationData?.industry || ''
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        setResult(data.data);
        setCompleted(true);
      } else {
        console.error('Failed to submit assessment:', data.message);
        alert('Failed to submit assessment. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting assessment:', error);
      alert('Error submitting assessment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getCultureHealthLabel = (score) => {
    if (score >= 85) return { label: 'Thriving', interpretation: 'Culture strongly supports strategy and results.', color: '#10b981' };
    if (score >= 70) return { label: 'Healthy', interpretation: 'Solid base, some areas to strengthen.', color: '#3b82f6' };
    if (score >= 55) return { label: 'Emerging', interpretation: 'Mixed culture signals; alignment needed.', color: '#f59e0b' };
    if (score >= 40) return { label: 'At-Risk', interpretation: 'Weak alignment; culture may hinder performance.', color: '#ef4444' };
    return { label: 'Misaligned', interpretation: 'Cultural breakdown; urgent attention required.', color: '#dc2626' };
  };

  const generateInterpretation = (cultureHealth, topStrength, keyImprovement, organizationType) => {
    const strengthText = `${topStrength.orientation} (${Math.round(topStrength.score)}%)`;
    const improvementText = `${keyImprovement.orientation} (${Math.round(keyImprovement.score)}%)`;
    
    const interpretations = {
      'Thriving': `Your organization demonstrates exceptional ${strengthText} capabilities, positioning you well for sustained success. Focus on maintaining this momentum while addressing ${improvementText} to achieve even greater organizational excellence.`,
      'Healthy': `Your organization shows strong ${strengthText} foundations that support your ${organizationType.toLowerCase()} objectives. To reach the next level, prioritize strengthening ${improvementText} through targeted initiatives and leadership focus.`,
      'Emerging': `Your organization has mixed signals with ${strengthText} showing promise but ${improvementText} requiring immediate attention. This suggests a need for clearer alignment and focused development efforts.`,
      'At-Risk': `Your organization faces significant challenges with ${improvementText} critically low, potentially hindering your ${organizationType.toLowerCase()} goals. Immediate intervention in ${improvementText} is essential for organizational health.`,
      'Misaligned': `Your organization requires urgent cultural transformation. While ${strengthText} shows some promise, ${improvementText} indicates fundamental misalignment that threatens organizational viability.`
    };
    
    return interpretations[cultureHealth.label] || interpretations['Healthy'];
  };

  const getCurrentQuestions = () => {
    const startIndex = currentPage * questionsPerPage;
    const endIndex = startIndex + questionsPerPage;
    return questions.slice(startIndex, endIndex);
  };

  const isCurrentPageComplete = () => {
    const currentQuestions = getCurrentQuestions();
    return currentQuestions.every(q => responses[q.id] !== undefined);
  };

  const isAllComplete = () => {
    return questions.every(q => responses[q.id] !== undefined);
  };

  if (loading) {
    return (
      <div className="culture-assessment">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading assessment questions...</p>
        </div>
      </div>
    );
  }

  const downloadPDF = async () => {
    try {
      const element = document.getElementById('results-container');
      if (!element) {
        alert('Results container not found. Please refresh the page and try again.');
        return;
      }

      // Set loading state
      setGeneratingPDF(true);

      // Temporarily hide the download button before capture
      const downloadBtn = document.querySelector('.download-pdf-btn');
      const originalDisplay = downloadBtn ? downloadBtn.style.display : '';
      if (downloadBtn) {
        downloadBtn.style.display = 'none';
      }

      // Store original styles
      const originalBg = element.style.background;
      const originalPadding = element.style.padding;
      const originalParentBg = element.parentElement ? element.parentElement.style.background : '';
      
      // Apply temporary styles for PDF capture
      element.style.background = '#ffffff';
      element.style.padding = '20px';
      if (element.parentElement) {
        element.parentElement.style.background = '#ffffff';
      }

      // Scroll to element to ensure it's in view
      element.scrollIntoView({ behavior: 'instant', block: 'start' });
      window.scrollTo({ top: 0, behavior: 'instant' });
      
      // Wait longer for charts to fully render
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Check if element has content
      if (!element.innerHTML || element.innerHTML.trim() === '') {
        alert('No content found to export. Please refresh the page and try again.');
        setGeneratingPDF(false);
        element.style.background = originalBg;
        element.style.padding = originalPadding;
        if (element.parentElement) {
          element.parentElement.style.background = originalParentBg;
        }
        if (downloadBtn) {
          downloadBtn.style.display = originalDisplay;
        }
        return;
      }

      // Capture the element as canvas with SVG support
      // Use try-catch to handle any browser extension interference
      let canvas;
      try {
        canvas = await html2canvas(element, {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff',
          width: element.scrollWidth || element.offsetWidth,
          height: element.scrollHeight || element.offsetHeight,
          scrollX: 0,
          scrollY: 0,
          windowWidth: element.scrollWidth || window.innerWidth,
          windowHeight: element.scrollHeight || window.innerHeight,
          allowTaint: true,
          removeContainer: false,
          imageTimeout: 15000,
          onclone: (clonedDoc, element) => {
            try {
              // Ensure button is hidden in cloned document too
              const clonedBtn = clonedDoc.querySelector('.download-pdf-btn');
              if (clonedBtn) {
                clonedBtn.style.display = 'none';
              }
              
              // Force all SVG elements to be visible and properly sized
              const svgs = clonedDoc.querySelectorAll('svg');
              svgs.forEach(svg => {
                try {
                  svg.style.display = 'block';
                  svg.style.visibility = 'visible';
                  svg.style.opacity = '1';
                  svg.style.position = 'relative';
                  const rect = svg.getBoundingClientRect();
                  if (rect && rect.width && rect.height) {
                    svg.setAttribute('width', rect.width.toString());
                    svg.setAttribute('height', rect.height.toString());
                  }
                } catch (svgError) {
                  console.warn('Error processing SVG:', svgError);
                }
              });
              
              // Ensure canvas elements are visible
              const canvases = clonedDoc.querySelectorAll('canvas');
              canvases.forEach(canvas => {
                try {
                  canvas.style.display = 'block';
                  canvas.style.visibility = 'visible';
                } catch (canvasError) {
                  console.warn('Error processing canvas:', canvasError);
                }
              });
            } catch (cloneError) {
              console.warn('Error in onclone callback:', cloneError);
            }
          }
        });
      } catch (captureError) {
        console.error('Error during html2canvas capture:', captureError);
        // Try capturing again with simpler options
        canvas = await html2canvas(element, {
          scale: 1.5,
          useCORS: true,
          backgroundColor: '#ffffff',
          allowTaint: true
        });
      }

      // Restore original styles
      element.style.background = originalBg;
      element.style.padding = originalPadding;
      if (element.parentElement) {
        element.parentElement.style.background = originalParentBg;
      }

      // Check if canvas has content
      if (!canvas || canvas.width === 0 || canvas.height === 0) {
        alert('Failed to capture content. Please try again.');
        setGeneratingPDF(false);
        if (downloadBtn) {
          downloadBtn.style.display = originalDisplay;
        }
        return;
      }

      // Restore button visibility
      if (downloadBtn) {
        downloadBtn.style.display = originalDisplay;
      }

      const imgData = canvas.toDataURL('image/png', 1.0);
      
      // Validate image data
      if (!imgData || imgData === 'data:,') {
        alert('Failed to generate image data. Please try again.');
        setGeneratingPDF(false);
        return;
      }
      
      // Calculate PDF dimensions
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      const pdf = new jsPDF('p', 'mm', 'a4');
      let position = 0;

      // If content fits in one page
      if (imgHeight <= pageHeight) {
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      } else {
        // Content spans multiple pages
        let heightLeft = imgHeight;
        
        // Add first page
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        // Add additional pages
        while (heightLeft > 0) {
          position = -1 * (imgHeight - heightLeft);
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;
        }
      }

      // Generate filename with date
      const date = new Date().toISOString().split('T')[0];
      const orgName = (result && result.organizationName) ? result.organizationName : 'CultureAssessment';
      const filename = `Culture_Health_Report_${orgName.replace(/\s+/g, '_')}_${date}.pdf`;

      // Save PDF
      pdf.save(filename);

      // Reset loading state
      setGeneratingPDF(false);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert(`Failed to generate PDF: ${error.message}. Please check the console for details.`);
      setGeneratingPDF(false);
      
      // Restore button visibility in case of error
      const downloadBtn = document.querySelector('.download-pdf-btn');
      if (downloadBtn) {
        downloadBtn.style.display = '';
      }
      
      // Restore element styles
      const element = document.getElementById('results-container');
      if (element) {
        element.style.background = '';
        element.style.padding = '';
        if (element.parentElement) {
          element.parentElement.style.background = '';
        }
      }
    }
  };

  if (completed && result) {
    const cultureHealth = getCultureHealthLabel(Math.round(result.cultureIndex));
    const interpretation = generateInterpretation(cultureHealth, result.topStrength, result.keyImprovement, result.organizationType);
    
    return (
      <div className="culture-assessment">
        <div className="results-container" id="results-container">
          {/* Hero Section */}
          <div className="results-hero">
            <div className="success-icon">✨</div>
            <h1 className="results-title">Assessment Complete!</h1>
            <p className="results-subtitle">Here's your culture health snapshot</p>
            <button className="download-pdf-btn" onClick={downloadPDF} disabled={generatingPDF}>
              {generatingPDF ? '⏳ Generating PDF...' : '📥 Download PDF Report'}
            </button>
          </div>

          {/* Main Score Card */}
          <div className="score-card">
            <div className="score-circle-modern" style={{ 
              background: `linear-gradient(135deg, ${cultureHealth.color}, ${cultureHealth.color}dd)`,
              boxShadow: `0 8px 32px ${cultureHealth.color}40`
            }}>
              <span className="score-value-modern">{Math.round(result.cultureIndex)}</span>
              <span className="score-label-modern">%</span>
            </div>
            <div className="culture-health-modern" style={{ color: cultureHealth.color }}>
              <h2 className="health-label">{cultureHealth.label}</h2>
              <p className="health-interpretation">{cultureHealth.interpretation}</p>
            </div>
          </div>

          {/* Key Insights */}
          <div className="insights-grid">
            <div className="insight-card strength-card">
              <div className="insight-icon strength-icon">💪</div>
              <div className="insight-content">
                <span className="insight-label">Top Strength</span>
                <h3 className="insight-title">{result.topStrength.orientation}</h3>
                <div className="insight-score">{Math.round(result.topStrength.score)}%</div>
              </div>
            </div>
            <div className="insight-card improvement-card">
              <div className="insight-icon improvement-icon">🎯</div>
              <div className="insight-content">
                <span className="insight-label">Key Opportunity</span>
                <h3 className="insight-title">{result.keyImprovement.orientation}</h3>
                <div className="insight-score">{Math.round(result.keyImprovement.score)}%</div>
              </div>
            </div>
          </div>

          {/* Interpretation */}
          <div className="interpretation-card">
            <h3 className="section-title">What This Means</h3>
            <p className="interpretation-text-modern">{interpretation}</p>
          </div>

          {/* Radar Chart */}
          <div className="radar-section-modern">
            <h3 className="section-title">Culture Orientation Breakdown</h3>
            <div className="radar-container-modern">
              <ResponsiveRadar
                data={Object.entries(result.scores).map(([orientation, score]) => ({
                  orientation,
                  score: Math.round(score),
                  fullMark: 100
                }))}
                keys={['score']}
                indexBy="orientation"
                maxValue={100}
                margin={{ top: 70, right: 80, bottom: 40, left: 80 }}
                curve="linearClosed"
                borderWidth={3}
                borderColor={{ from: 'color', modifiers: [['darker', 1]] }}
                gridLevels={5}
                gridShape="circular"
                gridLabelOffset={20}
                enableDots={true}
                dotSize={8}
                dotColor={{ from: 'color' }}
                dotBorderWidth={2}
                dotBorderColor={{ from: 'color', modifiers: [['darker', 0.3]] }}
                colors={['#9C4DF4']}
                fillOpacity={0.4}
                blendMode="normal"
                animate={true}
                motionConfig="gentle"
                theme={{
                  axis: {
                    domain: {
                      line: {
                        stroke: '#e9d5ff',
                        strokeWidth: 1
                      }
                    },
                    ticks: {
                      line: {
                        stroke: '#9ca3af',
                        strokeWidth: 1
                      },
                      text: {
                        fill: '#6b7280',
                        fontSize: 12,
                        fontWeight: 600
                      }
                    }
                  },
                  grid: {
                    line: {
                      stroke: '#e9d5ff',
                      strokeWidth: 1
                    }
                  }
                }}
              />
            </div>
          </div>
          
          {/* Orientation Scores with Speedometers */}
          <div className="orientations-section">
            <h3 className="section-title">Detailed Scores</h3>
            <div className="speedometers-grid">
              {Object.entries(result.scores).map(([orientation, score]) => {
                const normalizedScore = score / 100; // Gauge expects 0-1 range
                return (
                  <div key={orientation} className="speedometer-card">
                    <h4 className="speedometer-title">{orientation}</h4>
                    <div className="speedometer-container">
                      <GaugeChart
                        id={`gauge-${orientation}`}
                        percent={normalizedScore}
                        arcPadding={0.01}
                        arcWidth={0.25}
                        cornerRadius={2}
                        colors={['#ef4444', '#f59e0b', '#10b981']}
                        needleColor="#6b7280"
                        needleBaseColor="#6b7280"
                        textColor="#111827"
                        hideText={false}
                        animate={true}
                        animationDuration={2000}
                        formatTextValue={(value) => `${Math.round(score)}%`}
                        style={{ width: '100%', maxWidth: '100%' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="culture-assessment">
      <div className="assessment-intro">
        <h2 className="intro-heading">Let's Assess Your Culture</h2>
        <p className="intro-text">
          Help us understand your organization's culture by rating each statement. 
          Your honest responses will provide valuable insights into your workplace dynamics and opportunities for growth.
        </p>
      </div>

      <div className="questions-container">
        {getCurrentQuestions().map((question) => (
          <div key={question.id} className="question-card">
            <div className="question-header">
              <h3>Question {question.id}</h3>
            </div>
            
            <p className="question-text">{question.text}</p>
            
              <div className="rating-container">
              <div className="rating-labels">
                <span>Strongly Disagree</span>
                <span>Strongly Agree</span>
              </div>
              
              <div className="smiley-rating-container">
                {[
                  { value: 1, emoji: '😞' },
                  { value: 2, emoji: '😐' },
                  { value: 3, emoji: '🙂' },
                  { value: 4, emoji: '😊' },
                  { value: 5, emoji: '😄' },
                  { value: 6, emoji: '😁' },
                  { value: 7, emoji: '😃' },
                  { value: 8, emoji: '🤩' },
                  { value: 9, emoji: '🥳' },
                  { value: 10, emoji: '🤗' }
                ].map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    className={`smiley-button ${responses[question.id] === item.value ? 'selected' : ''}`}
                    onClick={() => handleScoreChange(question.id, item.value)}
                  >
                    <span className="smiley-emoji">{item.emoji}</span>
                    <span className="smiley-value">{item.value}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="navigation">
        <button 
          onClick={handlePrevious}
          disabled={currentPage === 0}
          className="nav-button prev"
        >
          Previous
        </button>
        
        {currentPage === totalPages - 1 ? (
          <button 
            onClick={handleSubmit}
            disabled={!isAllComplete() || submitting}
            className="nav-button submit"
          >
            {submitting ? 'Submitting...' : 'Submit Assessment'}
          </button>
        ) : (
          <button 
            onClick={handleNext}
            disabled={!isCurrentPageComplete()}
            className="nav-button next"
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
};

export default CultureAssessment;
