import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Dialog from '@radix-ui/react-dialog';
import {
  Plus,
  Send,
  Search,
  Filter,
  User,
  Mail,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Eye,
  X,
  ChevronRight,
  Check,
  PauseCircle
} from 'lucide-react';
import { API_BASE } from '../../config/api';

function WorkshopInvitationsTab({ workshop, client, invitations, candidates = [], onRefresh }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [selectedCandidates, setSelectedCandidates] = useState([]);
  const [selectedAssessments, setSelectedAssessments] = useState([]);
  const [inviteStep, setInviteStep] = useState(1);
  const [selectedInvitation, setSelectedInvitation] = useState(null);
  
  // Get workshop's assigned assessments from assessmentVersions
  const workshopAssessments = (workshop.assessmentVersions || []).map(version => {
    const assessment = version.assessmentId || version;
    return {
      id: version._id || version,
      name: assessment.name || 'Unknown Assessment',
      duration: version.timeLimitMinutes || 60,
      questionCount: version.questions?.length || 0
    };
  }).filter(a => a.name !== 'Unknown Assessment');

  // Get IDs of candidates already in this workshop
  const workshopCandidateIds = new Set(
    invitations.map(inv => inv.candidateId?._id || inv.candidateId).filter(Boolean)
  );

  // Available candidates = active client candidates NOT yet in workshop
  const availableCandidates = candidates
    .filter(c => !workshopCandidateIds.has(c._id) && c.status === 'active')
    .sort((a, b) => {
      const nameA = (a.name || '').toLowerCase();
      const nameB = (b.name || '').toLowerCase();
      return nameA.localeCompare(nameB);
    });

  const filteredInvitations = invitations.filter(inv => {
    const candidate = inv.candidateId;
    const name = candidate?.fullName || candidate?.name || '';
    const email = candidate?.email || '';
    const matchesSearch = name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.toLowerCase().includes(searchQuery.toLowerCase());
    const normalizedStatus = (inv.status || '').toLowerCase();
    const matchesStatus = statusFilter === 'all' || normalizedStatus === statusFilter;
    return matchesSearch && matchesStatus;
  }).sort((a, b) => {
    const nameA = (a.candidateId?.fullName || a.candidateId?.name || '').toLowerCase();
    const nameB = (b.candidateId?.fullName || b.candidateId?.name || '').toLowerCase();
    return nameA.localeCompare(nameB);
  });

  const getStatusColor = (status) => {
    const normalized = (status || '').toLowerCase();
    switch (normalized) {
      case 'completed': return 'green';
      case 'in_progress': return 'blue';
      case 'invited': return 'purple';
      case 'not_invited': return 'yellow';
      case 'expired': return 'red';
      case 'paused': return 'neutral';
      default: return 'neutral';
    }
  };

  const getStatusIcon = (status) => {
    const normalized = (status || '').toLowerCase();
    switch (normalized) {
      case 'completed': return CheckCircle;
      case 'in_progress': return Clock;
      case 'invited': return Send;
      case 'not_invited': return AlertCircle;
      case 'paused': return PauseCircle;
      default: return Mail;
    }
  };

  const handleCandidateToggle = (candidateId) => {
    setSelectedCandidates(prev =>
      prev.includes(candidateId)
        ? prev.filter(id => id !== candidateId)
        : [...prev, candidateId]
    );
  };

  const handleAssessmentToggle = (assessmentId) => {
    setSelectedAssessments(prev =>
      prev.includes(assessmentId)
        ? prev.filter(id => id !== assessmentId)
        : [...prev, assessmentId]
    );
  };

  const handleSendInvitations = async () => {
    try {
      // Add candidates to workshop and assign assessments
      const res = await fetch(`${API_BASE}/workshops/${workshop._id}/add-candidates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          candidateIds: selectedCandidates,
          assessmentIds: selectedAssessments
        })
      });
      const data = await res.json();
      if (data.success) {
        setShowInviteModal(false);
        resetInviteModal();
        if (onRefresh) onRefresh();
      } else {
        alert(data.error || 'Failed to add candidates');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to add candidates');
    }
  };

  const resetInviteModal = () => {
    setSelectedCandidates([]);
    setSelectedAssessments([]);
    setInviteStep(1);
  };

  const canProceedToStep2 = selectedCandidates.length > 0;
  const canSendInvitations = selectedCandidates.length > 0 && selectedAssessments.length > 0;

  return (
    <div className="workshop-invitations-tab">
      {/* Header */}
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
            <option value="not_invited">Not Invited</option>
            <option value="invited">Invited</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <motion.button
          className="primary-button"
          onClick={() => setShowInviteModal(true)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Plus size={18} />
          Invite Candidates
        </motion.button>
      </div>

      {/* Invitations Table */}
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
                <th>Access Key</th>
                <th>Status</th>
                <th>Sent At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvitations.length > 0 ? (
                filteredInvitations.map((invitation) => {
                  const candidate = invitation.candidateId;
                  const StatusIcon = getStatusIcon(invitation.status);

                  return (
                    <motion.tr
                      key={invitation._id}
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
                            <div className="candidate-name">{candidate?.fullName || candidate?.name || 'Unknown'}</div>
                            <div className="candidate-email">{candidate?.email || '-'}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                          {invitation.assessments && invitation.assessments.length > 0 ? (
                            invitation.assessments.map((assessment, idx) => (
                              <span key={idx} className="assessment-badge">
                                {assessment.code || assessment.name || 'Assessment'}
                              </span>
                            ))
                          ) : (
                            <span className="text-muted">-</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <code className="access-key">{invitation.accessKey || '-'}</code>
                      </td>
                      <td>
                        <span className={`status-badge status-${getStatusColor(invitation.status)}`}>
                          <StatusIcon size={14} />
                          {(invitation.status || '').toLowerCase().replace('_', ' ')}
                        </span>
                      </td>
                      <td>
                        {invitation.invitedAt ? (
                          new Date(invitation.invitedAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit'
                          })
                        ) : (
                          <span className="text-muted">Not sent</span>
                        )}
                      </td>
                      <td>
                        <div className="action-buttons">
                          {(invitation.status || '').toLowerCase() === 'not_invited' && (
                            <motion.button
                              className="icon-button"
                              title="Send Invitation"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                            >
                              <Send size={16} />
                            </motion.button>
                          )}
                          {(invitation.status || '').toLowerCase() === 'invited' && (
                            <motion.button
                              className="icon-button"
                              title="Resend"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                            >
                              <RefreshCw size={16} />
                            </motion.button>
                          )}
                          <motion.button
                            className="icon-button"
                            title="View Details"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <Eye size={16} />
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" className="empty-table-cell">
                    <div className="empty-state-small">
                      <Mail size={32} />
                      <p>No invitations found</p>
                      <span>Click "Invite Candidates" to get started</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Invite Modal */}
      <Dialog.Root open={showInviteModal} onOpenChange={(open) => {
        setShowInviteModal(open);
        if (!open) resetInviteModal();
      }}>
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
              className="dialog-content dialog-content-large"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <div className="dialog-header">
                <div>
                  <Dialog.Title className="dialog-title">Invite Candidates</Dialog.Title>
                  <p className="dialog-subtitle">
                    Step {inviteStep} of 2: {inviteStep === 1 ? 'Select Candidates' : 'Assign Assessments'}
                  </p>
                </div>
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

              <div className="dialog-body">
                {/* Step Indicator */}
                <div className="step-indicator">
                  <div className={`step ${inviteStep >= 1 ? 'step-active' : ''}`}>
                    <div className="step-number">1</div>
                    <div className="step-label">Select Candidates</div>
                  </div>
                  <div className="step-connector" />
                  <div className={`step ${inviteStep >= 2 ? 'step-active' : ''}`}>
                    <div className="step-number">2</div>
                    <div className="step-label">Assign Assessments</div>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {inviteStep === 1 && (
                    <motion.div
                      key="step1"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                    >
                      <div className="candidate-selection">
                        <div className="selection-header">
                          <span>{selectedCandidates.length} candidate(s) selected</span>
                          {selectedCandidates.length > 0 && (
                            <button
                              className="text-button"
                              onClick={() => setSelectedCandidates([])}
                            >
                              Clear all
                            </button>
                          )}
                        </div>
                        
                        <div className="candidate-list">
                          {availableCandidates.length > 0 ? (
                            availableCandidates.map((candidate) => {
                              const candidateId = candidate._id;
                              const name = candidate.name || 'Unknown';
                              const email = candidate.email || '';
                              const dept = candidate.department || '';
                              return (
                                <div
                                  key={candidateId}
                                  className={`candidate-select-item ${selectedCandidates.includes(candidateId) ? 'selected' : ''}`}
                                  onClick={() => handleCandidateToggle(candidateId)}
                                >
                                  <div className="checkbox-wrapper">
                                    <div className={`custom-checkbox ${selectedCandidates.includes(candidateId) ? 'checked' : ''}`}>
                                      {selectedCandidates.includes(candidateId) && <Check size={14} />}
                                    </div>
                                  </div>
                                  <div className="candidate-select-info">
                                    <div className="candidate-name">{name}</div>
                                    <div className="candidate-meta">
                                      {email}{dept ? ` • ${dept}` : ''}
                                    </div>
                                  </div>
                                </div>
                              );
                            })
                          ) : (
                            <div className="empty-state-small" style={{ padding: '2rem', textAlign: 'center' }}>
                              <User size={32} style={{ opacity: 0.5, marginBottom: '0.5rem' }} />
                              <p style={{ margin: 0, color: '#6b7280' }}>All candidates have already been invited</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {inviteStep === 2 && (
                    <motion.div
                      key="step2"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                    >
                      <div className="assessment-selection">
                        <p className="selection-info">
                          {workshopAssessments.length > 0 
                            ? `Select assessments to assign to ${selectedCandidates.length} candidate(s).`
                            : 'No assessments configured for this workshop.'}
                        </p>
                        <div className="assessment-list">
                          {workshopAssessments.length > 0 ? (
                            workshopAssessments.map((assessment) => (
                              <div
                                key={assessment.id}
                                className={`assessment-select-item ${selectedAssessments.includes(assessment.id) ? 'selected' : ''}`}
                                onClick={() => handleAssessmentToggle(assessment.id)}
                              >
                                <div className="checkbox-wrapper">
                                  <div className={`custom-checkbox ${selectedAssessments.includes(assessment.id) ? 'checked' : ''}`}>
                                    {selectedAssessments.includes(assessment.id) && <Check size={14} />}
                                  </div>
                                </div>
                                <div className="assessment-select-info">
                                  <div className="assessment-name">{assessment.name}</div>
                                  <div className="assessment-meta">
                                    {assessment.duration} min
                                  </div>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="empty-state-small" style={{ padding: '1rem', textAlign: 'center' }}>
                              <p style={{ margin: 0, color: '#6b7280' }}>Please configure assessments for this workshop first.</p>
                            </div>
                          )}
                        </div>
                        <div className="invitation-summary">
                          <CheckCircle size={16} />
                          <span>
                            {selectedCandidates.length} candidate(s) will be invited to this workshop
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="dialog-footer">
                {inviteStep === 1 ? (
                  <>
                    <Dialog.Close asChild>
                      <motion.button
                        className="secondary-button"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        Cancel
                      </motion.button>
                    </Dialog.Close>
                    <motion.button
                      className="primary-button"
                      onClick={() => setInviteStep(2)}
                      disabled={!canProceedToStep2}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Next: Assign Assessments
                      <ChevronRight size={18} />
                    </motion.button>
                  </>
                ) : (
                  <>
                    <motion.button
                      className="secondary-button"
                      onClick={() => setInviteStep(1)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Back
                    </motion.button>
                    <motion.button
                      className="primary-button"
                      onClick={handleSendInvitations}
                      disabled={!canSendInvitations}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Send size={18} />
                      Create & Send Invitations
                    </motion.button>
                  </>
                )}
              </div>
            </motion.div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

export default WorkshopInvitationsTab;
