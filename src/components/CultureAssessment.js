import React, { useState, useEffect, useRef } from 'react';
import { ResponsiveRadar } from '@nivo/radar';
import GaugeChart from 'react-gauge-chart';
import { PDFDownloadLink, Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';
import { toPng } from 'html-to-image';
import logoImage from '../Assets/Logo.png';
import { getApiBaseUrl } from '../config/api';
import './CultureAssessment.css';

const CultureAssessment = ({ organizationData }) => {
  const [questions, setQuestions] = useState([]);
  const [maturityStages, setMaturityStages] = useState([]);
  const [maturityStageLoading, setMaturityStageLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0); // 0 = maturity stage question, 1+ = culture questions
  const [responses, setResponses] = useState({});
  const [maturityStage, setMaturityStage] = useState(organizationData?.maturityStage || 'GROWTH');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [result, setResult] = useState(null);
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const [chartImages, setChartImages] = useState({ radar: null, gauges: {} });

  const questionsPerPage = 2;
  const totalPages = Math.ceil(questions.length / questionsPerPage); // Pages for culture questions only
  const previousPageRef = useRef(0);
  const wasAnsweredBeforeRef = useRef(new Set());
  
  useEffect(() => {
    fetchQuestions();
    fetchMaturityStages();
  }, []);

  // Auto-advance to next page when both questions on current page are answered
  useEffect(() => {
    // Only auto-advance if we're on a culture questions page (not page 0) and moving forward
    if (currentPage > 0 && currentPage < totalPages && questions.length > 0) {
      const startIndex = (currentPage - 1) * questionsPerPage;
      const endIndex = startIndex + questionsPerPage;
      const currentQuestions = questions.slice(startIndex, endIndex);
      const allAnswered = currentQuestions.every(q => responses[q.id] !== undefined);
      
      // Check if we're moving forward (not backward)
      const isMovingForward = currentPage > previousPageRef.current;
      // Check if this page was already answered before we arrived
      const pageKey = `page-${currentPage}`;
      const wasAlreadyAnswered = wasAnsweredBeforeRef.current.has(pageKey);
      
      // Only auto-advance if: all answered, moving forward, and wasn't already answered
      if (allAnswered && currentQuestions.length > 0 && isMovingForward && !wasAlreadyAnswered) {
        wasAnsweredBeforeRef.current.add(pageKey);
        // Delay to allow user to see their selection before transitioning
        const timer = setTimeout(() => {
          if (currentPage < totalPages) {
            setCurrentPage(prev => prev + 1);
          }
        }, 1000);
        
        return () => clearTimeout(timer);
      } else if (allAnswered && !wasAlreadyAnswered) {
        // Mark as answered even if we're not auto-advancing
        wasAnsweredBeforeRef.current.add(pageKey);
      }
      
      // Update previous page reference
      previousPageRef.current = currentPage;
    }
  }, [responses, currentPage, totalPages, questions, questionsPerPage]);

  // Capture charts as images when result is available
  useEffect(() => {
    if (completed && result) {
      const captureCharts = async () => {
        try {
          // Wait a bit for charts to fully render
          await new Promise(resolve => setTimeout(resolve, 1500));
          
          // Capture radar chart
          const radarElement = document.getElementById('radar-chart-container');
          if (radarElement) {
            const radarImg = await toPng(radarElement, {
              quality: 1.0,
              pixelRatio: 2,
              backgroundColor: '#ffffff'
            });
            setChartImages(prev => ({ ...prev, radar: radarImg }));
          }

          // Capture each gauge chart
          if (result && result.scores) {
            const gaugeImages = {};
            for (const orientation of Object.keys(result.scores)) {
              const gaugeElement = document.getElementById(`gauge-chart-container-${orientation}`);
              if (gaugeElement) {
                try {
                  const gaugeImg = await toPng(gaugeElement, {
                    quality: 1.0,
                    pixelRatio: 2,
                    backgroundColor: '#ffffff'
                  });
                  gaugeImages[orientation] = gaugeImg;
                } catch (err) {
                  console.warn(`Failed to capture gauge chart for ${orientation}:`, err);
                }
              }
            }
            setChartImages(prev => ({ ...prev, gauges: gaugeImages }));
          }
        } catch (error) {
          console.error('Error capturing charts:', error);
        }
      };

      captureCharts();
    }
  }, [completed, result]);

  const fetchMaturityStages = async () => {
    try {
      const baseUrl = getApiBaseUrl();
      const response = await fetch(`${baseUrl}/api/maturity-stages`);
      const data = await response.json();
      
      if (data.success) {
        setMaturityStages(data.data);
      } else {
        console.error('Error fetching maturity stages:', data.message);
        setMaturityStages(getFallbackStages());
      }
    } catch (error) {
      console.error('Error fetching maturity stages:', error);
      setMaturityStages(getFallbackStages());
    } finally {
      setMaturityStageLoading(false);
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

  const fetchQuestions = async () => {
    try {
      const baseUrl = getApiBaseUrl();
      const response = await fetch(`${baseUrl}/api/culture/questions`);
      const data = await response.json();
      
      if (data.success) {
        setQuestions(data.data);
        // Initialize with empty responses (no default value)
        setResponses({});
      } else {
        console.error('Failed to fetch questions:', data.message);
      }
    } catch (error) {
      console.error('Error fetching questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMaturityStageChange = (stageCode) => {
    setMaturityStage(stageCode);
  };

  const handleScoreChange = (questionId, score) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: score
    }));
  };

  const handleNext = () => {
    // If on maturity stage page (page 0), require maturity stage to be selected
    if (currentPage === 0) {
      if (!maturityStage) {
        alert('Please select your organization type to continue.');
        return;
      }
    }
    
    if (currentPage < totalPages) {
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

      const baseUrl = getApiBaseUrl();
      const response = await fetch(`${baseUrl}/api/culture/results`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId,
          responses: formattedResponses,
          organizationType: maturityStage || organizationData?.maturityStage || 'GROWTH',
          organizationName: organizationData?.organizationName || '',
          industry: organizationData?.industry || '',
          email: organizationData?.email || '',
          companySize: organizationData?.companySize || '',
          role: organizationData?.role || ''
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

  // Helper function to format orientation name with "orientation" suffix
  const formatOrientationName = (orientation) => {
    return `${orientation} orientation`;
  };

  const getCultureHealthLabel = (score) => {
    if (score >= 85) return { label: 'Thriving', interpretation: 'Culture strongly supports strategy and results.', color: '#10b981' };
    if (score >= 70) return { label: 'Healthy', interpretation: 'Solid base, some areas to strengthen.', color: '#3b82f6' };
    if (score >= 55) return { label: 'Emerging', interpretation: 'Mixed culture signals; alignment needed.', color: '#f59e0b' };
    if (score >= 40) return { label: 'At-Risk', interpretation: 'Weak alignment; culture may hinder performance.', color: '#ef4444' };
    return { label: 'Misaligned', interpretation: 'Cultural breakdown; urgent attention required.', color: '#dc2626' };
  };

  const generateInterpretation = (cultureHealth, topStrength, keyImprovement, organizationType) => {
    const strengthText = `${formatOrientationName(topStrength.orientation)} (${Math.round(topStrength.score)}%)`;
    const improvementText = `${formatOrientationName(keyImprovement.orientation)} (${Math.round(keyImprovement.score)}%)`;
    
    const interpretations = {
      'Thriving': `Your organization demonstrates exceptional ${strengthText} capabilities, positioning you well for sustained success. Focus on maintaining this momentum while addressing ${improvementText} to achieve even greater organizational excellence.`,
      'Healthy': `Your organization shows strong ${strengthText} foundations that support your ${organizationType.toLowerCase()} objectives. To reach the next level, prioritize strengthening ${improvementText} through targeted initiatives and leadership focus.`,
      'Emerging': `Your organization has mixed signals with ${strengthText} showing promise but ${improvementText} requiring immediate attention. This suggests a need for clearer alignment and focused development efforts.`,
      'At-Risk': `Your organization faces significant challenges with ${improvementText} critically low, potentially hindering your ${organizationType.toLowerCase()} goals. Immediate intervention in ${improvementText} is essential for organizational health.`,
      'Misaligned': `Your organization requires urgent cultural transformation. While ${strengthText} shows some promise, ${improvementText} indicates fundamental misalignment that threatens organizational viability.`
    };
    
    return interpretations[cultureHealth.label] || interpretations['Healthy'];
  };

  // PDF Document Component
  const PDFDocument = ({ result, cultureHealth, interpretation, chartImages }) => {
    const styles = StyleSheet.create({
      page: {
        flexDirection: 'column',
        backgroundColor: '#ffffff',
        padding: 0,
        fontFamily: 'Helvetica',
      },
      header: {
        backgroundColor: '#9C4DF4',
        padding: 15,
        paddingBottom: 18,
        marginBottom: 0,
      },
      headerContent: {
        alignItems: 'center',
      },
      logoContainer: {
        marginBottom: 8,
        alignItems: 'center',
        backgroundColor: '#ffffff',
        padding: 8,
        borderRadius: 6,
      },
      logo: {
        width: 100,
        height: 'auto',
      },
      title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#ffffff',
        marginBottom: 4,
        textAlign: 'center',
      },
      subtitle: {
        fontSize: 9,
        color: '#ffffff',
        opacity: 0.9,
        marginBottom: 2,
        textAlign: 'center',
      },
      content: {
        padding: 20,
        paddingTop: 18,
      },
      scoreSection: {
        marginBottom: 18,
        alignItems: 'center',
        paddingVertical: 15,
        backgroundColor: '#f9fafb',
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#9C4DF4',
      },
      scoreCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: cultureHealth.color,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
        borderWidth: 2,
        borderColor: '#ffffff',
      },
      scoreText: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#ffffff',
      },
      scoreIndexText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 4,
        textAlign: 'center',
      },
      healthLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#9C4DF4',
        marginBottom: 5,
        textAlign: 'center',
      },
      healthInterpretation: {
        fontSize: 9,
        color: '#6b7280',
        textAlign: 'center',
        paddingHorizontal: 12,
        lineHeight: 1.4,
      },
      insightsSection: {
        marginBottom: 18,
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 10,
      },
      insightCard: {
        width: '48%',
        padding: 12,
        backgroundColor: '#ffffff',
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#e5e7eb',
      },
      insightCardStrength: {
        borderLeftWidth: 3,
        borderLeftColor: '#3D9C9C',
      },
      insightCardOpportunity: {
        borderLeftWidth: 3,
        borderLeftColor: '#9C4DF4',
      },
      insightLabel: {
        fontSize: 8,
        color: '#6b7280',
        marginBottom: 4,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        fontWeight: '600',
      },
      insightTitle: {
        fontSize: 10,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 6,
        lineHeight: 1.3,
      },
      insightScore: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#9C4DF4',
      },
      interpretationSection: {
        marginBottom: 18,
        padding: 14,
        backgroundColor: '#f9fafb',
        borderRadius: 6,
        borderLeftWidth: 3,
        borderLeftColor: '#9C4DF4',
      },
      sectionTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 7,
      },
      interpretationText: {
        fontSize: 9,
        color: '#374151',
        lineHeight: 1.5,
      },
      scoresSection: {
        marginBottom: 15,
        backgroundColor: '#ffffff',
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#9C4DF4',
        padding: 12,
      },
      scoresTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 8,
        paddingBottom: 6,
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
      },
      scoreRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 6,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
      },
      scoreLabel: {
        fontSize: 10,
        color: '#111827',
        fontWeight: '500',
        flex: 1,
      },
      scoreValue: {
        fontSize: 10,
        color: '#9C4DF4',
        fontWeight: 'bold',
        width: 35,
        textAlign: 'right',
      },
      footer: {
        marginTop: 'auto',
        paddingTop: 12,
        paddingHorizontal: 20,
        paddingBottom: 15,
        borderTopWidth: 1,
        borderTopColor: '#e5e7eb',
        backgroundColor: '#f9fafb',
      },
      footerText: {
        fontSize: 8,
        color: '#6b7280',
        textAlign: 'center',
        marginBottom: 2,
      },
      divider: {
        height: 1,
        backgroundColor: '#e5e7eb',
        marginVertical: 15,
      },
      chartSection: {
        marginBottom: 18,
        alignItems: 'center',
      },
      chartTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 10,
        textAlign: 'center',
      },
      chartImage: {
        width: '100%',
        maxWidth: 500,
        height: 'auto',
        marginBottom: 12,
      },
      gaugeGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: 8,
        marginTop: 10,
      },
      gaugeCard: {
        width: '48%',
        marginBottom: 12,
        alignItems: 'center',
      },
      gaugeTitle: {
        fontSize: 9,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 6,
        textAlign: 'center',
      },
      gaugeImage: {
        width: '100%',
        maxWidth: 150,
        height: 'auto',
      },
    });

    return (
      <Document>
        <Page size="A4" style={styles.page}>
          {/* Header with Purple Background */}
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <View style={styles.logoContainer}>
                <Image src={logoImage} style={styles.logo} />
              </View>
              <Text style={styles.title}>Culture Health Assessment Report</Text>
              <Text style={styles.subtitle}>Assessment Completed: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</Text>
              {result.organizationName && (
                <Text style={styles.subtitle}>Organization: {result.organizationName}</Text>
              )}
            </View>
          </View>

          {/* Content Section */}
          <View style={styles.content}>
            {/* Score Card */}
            <View style={styles.scoreSection}>
              <View style={styles.scoreCircle}>
                <Text style={styles.scoreText}>{Math.round(result.cultureIndex)}</Text>
              </View>
              <Text style={styles.scoreIndexText}>Your culture score index is {Math.round(result.cultureIndex)}%</Text>
              <Text style={styles.healthLabel}>Assessment output for your organization is {cultureHealth.label}</Text>
              <Text style={styles.healthInterpretation}>{cultureHealth.interpretation}</Text>
            </View>

            {/* Insights Cards */}
            <View style={styles.insightsSection}>
              <View style={[styles.insightCard, styles.insightCardStrength]}>
                <Text style={styles.insightLabel}>Top Strength</Text>
                <Text style={styles.insightTitle}>{formatOrientationName(result.topStrength.orientation)}</Text>
                <Text style={styles.insightScore}>{Math.round(result.topStrength.score)}%</Text>
              </View>
              <View style={[styles.insightCard, styles.insightCardOpportunity]}>
                <Text style={styles.insightLabel}>Key Opportunity</Text>
                <Text style={styles.insightTitle}>{formatOrientationName(result.keyImprovement.orientation)}</Text>
                <Text style={styles.insightScore}>{Math.round(result.keyImprovement.score)}%</Text>
              </View>
            </View>

            {/* Interpretation */}
            <View style={styles.interpretationSection}>
              <Text style={styles.sectionTitle}>What This Means</Text>
              <Text style={styles.interpretationText}>{interpretation}</Text>
            </View>

            {/* Radar Chart */}
            {chartImages && chartImages.radar && (
              <View style={styles.chartSection}>
                <Text style={styles.chartTitle}>Culture Orientation Breakdown</Text>
                <Image src={chartImages.radar} style={styles.chartImage} />
              </View>
            )}
          </View>

          {/* Footer for first page */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Generated by Culture Health Check Assessment</Text>
            <Text style={styles.footerText}>© {new Date().getFullYear()} Enculture. All rights reserved.</Text>
          </View>
        </Page>

        {/* Second Page - Detailed Scores and Gauge Charts */}
        <Page size="A4" style={styles.page}>
          <View style={styles.content}>
            {/* Detailed Scores */}
            <View style={styles.scoresSection}>
              <Text style={styles.scoresTitle}>Detailed Scores</Text>
              {Object.entries(result.scores).map(([orientation, score]) => (
                <View key={orientation} style={styles.scoreRow}>
                  <Text style={styles.scoreLabel}>{formatOrientationName(orientation)}</Text>
                  <Text style={styles.scoreValue}>{Math.round(score)}%</Text>
                </View>
              ))}
            </View>

            {/* Gauge Charts */}
            {chartImages && chartImages.gauges && Object.keys(chartImages.gauges).length > 0 && (
              <View style={styles.chartSection}>
                <Text style={styles.chartTitle}>Orientation Score Visualization</Text>
                <View style={styles.gaugeGrid}>
                  {Object.entries(result.scores).map(([orientation, score]) => (
                    chartImages.gauges[orientation] && (
                      <View key={orientation} style={styles.gaugeCard}>
                        <Text style={styles.gaugeTitle}>{formatOrientationName(orientation)}</Text>
                        <Image src={chartImages.gauges[orientation]} style={styles.gaugeImage} />
                      </View>
                    )
                  ))}
                </View>
              </View>
            )}
          </View>

          {/* Footer for second page */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Generated by Culture Health Check Assessment</Text>
            <Text style={styles.footerText}>© {new Date().getFullYear()} Enculture. All rights reserved.</Text>
          </View>
        </Page>
      </Document>
    );
  };

  const getCurrentQuestions = () => {
    // Page 0 is maturity stage question, pages 1+ are culture questions
    if (currentPage === 0) return [];
    const startIndex = (currentPage - 1) * questionsPerPage;
    const endIndex = startIndex + questionsPerPage;
    return questions.slice(startIndex, endIndex);
  };

  const isCurrentPageComplete = () => {
    if (currentPage === 0) {
      return !!maturityStage;
    }
    const currentQuestions = getCurrentQuestions();
    return currentQuestions.every(q => responses[q.id] !== undefined);
  };

  const isAllComplete = () => {
    // Check maturity stage is selected
    if (!maturityStage) return false;
    // Check all culture questions are answered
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


  if (completed && result) {
    const cultureHealth = getCultureHealthLabel(Math.round(result.cultureIndex));
    const interpretation = generateInterpretation(cultureHealth, result.topStrength, result.keyImprovement, result.organizationType);
    
    return (
      <div className="culture-assessment">
        <div className="results-container" id="results-container">
          {/* Hero Section */}
          <div className="results-hero">
            <div className="success-icon">✓</div>
            <h1 className="results-title">Assessment Complete!</h1>
            <p className="results-subtitle">Here's your culture health snapshot</p>
            <PDFDownloadLink
              document={<PDFDocument result={result} cultureHealth={cultureHealth} interpretation={interpretation} chartImages={chartImages} />}
              fileName={`Culture_Health_Report_${result.organizationName ? result.organizationName.replace(/\s+/g, '_') : 'CultureAssessment'}_${new Date().toISOString().split('T')[0]}.pdf`}
              className="download-pdf-btn"
            >
              {({ loading }) => (loading ? 'Generating PDF...' : 'Download PDF Report')}
            </PDFDownloadLink>
          </div>

          {/* Main Score Card */}
          <div className="score-card">
            <div className="score-circle-modern" style={{ 
              background: `linear-gradient(135deg, ${cultureHealth.color}, ${cultureHealth.color}dd)`,
              boxShadow: `0 8px 32px ${cultureHealth.color}40`
            }}>
              <span className="score-value-modern">{Math.round(result.cultureIndex)}<span className="score-label-modern">%</span></span>
            </div>
            <div className="culture-health-modern" style={{ color: cultureHealth.color }}>
              <p className="score-index-text">Your culture score index is {Math.round(result.cultureIndex)}%</p>
              <h2 className="health-label">Assessment output for your organization is {cultureHealth.label}</h2>
              <p className="health-interpretation">{cultureHealth.interpretation}</p>
            </div>
          </div>

          {/* Key Insights */}
          <div className="insights-grid">
            <div className="insight-card strength-card">
              <div className="insight-icon strength-icon">1</div>
              <div className="insight-content">
                <span className="insight-label">Top Strength</span>
                <h3 className="insight-title">{formatOrientationName(result.topStrength.orientation)}</h3>
                <div className="insight-score">{Math.round(result.topStrength.score)}%</div>
              </div>
            </div>
            <div className="insight-card improvement-card">
              <div className="insight-icon improvement-icon">2</div>
              <div className="insight-content">
                <span className="insight-label">Key Opportunity</span>
                <h3 className="insight-title">{formatOrientationName(result.keyImprovement.orientation)}</h3>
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
            <div id="radar-chart-container" className="radar-container-modern">
              <ResponsiveRadar
                data={Object.entries(result.scores).map(([orientation, score]) => ({
                  orientation: formatOrientationName(orientation),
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
                    <h4 className="speedometer-title">{formatOrientationName(orientation)}</h4>
                    <div id={`gauge-chart-container-${orientation}`} className="speedometer-container">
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
      {/* Maturity Stage Question (Page 0) */}
      {currentPage === 0 && (
        <>
          {maturityStageLoading ? (
            <div className="loading">
              <div className="spinner"></div>
              <p>Loading organization types...</p>
            </div>
          ) : (
            <div className="question-card maturity-stage-question">
              <div className="question-header">
                <h3>Question 1</h3>
              </div>
              <p className="question-text">Our organization could be best described as:</p>
              
              <div className="maturity-options">
                {maturityStages.map(stage => (
                  <div
                    key={stage.code}
                    className={`maturity-option ${maturityStage === stage.code ? 'selected' : ''}`}
                    onClick={() => handleMaturityStageChange(stage.code)}
                    title={stage.description}
                  >
                    <div className="option-header">
                      <input
                        type="radio"
                        name="maturityStage"
                        value={stage.code}
                        checked={maturityStage === stage.code}
                        onChange={() => handleMaturityStageChange(stage.code)}
                        className="radio-input"
                      />
                      <span className="option-label">{stage.description}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Culture Questions (Pages 1+) */}
      {currentPage > 0 && (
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
                
                <div className="rating-numbers-container">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                    <button
                      key={num}
                      type="button"
                      className={`rating-number ${responses[question.id] === num ? 'selected' : ''}`}
                      onClick={() => handleScoreChange(question.id, num)}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="navigation">
        <button 
          onClick={handlePrevious}
          disabled={currentPage === 0}
          className="nav-button prev"
        >
          Previous
        </button>
        
        {currentPage === totalPages ? (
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
