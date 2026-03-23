import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Dialog from '@radix-ui/react-dialog';
import {
  Search,
  Filter,
  User,
  FileText,
  Download,
  Eye,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Target,
  X
} from 'lucide-react';
import { assessmentTypes } from '../../data/mockData';
import { 
  aoioScoringCriteria, 
  getBandFromScore, 
  getBandLabel, 
  m3mAoioScores 
} from '../../data/m3mData';

function WorkshopReportsTab({ workshop, invitations, assessmentData = [] }) {
  const [activeAssessment, setActiveAssessment] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedAttempt, setSelectedAttempt] = useState(null);

  // Get unique assessments from the data
  const workshopAssessments = [];
  const seenAssessments = new Set();
  assessmentData.forEach(item => {
    const assessment = item.assessmentVersionId?.assessmentId;
    if (assessment && !seenAssessments.has(assessment._id)) {
      seenAssessments.add(assessment._id);
      workshopAssessments.push({
        id: assessment._id,
        name: assessment.name,
        code: assessment.code
      });
    }
  });

  // Filter assessment data based on search, status, and assessment type
  const filteredAttempts = assessmentData.filter(item => {
    const candidate = item.workshopCandidateId?.candidateId;
    const candidateName = candidate?.name || '';
    const candidateEmail = candidate?.email || '';
    const assessmentId = item.assessmentVersionId?.assessmentId?._id;
    const matchesAssessment = activeAssessment === 'all' || assessmentId === activeAssessment;
    const matchesSearch = candidateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candidateEmail.toLowerCase().includes(searchQuery.toLowerCase());
    const normalizedStatus = (item.status || '').toLowerCase();
    const matchesStatus = statusFilter === 'all' || normalizedStatus === statusFilter;
    return matchesAssessment && matchesSearch && matchesStatus;
  }).sort((a, b) => {
    const nameA = (a.workshopCandidateId?.candidateId?.name || '').toLowerCase();
    const nameB = (b.workshopCandidateId?.candidateId?.name || '').toLowerCase();
    return nameA.localeCompare(nameB);
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': 
      case 'COMPLETED': return 'green';
      case 'in_progress': 
      case 'IN_PROGRESS': return 'blue';
      case 'started': 
      case 'INVITED':
      case 'invited': return 'purple';
      case 'abandoned': 
      case 'NOT_INVITED':
      case 'not_invited': return 'yellow';
      default: return 'neutral';
    }
  };

  const getBandColor = (band) => {
    if (!band) return 'neutral';
    const bandLower = band.toLowerCase();
    if (bandLower.includes('very high') || bandLower.includes('exceptional')) return 'green';
    if (bandLower.includes('high') || bandLower.includes('strong')) return 'blue';
    if (bandLower.includes('medium')) return 'yellow';
    if (bandLower.includes('low') || bandLower.includes('foundational')) return 'red';
    return 'neutral';
  };

  const handleViewDetails = (attempt) => {
    setSelectedAttempt(attempt);
    setShowDetailModal(true);
  };

  const handleDownloadReport = (attempt) => {
    console.log('Downloading report for:', attempt.id);
  };

  return (
    <div className="workshop-reports-tab">
      {/* Assessment Sub-tabs */}
      <div className="assessment-subtabs">
        <motion.button
          className={`subtab-button ${activeAssessment === 'all' ? 'subtab-button-active' : ''}`}
          onClick={() => setActiveAssessment('all')}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          All Assessments
          {activeAssessment === 'all' && (
            <motion.div className="subtab-indicator" layoutId="reportSubtab" />
          )}
        </motion.button>
        {workshopAssessments.map((assessment) => (
          <motion.button
            key={assessment.id}
            className={`subtab-button ${activeAssessment === assessment.id ? 'subtab-button-active' : ''}`}
            onClick={() => setActiveAssessment(assessment.id)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {assessment.name}
            {activeAssessment === assessment.id && (
              <motion.div className="subtab-indicator" layoutId="reportSubtab" />
            )}
          </motion.button>
        ))}
      </div>

      {/* Filters */}
      <div className="tab-header">
        <div className="tab-header-left">
          <div className="search-input-wrapper">
            <Search size={20} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search candidates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="in_progress">In Progress</option>
          </select>
        </div>
      </div>

      {/* Results Table */}
      <motion.div
        className="content-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Assessment</th>
                <th>Status</th>
                <th>Completed</th>
                <th>Score / Band</th>
                <th>Report</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAttempts.length > 0 ? (
                filteredAttempts.map((attempt) => {
                  const candidate = attempt.workshopCandidateId?.candidateId;
                  const candidateName = candidate?.name || 'Unknown';
                  const candidateEmail = candidate?.email || '';
                  const status = (attempt.status || 'pending').toLowerCase();
                  const isSubmitted = status === 'submitted';
                  const assessmentName = attempt.assessmentVersionId?.assessmentId?.name || 'Unknown';
                  const overallScore = attempt.overallScore;
                  const hasResults = attempt.results && attempt.results.length > 0;

                  return (
                    <motion.tr
                      key={attempt._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      whileHover={{ backgroundColor: '#f9fafb' }}
                    >
                      <td>
                        <div className="candidate-cell">
                          <div className="avatar-sm">
                            <User size={16} />
                          </div>
                          <div>
                            <div className="candidate-name">{candidateName}</div>
                            <div className="candidate-email">{candidateEmail}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="assessment-badge">
                          {assessmentName}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge status-${getStatusColor(status)}`}>
                          {isSubmitted && <CheckCircle size={14} />}
                          {status === 'started' && <Clock size={14} />}
                          {status.replace('_', ' ')}
                        </span>
                      </td>
                      <td>
                        {attempt.submittedAt ? (
                          new Date(attempt.submittedAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit'
                          })
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                      <td>
                        {hasResults && overallScore ? (
                          <div className="score-cell">
                            <span className="score-value">{overallScore.percentage}%</span>
                            <span className={`band-badge band-${getBandColor(overallScore.overallBand)}`}>
                              {overallScore.overallBand || '-'}
                            </span>
                          </div>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                      <td>
                        {isSubmitted && attempt.report ? (
                          <span className="status-badge status-green">Released</span>
                        ) : isSubmitted && hasResults ? (
                          <span className="status-badge status-yellow">Pending</span>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                      <td>
                        <div className="action-buttons">
                          <motion.button
                            className="icon-button"
                            title="View Details"
                            onClick={() => handleViewDetails(attempt)}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <Eye size={16} />
                          </motion.button>
                          {isSubmitted && hasResults && (
                            <motion.button
                              className="icon-button"
                              title="Download Report"
                              onClick={() => handleDownloadReport(attempt)}
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                            >
                              <Download size={16} />
                            </motion.button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="empty-table-cell">
                    <div className="empty-state-small">
                      <FileText size={32} />
                      <p>No assessment attempts found</p>
                      <span>Attempts will appear here once candidates start their assessments</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Individual Report Modal */}
      <Dialog.Root open={showDetailModal} onOpenChange={setShowDetailModal}>
        <Dialog.Portal>
          <Dialog.Overlay asChild>
            <motion.div
              className="dialog-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
          </Dialog.Overlay>
          <Dialog.Content asChild>
            <motion.div
              className="dialog-content dialog-content-xlarge"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              style={{ maxWidth: '900px', maxHeight: '90vh', overflow: 'auto' }}
            >
              {selectedAttempt && (() => {
                const candidate = selectedAttempt.workshopCandidateId?.candidateId;
                const candidateName = candidate?.name || 'Unknown';
                const candidateEmail = candidate?.email || '';
                const status = (selectedAttempt.status || 'pending').toLowerCase();
                const isSubmitted = status === 'submitted';
                const assessmentName = selectedAttempt.assessmentVersionId?.assessmentId?.name || 'Assessment';
                
                // Get scores from API results
                const results = selectedAttempt.results || [];
                const overallScore = selectedAttempt.overallScore;
                const hasResults = results.length > 0;
                
                const getPillarBandColor = (band) => {
                  if (!band) return '#9ca3af';
                  const bandLower = band.toLowerCase();
                  if (bandLower === 'exceptional' || bandLower === 'strong') return '#10b981';
                  if (bandLower === 'developing') return '#3b82f6';
                  if (bandLower === 'emerging') return '#f59e0b';
                  return '#ef4444';
                };
                
                const totalScore = overallScore?.totalScore || 0;
                const maxScore = overallScore?.totalMaxScore || 120;
                
                return (
                <>
                  <div className="dialog-header" style={{ borderBottom: '2px solid #dc2626', paddingBottom: '1rem' }}>
                    <div>
                      <Dialog.Title className="dialog-title" style={{ fontSize: '1.5rem', color: '#111827' }}>
                        AOIO Individual Assessment Report
                      </Dialog.Title>
                      <p className="dialog-subtitle" style={{ color: '#6b7280', marginTop: '0.25rem' }}>
                        Alignment • Openness • Initiative • Ownership
                      </p>
                    </div>
                    <div className="dialog-header-actions">
                      {isSubmitted && hasResults && (
                        <motion.button
                          className="secondary-button"
                          onClick={() => handleDownloadReport(selectedAttempt)}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <Download size={18} />
                          Download PDF
                        </motion.button>
                      )}
                      <Dialog.Close asChild>
                        <motion.button
                          className="close-button"
                          whileHover={{ scale: 1.1, rotate: 90 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <X size={20} />
                        </motion.button>
                      </Dialog.Close>
                    </div>
                  </div>

                  <div className="dialog-body" style={{ padding: '1.5rem' }}>
                    {/* Candidate Info Card */}
                    <div style={{ 
                      background: 'linear-gradient(135deg, #fef2f2 0%, #fff 100%)', 
                      borderRadius: '12px', 
                      padding: '1.5rem',
                      marginBottom: '1.5rem',
                      border: '1px solid #fecaca'
                    }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Name</div>
                          <div style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827' }}>{candidateName}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email</div>
                          <div style={{ fontSize: '1rem', color: '#374151' }}>{candidateEmail}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Department</div>
                          <div style={{ fontSize: '1rem', color: '#374151' }}>{candidate?.department || '-'}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Designation</div>
                          <div style={{ fontSize: '1rem', color: '#374151' }}>{candidate?.designation || '-'}</div>
                        </div>
                      </div>
                    </div>

                    {isSubmitted && hasResults ? (
                      <>
                        {/* Overall Score Summary */}
                        <div style={{ 
                          textAlign: 'center', 
                          padding: '1.5rem', 
                          background: '#f9fafb', 
                          borderRadius: '12px',
                          marginBottom: '2rem'
                        }}>
                          <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>Overall Score</div>
                          <div style={{ fontSize: '3rem', fontWeight: '700', color: '#111827' }}>
                            {overallScore?.percentage || 0}%
                          </div>
                          <div style={{ fontSize: '1rem', color: '#6b7280', marginTop: '0.5rem' }}>
                            {totalScore} / {maxScore} points
                          </div>
                          {overallScore?.overallBand && (
                            <span style={{ 
                              display: 'inline-block',
                              marginTop: '0.75rem',
                              padding: '0.5rem 1rem', 
                              borderRadius: '9999px', 
                              fontSize: '0.875rem',
                              fontWeight: '600',
                              background: getPillarBandColor(overallScore.overallBand) + '20',
                              color: getPillarBandColor(overallScore.overallBand)
                            }}>
                              {overallScore.overallBand}
                            </span>
                          )}
                        </div>

                        {/* Pillar Scores */}
                        <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <TrendingUp size={20} />
                          Pillar-wise Assessment
                        </h3>
                        
                        {results.map((result) => {
                          const pillarName = result.pillar?.replace('_', ' ') || 'Unknown';
                          const percentage = result.maxPossibleScore > 0 
                            ? Math.round((result.rawScore / result.maxPossibleScore) * 100) 
                            : 0;
                          
                          return (
                            <div key={result._id || result.pillar} style={{ 
                              marginBottom: '1.5rem', 
                              padding: '1.25rem', 
                              background: '#fff', 
                              borderRadius: '12px',
                              border: '1px solid #e5e7eb',
                              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                            }}>
                              {/* Pillar Header */}
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                  <span style={{ 
                                    fontSize: '1rem', 
                                    fontWeight: '600', 
                                    color: '#111827',
                                    textTransform: 'capitalize'
                                  }}>
                                    {pillarName}
                                  </span>
                                  <span style={{ 
                                    padding: '0.25rem 0.75rem', 
                                    borderRadius: '9999px', 
                                    fontSize: '0.75rem',
                                    fontWeight: '500',
                                    background: getPillarBandColor(result.bandName) + '20',
                                    color: getPillarBandColor(result.bandName)
                                  }}>
                                    {result.bandName || '-'}
                                  </span>
                                </div>
                                <span style={{ fontSize: '1.25rem', fontWeight: '700', color: '#111827' }}>
                                  {result.rawScore}<span style={{ fontSize: '0.875rem', color: '#9ca3af' }}>/{result.maxPossibleScore}</span>
                                </span>
                              </div>
                              
                              {/* Score Bar */}
                              <div style={{ 
                                height: '8px', 
                                background: '#e5e7eb', 
                                borderRadius: '4px', 
                                overflow: 'hidden',
                                marginBottom: '1rem'
                              }}>
                                <div style={{ 
                                  height: '100%', 
                                  width: `${percentage}%`, 
                                  background: getPillarBandColor(result.bandName),
                                  borderRadius: '4px',
                                  transition: 'width 0.5s ease'
                                }} />
                              </div>
                              
                              {/* Interpretation */}
                              {result.interpretationText && (
                                <div style={{ marginBottom: '1rem' }}>
                                  <div style={{ fontSize: '0.75rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                                    Interpretation
                                  </div>
                                  <p style={{ fontSize: '0.875rem', color: '#374151', lineHeight: '1.5', margin: 0 }}>
                                    {result.interpretationText}
                                  </p>
                                </div>
                              )}
                              
                              {/* Recommended Actions */}
                              {result.recommendedActions && result.recommendedActions.length > 0 && (
                                <div>
                                  <div style={{ fontSize: '0.75rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                                    Recommended Actions
                                  </div>
                                  <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.875rem', color: '#374151' }}>
                                    {result.recommendedActions.map((action, idx) => (
                                      <li key={idx} style={{ marginBottom: '0.25rem', lineHeight: '1.4' }}>{action}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          );
                        })}
                        
                        {/* Band Legend */}
                        <div style={{ 
                          marginTop: '1.5rem', 
                          padding: '1rem', 
                          background: '#f9fafb', 
                          borderRadius: '8px',
                          display: 'flex',
                          justifyContent: 'center',
                          gap: '1.5rem',
                          flexWrap: 'wrap'
                        }}>
                          {['FOUNDATIONAL', 'EMERGING', 'DEVELOPING', 'STRONG', 'EXCEPTIONAL'].map((band) => (
                            <div key={band} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: getPillarBandColor(band) }} />
                              <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                                {band}
                              </span>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
                        <AlertCircle size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                        <p>Assessment not yet completed</p>
                        <p style={{ fontSize: '0.875rem' }}>Report will be available once the candidate completes the assessment.</p>
                      </div>
                    )}
                  </div>
                </>
              );})()}
            </motion.div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

export default WorkshopReportsTab;
