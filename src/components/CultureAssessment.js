import React, { useState, useEffect } from 'react';
import { ResponsiveRadar } from '@nivo/radar';
import GaugeChart from 'react-gauge-chart';
import { PDFDownloadLink, Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';
import { toPng } from 'html-to-image';
import logoImage from '../Assets/Logo.png';
import { getApiBaseUrl } from '../config/api';
import './CultureAssessment.css';

const CultureAssessment = ({ organizationData }) => {
  const [questions, setQuestions] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [responses, setResponses] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [result, setResult] = useState(null);
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const [chartImages, setChartImages] = useState({ radar: null, gauges: {} });

  const questionsPerPage = 1; // Show 1 question per page
  const totalPages = Math.ceil(questions.length / questionsPerPage);
  
  useEffect(() => {
    fetchQuestions();
  }, []);


  // Capture charts as images when result is available
  // useEffect(() => {
  //   if (completed && result) {
  //     const captureCharts = async () => {
  //       try {
  //         // Wait a bit for charts to fully render
  //         await new Promise(resolve => setTimeout(resolve, 1500));
          
  //         // Capture radar chart
  //         const radarElement = document.getElementById('radar-chart-container');
  //         if (radarElement) {
  //           const radarImg = await toPng(radarElement, {
  //             quality: 1.0,
  //             pixelRatio: 2,
  //             backgroundColor: '#ffffff'
  //           });
  //           setChartImages(prev => ({ ...prev, radar: radarImg }));
  //         }

  //         // Capture each gauge chart
  //         if (result && result.scores) {
  //           const gaugeImages = {};
  //           for (const orientation of Object.keys(result.scores)) {
  //             const gaugeElement = document.getElementById(`gauge-chart-container-${orientation}`);
  //             if (gaugeElement) {
  //               try {
  //                 const gaugeImg = await toPng(gaugeElement, {
  //                   quality: 1.0,
  //                   pixelRatio: 2,
  //                   backgroundColor: '#ffffff'
  //                 });
  //                 gaugeImages[orientation] = gaugeImg;
  //               } catch (err) {
  //                 console.warn(`Failed to capture gauge chart for ${orientation}:`, err);
  //               }
  //             }
  //           }
  //           setChartImages(prev => ({ ...prev, gauges: gaugeImages }));
  //         }
  //       } catch (error) {
  //         console.error('Error capturing charts:', error);
  //       }
  //     };

  //     captureCharts();
  //   }
  // }, [completed, result]);


  const fetchQuestions = async () => {
    try {
      const baseUrl = getApiBaseUrl();
      const response = await fetch(`${baseUrl}/api/questions`);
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
      // Format responses - array of {questionId, label}
      const formattedResponses = Object.entries(responses).map(([questionId, label]) => ({
        questionId: parseInt(questionId),
        label: label  // e.g., "A", "B", "C", "D"
      }));

      // Build submission data with user details + responses
      const submissionData = {
        // User details from organization setup form
        email: organizationData?.email || '',
        organizationName: organizationData?.organizationName || '',
        industry: organizationData?.industry || '',
        companySize: organizationData?.companySize || '',
        role: organizationData?.role || '',
        // Quiz responses
        responses: formattedResponses,
        // Session tracking
        // sessionId,
        // submittedAt: new Date().toISOString()
      };

      // Log data being sent (for debugging)
      console.log('Submitting assessment data:', submissionData);

      const baseUrl = getApiBaseUrl();
      const response = await fetch(`${baseUrl}/api/result`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submissionData),
      });

      const data = await response.json();
      console.log('API Response:', data);
      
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

  // // PDF Document Component
  // const PDFDocument = ({ result, cultureHealth, interpretation, chartImages }) => {
  //   const styles = StyleSheet.create({
  //     page: {
  //       flexDirection: 'column',
  //       backgroundColor: '#ffffff',
  //       padding: 0,
  //       fontFamily: 'Helvetica',
  //     },
  //     header: {
  //       backgroundColor: '#272727',
  //       padding: 15,
  //       paddingBottom: 18,
  //       marginBottom: 0,
  //     },
  //     headerContent: {
  //       alignItems: 'center',
  //     },
  //     logoContainer: {
  //       marginBottom: 8,
  //       alignItems: 'center',
  //       backgroundColor: '#ffffff',
  //       padding: 8,
  //       borderRadius: 6,
  //     },
  //     logo: {
  //       width: 100,
  //       height: 'auto',
  //     },
  //     title: {
  //       fontSize: 18,
  //       fontWeight: 'bold',
  //       color: '#ffffff',
  //       marginBottom: 4,
  //       textAlign: 'center',
  //     },
  //     subtitle: {
  //       fontSize: 9,
  //       color: '#ffffff',
  //       opacity: 0.9,
  //       marginBottom: 2,
  //       textAlign: 'center',
  //     },
  //     content: {
  //       padding: 20,
  //       paddingTop: 18,
  //     },
  //     scoreSection: {
  //       marginBottom: 18,
  //       alignItems: 'center',
  //       paddingVertical: 15,
  //       backgroundColor: '#f9fafb',
  //       borderRadius: 6,
  //       borderWidth: 1,
  //       borderColor: '#272727',
  //     },
  //     scoreCircle: {
  //       width: 80,
  //       height: 80,
  //       borderRadius: 40,
  //       backgroundColor: cultureHealth.color,
  //       justifyContent: 'center',
  //       alignItems: 'center',
  //       marginBottom: 10,
  //       borderWidth: 2,
  //       borderColor: '#ffffff',
  //     },
  //     scoreText: {
  //       fontSize: 28,
  //       fontWeight: 'bold',
  //       color: '#ffffff',
  //     },
  //     scoreIndexText: {
  //       fontSize: 12,
  //       fontWeight: '600',
  //       color: '#111827',
  //       marginBottom: 4,
  //       textAlign: 'center',
  //     },
  //     healthLabel: {
  //       fontSize: 14,
  //       fontWeight: 'bold',
  //       color: '#272727',
  //       marginBottom: 5,
  //       textAlign: 'center',
  //     },
  //     healthInterpretation: {
  //       fontSize: 9,
  //       color: '#6b7280',
  //       textAlign: 'center',
  //       paddingHorizontal: 12,
  //       lineHeight: 1.4,
  //     },
  //     insightsSection: {
  //       marginBottom: 18,
  //       flexDirection: 'row',
  //       justifyContent: 'space-between',
  //       gap: 10,
  //     },
  //     insightCard: {
  //       width: '48%',
  //       padding: 12,
  //       backgroundColor: '#ffffff',
  //       borderRadius: 6,
  //       borderWidth: 1,
  //       borderColor: '#e5e7eb',
  //     },
  //     insightCardStrength: {
  //       borderLeftWidth: 3,
  //       borderLeftColor: '#3D9C9C',
  //     },
  //     insightCardOpportunity: {
  //       borderLeftWidth: 3,
  //       borderLeftColor: '#272727',
  //     },
  //     insightLabel: {
  //       fontSize: 8,
  //       color: '#6b7280',
  //       marginBottom: 4,
  //       textTransform: 'uppercase',
  //       letterSpacing: 0.5,
  //       fontWeight: '600',
  //     },
  //     insightTitle: {
  //       fontSize: 10,
  //       fontWeight: '600',
  //       color: '#111827',
  //       marginBottom: 6,
  //       lineHeight: 1.3,
  //     },
  //     insightScore: {
  //       fontSize: 16,
  //       fontWeight: 'bold',
  //       color: '#272727',
  //     },
  //     interpretationSection: {
  //       marginBottom: 18,
  //       padding: 14,
  //       backgroundColor: '#f9fafb',
  //       borderRadius: 6,
  //       borderLeftWidth: 3,
  //       borderLeftColor: '#272727',
  //     },
  //     sectionTitle: {
  //       fontSize: 12,
  //       fontWeight: 'bold',
  //       color: '#111827',
  //       marginBottom: 7,
  //     },
  //     interpretationText: {
  //       fontSize: 9,
  //       color: '#374151',
  //       lineHeight: 1.5,
  //     },
  //     scoresSection: {
  //       marginBottom: 15,
  //       backgroundColor: '#ffffff',
  //       borderRadius: 6,
  //       borderWidth: 1,
  //       borderColor: '#272727',
  //       padding: 12,
  //     },
  //     scoresTitle: {
  //       fontSize: 12,
  //       fontWeight: 'bold',
  //       color: '#111827',
  //       marginBottom: 8,
  //       paddingBottom: 6,
  //       borderBottomWidth: 1,
  //       borderBottomColor: '#e5e7eb',
  //     },
  //     scoreRow: {
  //       flexDirection: 'row',
  //       justifyContent: 'space-between',
  //       alignItems: 'center',
  //       paddingVertical: 6,
  //       borderBottomWidth: 1,
  //       borderBottomColor: '#f3f4f6',
  //     },
  //     scoreLabel: {
  //       fontSize: 10,
  //       color: '#111827',
  //       fontWeight: '500',
  //       flex: 1,
  //     },
  //     scoreValue: {
  //       fontSize: 10,
  //       color: '#272727',
  //       fontWeight: 'bold',
  //       width: 35,
  //       textAlign: 'right',
  //     },
  //     footer: {
  //       marginTop: 'auto',
  //       paddingTop: 12,
  //       paddingHorizontal: 20,
  //       paddingBottom: 15,
  //       borderTopWidth: 1,
  //       borderTopColor: '#e5e7eb',
  //       backgroundColor: '#f9fafb',
  //     },
  //     footerText: {
  //       fontSize: 8,
  //       color: '#6b7280',
  //       textAlign: 'center',
  //       marginBottom: 2,
  //     },
  //     divider: {
  //       height: 1,
  //       backgroundColor: '#e5e7eb',
  //       marginVertical: 15,
  //     },
  //     chartSection: {
  //       marginBottom: 18,
  //       alignItems: 'center',
  //     },
  //     chartTitle: {
  //       fontSize: 12,
  //       fontWeight: 'bold',
  //       color: '#111827',
  //       marginBottom: 10,
  //       textAlign: 'center',
  //     },
  //     chartImage: {
  //       width: '100%',
  //       maxWidth: 500,
  //       height: 'auto',
  //       marginBottom: 12,
  //     },
  //     gaugeGrid: {
  //       flexDirection: 'row',
  //       flexWrap: 'wrap',
  //       justifyContent: 'space-between',
  //       gap: 8,
  //       marginTop: 10,
  //     },
  //     gaugeCard: {
  //       width: '48%',
  //       marginBottom: 12,
  //       alignItems: 'center',
  //     },
  //     gaugeTitle: {
  //       fontSize: 9,
  //       fontWeight: '600',
  //       color: '#111827',
  //       marginBottom: 6,
  //       textAlign: 'center',
  //     },
  //     gaugeImage: {
  //       width: '100%',
  //       maxWidth: 150,
  //       height: 'auto',
  //     },
  //     toxicitySection: {
  //       marginBottom: 15,
  //       backgroundColor: '#fef2f2',
  //       borderRadius: 6,
  //       borderWidth: 1,
  //       borderColor: '#fecaca',
  //       padding: 12,
  //     },
  //     toxicityTitle: {
  //       fontSize: 12,
  //       fontWeight: 'bold',
  //       color: '#dc2626',
  //       marginBottom: 8,
  //       paddingBottom: 6,
  //       borderBottomWidth: 1,
  //       borderBottomColor: '#fecaca',
  //     },
  //     toxicityDescription: {
  //       fontSize: 8,
  //       color: '#6b7280',
  //       marginBottom: 10,
  //       lineHeight: 1.4,
  //     },
  //     toxicityIndexCard: {
  //       backgroundColor: '#ffffff',
  //       borderRadius: 6,
  //       padding: 12,
  //       marginBottom: 10,
  //       alignItems: 'center',
  //       borderWidth: 1,
  //       borderColor: '#fecaca',
  //     },
  //     toxicityIndexLabel: {
  //       fontSize: 10,
  //       fontWeight: '600',
  //       color: '#111827',
  //       marginBottom: 6,
  //     },
  //     toxicityIndexValue: {
  //       fontSize: 28,
  //       fontWeight: 'bold',
  //       color: '#dc2626',
  //       marginBottom: 4,
  //     },
  //     toxicityIndexSubtitle: {
  //       fontSize: 8,
  //       color: '#6b7280',
  //     },
  //     toxicityRow: {
  //       flexDirection: 'row',
  //       justifyContent: 'space-between',
  //       alignItems: 'center',
  //       paddingVertical: 6,
  //       borderBottomWidth: 1,
  //       borderBottomColor: '#fef2f2',
  //     },
  //     toxicityLabel: {
  //       fontSize: 10,
  //       color: '#111827',
  //       fontWeight: '500',
  //       flex: 1,
  //     },
  //     toxicityValue: {
  //       fontSize: 10,
  //       color: '#dc2626',
  //       fontWeight: 'bold',
  //       width: 35,
  //       textAlign: 'right',
  //     },
  //     dualIndexSection: {
  //       flexDirection: 'row',
  //       justifyContent: 'space-between',
  //       gap: 12,
  //       marginBottom: 18,
  //     },
  //     indexCard: {
  //       flex: 1,
  //       backgroundColor: '#f9fafb',
  //       borderRadius: 8,
  //       padding: 16,
  //       alignItems: 'center',
  //       borderWidth: 2,
  //     },
  //     healthIndexCard: {
  //       borderColor: '#272727',
  //     },
  //     toxicityIndexCardPDF: {
  //       borderColor: '#dc2626',
  //       backgroundColor: '#fef2f2',
  //     },
  //     indexCardTitle: {
  //       fontSize: 11,
  //       fontWeight: 'bold',
  //       color: '#111827',
  //       marginBottom: 12,
  //       textAlign: 'center',
  //     },
  //     indexCircle: {
  //       width: 70,
  //       height: 70,
  //       borderRadius: 35,
  //       justifyContent: 'center',
  //       alignItems: 'center',
  //       marginBottom: 10,
  //       borderWidth: 3,
  //       borderColor: '#ffffff',
  //     },
  //     healthIndexCircle: {
  //       backgroundColor: '#272727',
  //     },
  //     toxicityIndexCircle: {
  //       backgroundColor: '#dc2626',
  //     },
  //     indexValue: {
  //       fontSize: 22,
  //       fontWeight: 'bold',
  //       color: '#ffffff',
  //     },
  //     indexSmallLabel: {
  //       fontSize: 10,
  //       fontWeight: '600',
  //       color: '#ffffff',
  //     },
  //     indexStatus: {
  //       fontSize: 10,
  //       fontWeight: 'bold',
  //       marginBottom: 4,
  //       textAlign: 'center',
  //     },
  //     healthStatus: {
  //       color: '#272727',
  //     },
  //     toxicityStatus: {
  //       color: '#dc2626',
  //     },
  //     indexDescription: {
  //       fontSize: 8,
  //       color: '#6b7280',
  //       textAlign: 'center',
  //       lineHeight: 1.3,
  //     },
  //     narrativeSectionPDF: {
  //       marginBottom: 15,
  //       padding: 12,
  //       backgroundColor: '#f9fafb',
  //       borderRadius: 6,
  //       borderWidth: 1,
  //       borderColor: '#272727',
  //     },
  //     narrativeTitlePDF: {
  //       fontSize: 12,
  //       fontWeight: 'bold',
  //       color: '#111827',
  //       marginBottom: 8,
  //       paddingBottom: 6,
  //       borderBottomWidth: 1,
  //       borderBottomColor: '#e5e7eb',
  //     },
  //     narrativeSummaryPDF: {
  //       fontSize: 10,
  //       fontWeight: '600',
  //       color: '#111827',
  //       marginBottom: 8,
  //       lineHeight: 1.4,
  //     },
  //     narrativeDetailPDF: {
  //       marginBottom: 8,
  //     },
  //     narrativeLabelPDF: {
  //       fontSize: 8,
  //       fontWeight: 'bold',
  //       color: '#6b7280',
  //       marginBottom: 3,
  //       textTransform: 'uppercase',
  //     },
  //     narrativeTextPDF: {
  //       fontSize: 9,
  //       color: '#374151',
  //       lineHeight: 1.4,
  //     },
  //     narrativeActionPDF: {
  //       fontSize: 9,
  //       color: '#111827',
  //       marginLeft: 8,
  //       marginBottom: 3,
  //       lineHeight: 1.4,
  //     },
  //     orientationNarrativePDF: {
  //       marginBottom: 12,
  //       padding: 10,
  //       backgroundColor: '#f9fafb',
  //       borderRadius: 6,
  //       borderLeftWidth: 3,
  //       borderLeftColor: '#3b82f6',
  //     },
  //     orientationTitlePDF: {
  //       fontSize: 11,
  //       fontWeight: 'bold',
  //       color: '#111827',
  //       marginBottom: 5,
  //     },
  //     orientationMeaningPDF: {
  //       fontSize: 9,
  //       color: '#374151',
  //       marginBottom: 6,
  //       lineHeight: 1.3,
  //     },
  //     signalBadgePDF: {
  //       backgroundColor: '#dbeafe',
  //       padding: 4,
  //       paddingHorizontal: 8,
  //       borderRadius: 4,
  //       marginRight: 4,
  //       marginBottom: 4,
  //     },
  //     signalTextPDF: {
  //       fontSize: 8,
  //       color: '#1e40af',
  //       fontWeight: '500',
  //     },
  //     contextModifierPDF: {
  //       fontSize: 9,
  //       color: '#111827',
  //       marginLeft: 8,
  //       marginBottom: 4,
  //       padding: 6,
  //       backgroundColor: '#fffbeb',
  //       borderLeftWidth: 2,
  //       borderLeftColor: '#f59e0b',
  //       borderRadius: 4,
  //       lineHeight: 1.4,
  //     },
  //     edgeCaseNotePDF: {
  //       fontSize: 9,
  //       fontWeight: '600',
  //       color: '#dc2626',
  //       marginLeft: 8,
  //       marginBottom: 4,
  //       padding: 6,
  //       backgroundColor: '#fef2f2',
  //       borderLeftWidth: 2,
  //       borderLeftColor: '#ef4444',
  //       borderRadius: 4,
  //       lineHeight: 1.4,
  //     },
  //     interpretationTableSection: {
  //       marginBottom: 15,
  //       backgroundColor: '#f9fafb',
  //       borderRadius: 8,
  //       padding: 12,
  //       borderWidth: 2,
  //     },
  //     healthInterpretationTable: {
  //       borderColor: '#272727',
  //     },
  //     toxicityInterpretationTable: {
  //       borderColor: '#dc2626',
  //       backgroundColor: '#fef2f2',
  //     },
  //     interpretationTableTitle: {
  //       fontSize: 11,
  //       fontWeight: 'bold',
  //       color: '#111827',
  //       marginBottom: 10,
  //       paddingBottom: 6,
  //       borderBottomWidth: 1,
  //       borderBottomColor: '#e5e7eb',
  //     },
  //     interpretationTableHeader: {
  //       flexDirection: 'row',
  //       justifyContent: 'space-between',
  //       alignItems: 'center',
  //       marginBottom: 10,
  //       paddingBottom: 8,
  //       borderBottomWidth: 1,
  //       borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  //     },
  //     interpretationRange: {
  //       fontSize: 9,
  //       fontWeight: '600',
  //       color: '#6b7280',
  //       backgroundColor: 'rgba(0, 0, 0, 0.05)',
  //       padding: 3,
  //       paddingHorizontal: 8,
  //       borderRadius: 4,
  //     },
  //     interpretationCategory: {
  //       fontSize: 10,
  //       fontWeight: 'bold',
  //     },
  //     interpretationRow: {
  //       marginBottom: 8,
  //     },
  //     interpretationLabel: {
  //       fontSize: 8,
  //       fontWeight: '600',
  //       color: '#374151',
  //       marginBottom: 3,
  //       textTransform: 'uppercase',
  //       letterSpacing: 0.3,
  //     },
  //     interpretationText: {
  //       fontSize: 9,
  //       color: '#111827',
  //       lineHeight: 1.4,
  //     },
  //   });

  //   return (
  //     <Document>
  //       <Page size="A4" style={styles.page}>
  //         {/* Header with Purple Background */}
  //         <View style={styles.header}>
  //           <View style={styles.headerContent}>
  //             <View style={styles.logoContainer}>
  //               <Image src={logoImage} style={styles.logo} />
  //             </View>
  //             <Text style={styles.title}>Culture Health Assessment Report</Text>
  //             <Text style={styles.subtitle}>Assessment Completed: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</Text>
  //             {result.organizationName && (
  //               <Text style={styles.subtitle}>Organization: {result.organizationName}</Text>
  //             )}
  //           </View>
  //         </View>

  //         {/* Content Section */}
  //         <View style={styles.content}>
  //           {/* Dual Index Cards - Health and Toxicity Side by Side */}
  //           <View style={styles.dualIndexSection}>
  //             {/* Culture Health Index Card */}
  //             <View style={[styles.indexCard, styles.healthIndexCard]}>
  //               <Text style={styles.indexCardTitle}>Culture Health Index</Text>
  //               <View style={[styles.indexCircle, styles.healthIndexCircle]}>
  //                 <Text style={styles.indexValue}>{Math.round(result.cultureIndex)}</Text>
  //                 <Text style={styles.indexSmallLabel}>%</Text>
  //               </View>
  //               <Text style={[styles.indexStatus, styles.healthStatus]}>{cultureHealth.label}</Text>
  //               <Text style={styles.indexDescription}>{cultureHealth.interpretation}</Text>
  //             </View>

  //             {/* Culture Toxicity Index Card */}
  //             {result.toxicityData && (
  //               <View style={[styles.indexCard, styles.toxicityIndexCardPDF]}>
  //                 <Text style={styles.indexCardTitle}>Culture Toxicity Index</Text>
  //                 <View style={[styles.indexCircle, styles.toxicityIndexCircle]}>
  //                   <Text style={styles.indexValue}>{Math.round(result.toxicityData.cultureToxicityIndex * 10)}</Text>
  //                   <Text style={styles.indexSmallLabel}>%</Text>
  //                 </View>
  //                 <Text style={[styles.indexStatus, styles.toxicityStatus]}>
  //                   {result.toxicityData.cultureToxicityIndex <= 3 ? 'Low Toxicity' : 
  //                    result.toxicityData.cultureToxicityIndex <= 6 ? 'Moderate Toxicity' : 
  //                    'High Toxicity'}
  //                 </Text>
  //                 <Text style={styles.indexDescription}>Lower toxicity indicates healthier culture</Text>
  //               </View>
  //             )}
  //           </View>

  //           {/* Interpretation Tables */}
  //           {result.cultureHealthDetails && (
  //             <View style={[styles.interpretationTableSection, styles.healthInterpretationTable]}>
  //               <Text style={styles.interpretationTableTitle}>Culture Health Index (CHI) Interpretation</Text>
  //               <View style={styles.interpretationTableHeader}>
  //                 <Text style={styles.interpretationRange}>{result.cultureHealthDetails.range}</Text>
  //                 <Text style={[styles.interpretationCategory, { color: result.cultureHealthDetails.color }]}>
  //                   {result.cultureHealthDetails.category}
  //                 </Text>
  //               </View>
  //               <View style={styles.interpretationRow}>
  //                 <Text style={styles.interpretationLabel}>Meaning:</Text>
  //                 <Text style={styles.interpretationText}>{result.cultureHealthDetails.meaning}</Text>
  //               </View>
  //               <View style={styles.interpretationRow}>
  //                 <Text style={styles.interpretationLabel}>Focus:</Text>
  //                 <Text style={styles.interpretationText}>{result.cultureHealthDetails.focus}</Text>
  //               </View>
  //             </View>
  //           )}

  //           {result.toxicityData?.toxicityDetails && (
  //             <View style={[styles.interpretationTableSection, styles.toxicityInterpretationTable]}>
  //               <Text style={styles.interpretationTableTitle}>Culture Toxicity Index (CTI) Interpretation</Text>
  //               <View style={styles.interpretationTableHeader}>
  //                 <Text style={styles.interpretationRange}>{result.toxicityData.toxicityDetails.range}</Text>
  //                 <Text style={[styles.interpretationCategory, { color: result.toxicityData.toxicityDetails.color }]}>
  //                   {result.toxicityData.toxicityDetails.category}
  //                 </Text>
  //               </View>
  //               <View style={styles.interpretationRow}>
  //                 <Text style={styles.interpretationLabel}>Meaning:</Text>
  //                 <Text style={styles.interpretationText}>{result.toxicityData.toxicityDetails.meaning}</Text>
  //               </View>
  //               <View style={styles.interpretationRow}>
  //                 <Text style={styles.interpretationLabel}>Focus:</Text>
  //                 <Text style={styles.interpretationText}>{result.toxicityData.toxicityDetails.focus}</Text>
  //               </View>
  //             </View>
  //           )}

  //           {/* Insights Cards */}
  //           <View style={styles.insightsSection}>
  //             <View style={[styles.insightCard, styles.insightCardStrength]}>
  //               <Text style={styles.insightLabel}>Top Strength</Text>
  //               <Text style={styles.insightTitle}>{formatOrientationName(result.topStrength.orientation)}</Text>
  //               <Text style={styles.insightScore}>{Math.round(result.topStrength.score)}%</Text>
  //             </View>
  //             <View style={[styles.insightCard, styles.insightCardOpportunity]}>
  //               <Text style={styles.insightLabel}>Key Opportunity</Text>
  //               <Text style={styles.insightTitle}>{formatOrientationName(result.keyImprovement.orientation)}</Text>
  //               <Text style={styles.insightScore}>{Math.round(result.keyImprovement.score)}%</Text>
  //             </View>
  //           </View>

  //           {/* Interpretation */}
  //           <View style={styles.interpretationSection}>
  //             <Text style={styles.sectionTitle}>What This Means</Text>
  //             <Text style={styles.interpretationText}>{interpretation}</Text>
  //           </View>

  //           {/* Radar Chart */}
  //           {chartImages && chartImages.radar && (
  //             <View style={styles.chartSection}>
  //               <Text style={styles.chartTitle}>Culture Orientation Breakdown</Text>
  //               <Image src={chartImages.radar} style={styles.chartImage} />
  //             </View>
  //           )}
  //         </View>

  //         {/* Footer for first page */}
  //         <View style={styles.footer}>
  //           <Text style={styles.footerText}>Generated by Culture Health Check Assessment</Text>
  //           <Text style={styles.footerText}>© {new Date().getFullYear()} Enculture. All rights reserved.</Text>
  //         </View>
  //       </Page>

  //       {/* Second Page - Detailed Scores and Gauge Charts */}
  //       <Page size="A4" style={styles.page}>
  //         <View style={styles.content}>
  //           {/* Detailed Scores */}
  //           <View style={styles.scoresSection}>
  //             <Text style={styles.scoresTitle}>Detailed Scores</Text>
  //             {Object.entries(result.scores).map(([orientation, score]) => (
  //               <View key={orientation} style={styles.scoreRow}>
  //                 <Text style={styles.scoreLabel}>{formatOrientationName(orientation)}</Text>
  //                 <Text style={styles.scoreValue}>{Math.round(score)}%</Text>
  //               </View>
  //             ))}
  //           </View>

  //           {/* Gauge Charts */}
  //           {chartImages && chartImages.gauges && Object.keys(chartImages.gauges).length > 0 && (
  //             <View style={styles.chartSection}>
  //               <Text style={styles.chartTitle}>Orientation Score Visualization</Text>
  //               <View style={styles.gaugeGrid}>
  //                 {Object.entries(result.scores).map(([orientation, score]) => (
  //                   chartImages.gauges[orientation] && (
  //                     <View key={orientation} style={styles.gaugeCard}>
  //                       <Text style={styles.gaugeTitle}>{formatOrientationName(orientation)}</Text>
  //                       <Image src={chartImages.gauges[orientation]} style={styles.gaugeImage} />
  //                     </View>
  //                   )
  //                 ))}
  //               </View>
  //             </View>
  //           )}

  //           {/* Toxicity Analysis */}
  //           {result.toxicityData && (
  //             <View style={styles.toxicitySection}>
  //               <Text style={styles.toxicityTitle}>Culture Toxicity Analysis</Text>
  //               <Text style={styles.toxicityDescription}>
  //                 Toxicity measures the gap between ideal (10) and actual ratings. Lower toxicity indicates healthier culture.
  //               </Text>
                
  //               {/* Culture Toxicity Index */}
  //               <View style={styles.toxicityIndexCard}>
  //                 <Text style={styles.toxicityIndexLabel}>Culture Toxicity Index</Text>
  //                 <Text style={styles.toxicityIndexValue}>
  //                   {Math.round(result.toxicityData.cultureToxicityIndex * 10)}%
  //                 </Text>
  //                 <Text style={styles.toxicityIndexSubtitle}>Lower is healthier</Text>
  //               </View>

  //               {/* Orientation Toxicity Scores */}
  //               <View style={{ marginTop: 10 }}>
  //                 <Text style={[styles.sectionTitle, { marginBottom: 6 }]}>Toxicity by Orientation</Text>
  //                 {Object.entries(result.toxicityData.orientationToxicities).map(([orientation, toxicity]) => (
  //                   <View key={orientation} style={styles.toxicityRow}>
  //                     <Text style={styles.toxicityLabel}>{formatOrientationName(orientation)}</Text>
  //                     <Text style={styles.toxicityValue}>{Math.round(toxicity * 10)}%</Text>
  //                   </View>
  //                 ))}
  //               </View>
  //             </View>
  //           )}
  //         </View>

  //         {/* Footer for second page */}
  //         <View style={styles.footer}>
  //           <Text style={styles.footerText}>Generated by Culture Health Check Assessment</Text>
  //           <Text style={styles.footerText}>© {new Date().getFullYear()} Enculture. All rights reserved.</Text>
  //         </View>
  //       </Page>

  //       {/* Page 3: Key Insights - matching UI layout */}
  //       <Page size="A4" style={styles.page}>
  //         <View style={styles.content}>
  //           {/* Key Insights Header */}
  //           <Text style={[styles.sectionTitle, { marginBottom: 15, fontSize: 14 }]}>Key Insights</Text>
            
  //           {/* Insights Grid */}
  //           <View style={styles.insightsSection}>
  //             <View style={[styles.insightCard, styles.insightCardStrength]}>
  //               <Text style={styles.insightLabel}>Top Strength</Text>
  //               <Text style={styles.insightTitle}>{formatOrientationName(result.topStrength.orientation)}</Text>
  //               <Text style={styles.insightScore}>{Math.round(result.topStrength.score)}%</Text>
  //             </View>
  //             <View style={[styles.insightCard, styles.insightCardOpportunity]}>
  //               <Text style={styles.insightLabel}>Key Opportunity</Text>
  //               <Text style={styles.insightTitle}>{formatOrientationName(result.keyImprovement.orientation)}</Text>
  //               <Text style={styles.insightScore}>{Math.round(result.keyImprovement.score)}%</Text>
  //             </View>
  //           </View>

  //           {/* Comprehensive Narratives - following UI order */}
  //           {result.narratives && (
  //             <>
  //               {/* Culture Health Narrative */}
  //               <View style={styles.narrativeSectionPDF}>
  //                 <Text style={styles.narrativeTitlePDF}>Culture Health Analysis</Text>
  //                 <Text style={styles.narrativeSummaryPDF}>{result.narratives.chi.summary}</Text>
                  
  //                 <View style={styles.narrativeDetailPDF}>
  //                   <Text style={styles.narrativeLabelPDF}>Why It Matters:</Text>
  //                   <Text style={styles.narrativeTextPDF}>{result.narratives.chi.why_it_matters}</Text>
  //                 </View>
                  
  //                 <View style={styles.narrativeDetailPDF}>
  //                   <Text style={styles.narrativeLabelPDF}>Leadership Note:</Text>
  //                   <Text style={styles.narrativeTextPDF}>{result.narratives.chi.leadership_note}</Text>
  //                 </View>
                  
  //                 <View style={styles.narrativeDetailPDF}>
  //                   <Text style={styles.narrativeLabelPDF}>90-Day Actions:</Text>
  //                   {result.narratives.chi.selectedActions.map((action, idx) => (
  //                     <Text key={idx} style={styles.narrativeActionPDF}>✓ {action}</Text>
  //                   ))}
  //                 </View>
  //               </View>

  //               {/* Toxicity Narrative */}
  //               <View style={[styles.narrativeSectionPDF, { backgroundColor: '#fef2f2', borderColor: '#fecaca' }]}>
  //                 <Text style={[styles.narrativeTitlePDF, { color: '#dc2626' }]}>Toxicity Analysis</Text>
  //                 <Text style={styles.narrativeSummaryPDF}>{result.narratives.cti.summary}</Text>
                  
  //                 <View style={styles.narrativeDetailPDF}>
  //                   <Text style={styles.narrativeLabelPDF}>Risk Watch:</Text>
  //                   <Text style={styles.narrativeTextPDF}>{result.narratives.cti.risk_watch}</Text>
  //                 </View>
                  
  //                 <View style={styles.narrativeDetailPDF}>
  //                   <Text style={styles.narrativeLabelPDF}>90-Day Actions:</Text>
  //                   {result.narratives.cti.selectedActions.map((action, idx) => (
  //                     <Text key={idx} style={styles.narrativeActionPDF}>✓ {action}</Text>
  //                   ))}
  //                 </View>
  //               </View>
  //             </>
  //           )}
  //         </View>

  //         {/* Footer */}
  //         <View style={styles.footer}>
  //           <Text style={styles.footerText}>Generated by Culture Health Check Assessment</Text>
  //           <Text style={styles.footerText}>© {new Date().getFullYear()} Enculture. All rights reserved.</Text>
  //         </View>
  //       </Page>

  //       {/* Page 4: Orientation Strengths - matching UI layout */}
  //       {result.narratives && (
  //         <Page size="A4" style={styles.page}>
  //           <View style={styles.content}>
  //             <Text style={[styles.sectionTitle, { marginBottom: 12, fontSize: 14 }]}>Your Cultural Strengths</Text>
  //             {result.narratives.orientations.strengths.map((orient, idx) => (
  //               <View key={idx} style={styles.orientationNarrativePDF}>
  //                 <Text style={styles.orientationTitlePDF}>{orient.name}</Text>
  //                 <Text style={styles.orientationMeaningPDF}>{orient.meaning}</Text>
                  
  //                 <View style={{ marginTop: 6 }}>
  //                   <Text style={styles.narrativeLabelPDF}>Signals:</Text>
  //                   <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>
  //                     {orient.signals.map((signal, sidx) => (
  //                       <View key={sidx} style={styles.signalBadgePDF}>
  //                         <Text style={styles.signalTextPDF}>{signal}</Text>
  //                       </View>
  //                     ))}
  //                   </View>
  //                 </View>
                  
  //                 <View style={{ marginTop: 8 }}>
  //                   <Text style={styles.narrativeLabelPDF}>Actions to Sustain:</Text>
  //                   {orient.selectedActions.map((action, aidx) => (
  //                     <Text key={aidx} style={styles.narrativeActionPDF}>→ {action}</Text>
  //                   ))}
  //                 </View>
  //               </View>
  //             ))}
  //           </View>

  //           {/* Footer */}
  //           <View style={styles.footer}>
  //             <Text style={styles.footerText}>Generated by Culture Health Check Assessment</Text>
  //             <Text style={styles.footerText}>© {new Date().getFullYear()} Enculture. All rights reserved.</Text>
  //           </View>
  //         </Page>
  //       )}

  //       {/* Page 5: Focus Areas - matching UI layout */}
  //       {result.narratives && (
  //         <Page size="A4" style={styles.page}>
  //           <View style={styles.content}>
  //             <Text style={[styles.sectionTitle, { marginBottom: 12, fontSize: 14 }]}>Focus Areas for Improvement</Text>
  //             {result.narratives.orientations.focus.map((orient, idx) => (
  //               <View key={idx} style={[styles.orientationNarrativePDF, { backgroundColor: '#fffbeb', borderLeftColor: '#f59e0b' }]}>
  //                 <Text style={styles.orientationTitlePDF}>{orient.name}</Text>
  //                 <Text style={styles.orientationMeaningPDF}>{orient.meaning}</Text>
                  
  //                 <View style={{ marginTop: 6 }}>
  //                   <Text style={styles.narrativeLabelPDF}>Signals:</Text>
  //                   <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>
  //                     {orient.signals.map((signal, sidx) => (
  //                       <View key={sidx} style={[styles.signalBadgePDF, { backgroundColor: '#fef3c7' }]}>
  //                         <Text style={[styles.signalTextPDF, { color: '#92400e' }]}>{signal}</Text>
  //                       </View>
  //                     ))}
  //                   </View>
  //                 </View>
                  
  //                 <View style={{ marginTop: 8 }}>
  //                   <Text style={styles.narrativeLabelPDF}>Actions to Improve:</Text>
  //                   {orient.selectedActions.map((action, aidx) => (
  //                     <Text key={aidx} style={styles.narrativeActionPDF}>→ {action}</Text>
  //                   ))}
  //                 </View>
  //               </View>
  //             ))}

  //             {/* Context Modifiers */}
  //             {result.narratives.contextModifiers && result.narratives.contextModifiers.length > 0 && (
  //               <View style={{ marginTop: 15 }}>
  //                 <Text style={[styles.sectionTitle, { marginBottom: 8, fontSize: 12 }]}>Context-Specific Guidance</Text>
  //                 {result.narratives.contextModifiers.map((modifier, idx) => (
  //                   <Text key={idx} style={styles.contextModifierPDF}>• {modifier}</Text>
  //                 ))}
  //               </View>
  //             )}

  //             {/* Edge Case Notes */}
  //             {result.narratives.edgeCaseNotes && result.narratives.edgeCaseNotes.length > 0 && (
  //               <View style={{ marginTop: 15 }}>
  //                 <Text style={[styles.sectionTitle, { marginBottom: 8, fontSize: 12, color: '#dc2626' }]}>Important Notes</Text>
  //                 {result.narratives.edgeCaseNotes.map((note, idx) => (
  //                   <Text key={idx} style={styles.edgeCaseNotePDF}>⚠ {note}</Text>
  //                 ))}
  //               </View>
  //             )}
  //           </View>

  //           {/* Footer */}
  //           <View style={styles.footer}>
  //             <Text style={styles.footerText}>Generated by Culture Health Check Assessment</Text>
  //             <Text style={styles.footerText}>© {new Date().getFullYear()} Enculture. All rights reserved.</Text>
  //           </View>
  //         </Page>
  //       )}
  //     </Document>
  //   );
  // };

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

  // Show result after submission
  if (completed && result) {
    return (
      <div className="culture-assessment">
        <div style={{
          maxWidth: '600px',
          margin: '0 auto',
          padding: '48px 32px',
          background: 'linear-gradient(135deg, #ffffff 0%, #f8fafb 100%)',
          borderRadius: '24px',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
          textAlign: 'center'
        }}>
          {/* Success Badge */}
          <div style={{
            width: '64px',
            height: '64px',
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '32px',
            color: 'white',
            margin: '0 auto 24px',
            boxShadow: '0 8px 24px rgba(16, 185, 129, 0.3)'
          }}>✓</div>

          {/* Archetype Name */}
          <h1 style={{
            fontSize: '2rem',
            fontWeight: '800',
            color: '#272727',
            margin: '0 0 8px',
            textTransform: 'uppercase'
          }}>{result.result?.name || result.archetype}</h1>

          {/* Subtitle */}
          <p style={{
            fontSize: '1.1rem',
            color: '#6b7280',
            margin: '0 0 24px',
            fontStyle: 'italic'
          }}>{result.result?.subtitle}</p>

          {/* Description */}
          <div style={{
            padding: '20px',
            background: 'rgba(39, 39, 39, 0.03)',
            borderRadius: '12px',
            marginBottom: '24px'
          }}>
            <p style={{
              fontSize: '1rem',
              lineHeight: '1.7',
              color: '#374151',
              margin: '0'
            }}>{result.result?.description}</p>
          </div>

          {/* Scores */}
          {result.scores && (
            <div style={{ marginBottom: '24px', textAlign: 'left' }}>
              <h3 style={{
                fontSize: '0.9rem',
                fontWeight: '600',
                color: '#6b7280',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: '16px',
                textAlign: 'center'
              }}>Your Scores</h3>
              
              {Object.entries(result.scores).map(([key, value]) => (
                <div key={key} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  marginBottom: '8px',
                  background: key === result.archetype ? 'rgba(39, 39, 39, 0.08)' : '#f9fafb',
                  borderRadius: '8px',
                  border: key === result.archetype ? '2px solid #272727' : '1px solid #e5e7eb'
                }}>
                  <span style={{ fontWeight: '600', color: '#374151', minWidth: '80px' }}>{key}</span>
                  <div style={{ flex: 1, height: '6px', background: '#e5e7eb', borderRadius: '3px' }}>
                    <div style={{
                      height: '100%',
                      width: `${(value / 10) * 100}%`,
                      background: 'linear-gradient(90deg, #272727, #444444)',
                      borderRadius: '3px'
                    }}></div>
                  </div>
                  <span style={{ fontWeight: '700', color: '#272727', minWidth: '24px' }}>{value}</span>
                </div>
              ))}
            </div>
          )}

          {/* Email */}
          <p style={{
            fontSize: '0.9rem',
            color: '#6b7280',
            margin: '0',
            paddingTop: '16px',
            borderTop: '1px solid rgba(39, 39, 39, 0.1)'
          }}>
            Results sent to: <strong style={{ color: '#272727' }}>{result.email}</strong>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="culture-assessment">
      {/* Progress Bar */}
      {questions.length > 0 && (
        <div className="progress-section" style={{ marginBottom: '24px' }}>
          <div className="progress-info" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px', color: '#666' }}>
            <span>Question {currentPage + 1} of {questions.length}</span>
            <span>{Math.round(((currentPage + 1) / questions.length) * 100)}% Complete</span>
          </div>
          <div className="progress-bar" style={{ height: '8px', background: '#e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
            <div className="progress-fill" style={{ height: '100%', background: 'var(--color-primary)', borderRadius: '4px', transition: 'width 0.3s', width: `${((currentPage + 1) / questions.length) * 100}%` }}></div>
          </div>
        </div>
      )}

      {/* Questions */}
      <div className="questions-container">
        {getCurrentQuestions().map((question) => (
          <div key={question.id} className="question-card">
            <div className="question-header">
              <h3>Q{currentPage + 1}</h3>
            </div>
            
            <p className="question-text">{question.question || question.text}</p>
            
            {/* Multiple Choice Options */}
            {question.options && question.options.length > 0 && (
              <div className="maturity-options">
                {question.options.map((option, index) => {
                  // Handle both object format {label, value} and string format
                  const optionLabel = typeof option === 'object' ? option.label : String.fromCharCode(65 + index);
                  const optionValue = typeof option === 'object' ? option.value : option;
                  
                  return (
                    <div
                      key={index}
                      className={`maturity-option ${responses[question.id] === optionLabel ? 'selected' : ''}`}
                      onClick={() => handleScoreChange(question.id, optionLabel)}
                    >
                      <div className="option-header">
                        <input
                          type="radio"
                          name={`question-${question.id}`}
                          value={optionLabel}
                          checked={responses[question.id] === optionLabel}
                          onChange={() => handleScoreChange(question.id, optionLabel)}
                          className="radio-input"
                        />
                        <span className="option-label">{optionLabel}) &nbsp; {optionValue} </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="navigation" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px', gap: '16px' }}>
        <button 
          onClick={handlePrevious}
          disabled={currentPage === 0}
          style={{
            padding: '14px 28px',
            borderRadius: '10px',
            fontSize: '15px',
            fontWeight: '600',
            cursor: currentPage === 0 ? 'not-allowed' : 'pointer',
            border: '2px solid #272727',
            background: 'white',
            color: '#272727',
            opacity: currentPage === 0 ? 0.4 : 1,
            transition: 'all 0.2s ease'
          }}
        >
          ← Previous
        </button>
        
        {currentPage === totalPages - 1 ? (
          <button 
            onClick={handleSubmit}
            disabled={!isAllComplete() || submitting}
            style={{
              padding: '14px 28px',
              borderRadius: '10px',
              fontSize: '15px',
              fontWeight: '600',
              cursor: (!isAllComplete() || submitting) ? 'not-allowed' : 'pointer',
              border: 'none',
              background: '#E85A25',
              color: 'white',
              opacity: (!isAllComplete() || submitting) ? 0.4 : 1,
              transition: 'all 0.2s ease'
            }}
          >
            {submitting ? 'Submitting...' : 'Submit Assessment'}
          </button>
        ) : (
          <button 
            onClick={handleNext}
            disabled={!isCurrentPageComplete()}
            style={{
              padding: '14px 28px',
              borderRadius: '10px',
              fontSize: '15px',
              fontWeight: '600',
              cursor: !isCurrentPageComplete() ? 'not-allowed' : 'pointer',
              border: 'none',
              background: '#272727',
              color: 'white',
              opacity: !isCurrentPageComplete() ? 0.4 : 1,
              transition: 'all 0.2s ease'
            }}
          >
            Next →
          </button>
        )}
      </div>
    </div>
  );
};

export default CultureAssessment;
