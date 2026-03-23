import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Dialog from '@radix-ui/react-dialog';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import {
  Plus,
  Upload,
  Mail,
  RotateCcw,
  Eye,
  UserX,
  MoreVertical,
  User,
  Briefcase,
  Building,
  X,
  CheckCircle,
  Clock,
  XCircle,
  Send,
  Calendar,
  Link as LinkIcon,
  Copy
} from 'lucide-react';
import { candidatesData, invitationsData } from '../../data/clientsData';

function CandidatesTab({ client }) {
  const [activeSubTab, setActiveSubTab] = useState('directory');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showInviteWizard, setShowInviteWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [selectedCandidates, setSelectedCandidates] = useState([]);

  const [newCandidate, setNewCandidate] = useState({
    name: '',
    email: '',
    employeeId: '',
    department: '',
    role: ''
  });

  const clientCandidates = candidatesData.filter(c => c.clientId === client.id);
  const clientInvitations = invitationsData.filter(i => i.clientId === client.id);

  const handleAddCandidate = () => {
    setShowAddModal(false);
    setNewCandidate({
      name: '',
      email: '',
      employeeId: '',
      department: '',
      role: ''
    });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      not_invited: { label: 'Not Invited', icon: XCircle, color: 'neutral' },
      invited: { label: 'Invited', icon: Mail, color: 'blue' },
      in_progress: { label: 'In Progress', icon: Clock, color: 'yellow' },
      completed: { label: 'Completed', icon: CheckCircle, color: 'green' }
    };

    const config = statusConfig[status] || statusConfig.not_invited;
    const Icon = config.icon;

    return (
      <span className={`status-badge status-${config.color}`}>
        <Icon size={14} />
        {config.label}
      </span>
    );
  };

  const getInvitationStatusBadge = (emailStatus) => {
    const statusConfig = {
      queued: { label: 'Queued', color: 'neutral' },
      sent: { label: 'Sent', color: 'blue' },
      delivered: { label: 'Delivered', color: 'blue' },
      bounced: { label: 'Bounced', color: 'red' },
      opened: { label: 'Opened', color: 'yellow' },
      started: { label: 'Started', color: 'yellow' },
      completed: { label: 'Completed', color: 'green' }
    };

    const config = statusConfig[emailStatus] || statusConfig.queued;

    return (
      <span className={`status-badge status-${config.color}`}>
        {config.label}
      </span>
    );
  };

  const subTabs = [
    { id: 'directory', label: 'Directory' },
    { id: 'invitations', label: 'Invitations' }
  ];

  return (
    <div className="tab-content">
      <div className="subtabs-container">
        <div className="subtabs-header">
          {subTabs.map((tab) => (
            <motion.button
              key={tab.id}
              className={`subtab-button ${activeSubTab === tab.id ? 'subtab-button-active' : ''}`}
              onClick={() => setActiveSubTab(tab.id)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {tab.label}
              {activeSubTab === tab.id && (
                <motion.div
                  className="subtab-indicator"
                  layoutId="activeSubTab"
                />
              )}
            </motion.button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {activeSubTab === 'directory' && (
            <motion.div
              key="directory"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="subtab-content"
            >
              <div className="content-card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">Candidate Directory</h3>
                    <p className="card-subtitle">Manage all candidates for this client</p>
                  </div>
                  <div className="flex gap-2">
                    <motion.button
                      className="secondary-button"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Upload size={18} />
                      Import CSV
                    </motion.button>
                    <motion.button
                      className="primary-button"
                      onClick={() => setShowAddModal(true)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Plus size={18} />
                      Add Candidate
                    </motion.button>
                  </div>
                </div>

                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Employee ID</th>
                        <th>Department</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Last Email Sent</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {clientCandidates.map((candidate) => (
                        <motion.tr
                          key={candidate.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          whileHover={{ backgroundColor: '#f9fafb' }}
                        >
                          <td>
                            <div className="flex items-center gap-2">
                              <div className="avatar-sm">
                                <User size={16} />
                              </div>
                              <span className="font-medium">{candidate.name}</span>
                            </div>
                          </td>
                          <td>{candidate.email}</td>
                          <td>{candidate.employeeId || '-'}</td>
                          <td>{candidate.department || '-'}</td>
                          <td>{candidate.role || '-'}</td>
                          <td>{getStatusBadge(candidate.status)}</td>
                          <td>
                            {candidate.lastEmailSent
                              ? new Date(candidate.lastEmailSent).toLocaleDateString()
                              : '-'}
                          </td>
                          <td>
                            <div className="flex gap-2">
                              <DropdownMenu.Root>
                                <DropdownMenu.Trigger asChild>
                                  <motion.button
                                    className="icon-button"
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                  >
                                    <MoreVertical size={18} />
                                  </motion.button>
                                </DropdownMenu.Trigger>
                                <DropdownMenu.Portal>
                                  <DropdownMenu.Content className="dropdown-content" sideOffset={5}>
                                    <DropdownMenu.Item className="dropdown-item">
                                      <Mail size={16} />
                                      Invite
                                    </DropdownMenu.Item>
                                    <DropdownMenu.Item className="dropdown-item">
                                      <RotateCcw size={16} />
                                      Resend Invite
                                    </DropdownMenu.Item>
                                    <DropdownMenu.Item className="dropdown-item">
                                      <Eye size={16} />
                                      View Attempts
                                    </DropdownMenu.Item>
                                    <DropdownMenu.Item className="dropdown-item">
                                      <UserX size={16} />
                                      Deactivate
                                    </DropdownMenu.Item>
                                  </DropdownMenu.Content>
                                </DropdownMenu.Portal>
                              </DropdownMenu.Root>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {activeSubTab === 'invitations' && (
            <motion.div
              key="invitations"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="subtab-content"
            >
              <div className="content-card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">Invitations Queue</h3>
                    <p className="card-subtitle">Track all assessment invitations and their status</p>
                  </div>
                  <motion.button
                    className="primary-button"
                    onClick={() => {
                      setShowInviteWizard(true);
                      setWizardStep(1);
                    }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Send size={18} />
                    Invite to Assessment
                  </motion.button>
                </div>

                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Candidate</th>
                        <th>Assessment</th>
                        <th>Code / Link</th>
                        <th>Email Status</th>
                        <th>Sent At</th>
                        <th>Completed At</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {clientInvitations.map((invitation) => {
                        const candidate = candidatesData.find(c => c.id === invitation.candidateId);
                        return (
                          <motion.tr
                            key={invitation.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            whileHover={{ backgroundColor: '#f9fafb' }}
                          >
                            <td>
                              <div className="flex items-center gap-2">
                                <div className="avatar-sm">
                                  <User size={16} />
                                </div>
                                <span className="font-medium">{candidate?.name}</span>
                              </div>
                            </td>
                            <td>
                              <span className="badge badge-neutral">{invitation.assessmentType}</span>
                            </td>
                            <td>
                              <div className="flex items-center gap-2">
                                <code className="text-xs bg-neutral-100 px-2 py-1 rounded">
                                  {invitation.code}
                                </code>
                                <button className="icon-button-sm" title="Copy">
                                  <Copy size={14} />
                                </button>
                              </div>
                            </td>
                            <td>{getInvitationStatusBadge(invitation.emailStatus)}</td>
                            <td>
                              {invitation.sentAt
                                ? new Date(invitation.sentAt).toLocaleString()
                                : '-'}
                            </td>
                            <td>
                              {invitation.completedAt
                                ? new Date(invitation.completedAt).toLocaleString()
                                : '-'}
                            </td>
                            <td>
                              <DropdownMenu.Root>
                                <DropdownMenu.Trigger asChild>
                                  <motion.button
                                    className="icon-button"
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                  >
                                    <MoreVertical size={18} />
                                  </motion.button>
                                </DropdownMenu.Trigger>
                                <DropdownMenu.Portal>
                                  <DropdownMenu.Content className="dropdown-content" sideOffset={5}>
                                    <DropdownMenu.Item className="dropdown-item">
                                      <RotateCcw size={16} />
                                      Resend
                                    </DropdownMenu.Item>
                                    <DropdownMenu.Item className="dropdown-item">
                                      <Calendar size={16} />
                                      Extend Expiry
                                    </DropdownMenu.Item>
                                    <DropdownMenu.Item className="dropdown-item">
                                      <XCircle size={16} />
                                      Cancel
                                    </DropdownMenu.Item>
                                  </DropdownMenu.Content>
                                </DropdownMenu.Portal>
                              </DropdownMenu.Root>
                            </td>
                          </motion.tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Dialog.Root open={showAddModal} onOpenChange={setShowAddModal}>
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
              className="dialog-content"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <div className="dialog-header">
                <Dialog.Title className="dialog-title">Add Candidate</Dialog.Title>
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
                <div className="form-group">
                  <label className="form-label">
                    <User size={16} />
                    Full Name *
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter full name"
                    value={newCandidate.name}
                    onChange={(e) => setNewCandidate({ ...newCandidate, name: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <Mail size={16} />
                    Email *
                  </label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="candidate@company.com"
                    value={newCandidate.email}
                    onChange={(e) => setNewCandidate({ ...newCandidate, email: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Employee ID</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Optional"
                    value={newCandidate.employeeId}
                    onChange={(e) => setNewCandidate({ ...newCandidate, employeeId: e.target.value })}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      <Building size={16} />
                      Department
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g., Engineering"
                      value={newCandidate.department}
                      onChange={(e) => setNewCandidate({ ...newCandidate, department: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      <Briefcase size={16} />
                      Role
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g., Senior Manager"
                      value={newCandidate.role}
                      onChange={(e) => setNewCandidate({ ...newCandidate, role: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="dialog-footer">
                <Dialog.Close asChild>
                  <motion.button
                    className="secondary-button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Cancel
                  </motion.button>
                </Dialog.Close>
                <motion.button
                  className="primary-button"
                  onClick={handleAddCandidate}
                  disabled={!newCandidate.name || !newCandidate.email}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Add Candidate
                </motion.button>
              </div>
            </motion.div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <Dialog.Root open={showInviteWizard} onOpenChange={setShowInviteWizard}>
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
                <Dialog.Title className="dialog-title">
                  Invite to Assessment - Step {wizardStep} of 3
                </Dialog.Title>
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
                {wizardStep === 1 && (
                  <div className="wizard-step">
                    <h3 className="wizard-step-title">Choose Assessment</h3>
                    <div className="form-group">
                      <label className="form-label">Assessment Type</label>
                      <select className="form-input">
                        <option>AOIO Assessment</option>
                        <option>Leadership Assessment</option>
                      </select>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Expiry Days</label>
                        <select className="form-input">
                          <option>7 days</option>
                          <option>14 days</option>
                          <option>30 days</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Attempts</label>
                        <select className="form-input">
                          <option>Single attempt</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {wizardStep === 2 && (
                  <div className="wizard-step">
                    <h3 className="wizard-step-title">Select Candidates</h3>
                    <p className="wizard-step-description">
                      Choose candidates to invite ({selectedCandidates.length} selected)
                    </p>
                    <div className="candidate-selection-list">
                      {clientCandidates.map((candidate) => (
                        <label key={candidate.id} className="checkbox-item">
                          <input
                            type="checkbox"
                            checked={selectedCandidates.includes(candidate.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedCandidates([...selectedCandidates, candidate.id]);
                              } else {
                                setSelectedCandidates(selectedCandidates.filter(id => id !== candidate.id));
                              }
                            }}
                          />
                          <div className="flex items-center gap-2">
                            <User size={16} />
                            <div>
                              <div className="font-medium">{candidate.name}</div>
                              <div className="text-sm text-neutral-500">{candidate.email}</div>
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {wizardStep === 3 && (
                  <div className="wizard-step">
                    <h3 className="wizard-step-title">Review & Send</h3>
                    <div className="review-summary">
                      <div className="review-item">
                        <span className="review-label">Assessment:</span>
                        <span className="review-value">AOIO Assessment</span>
                      </div>
                      <div className="review-item">
                        <span className="review-label">Recipients:</span>
                        <span className="review-value">{selectedCandidates.length} candidates</span>
                      </div>
                      <div className="review-item">
                        <span className="review-label">Expiry:</span>
                        <span className="review-value">7 days</span>
                      </div>
                    </div>
                    <div className="email-preview">
                      <h4 className="email-preview-title">Email Preview</h4>
                      <div className="email-preview-content">
                        <p><strong>From:</strong> SEAL Assessments</p>
                        <p><strong>Subject:</strong> You're invited to complete the AOIO Assessment</p>
                        <p className="mt-4">You have been invited to complete the AOIO Assessment...</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="dialog-footer">
                {wizardStep > 1 && (
                  <motion.button
                    className="secondary-button"
                    onClick={() => setWizardStep(wizardStep - 1)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Back
                  </motion.button>
                )}
                <Dialog.Close asChild>
                  <motion.button
                    className="secondary-button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Cancel
                  </motion.button>
                </Dialog.Close>
                {wizardStep < 3 ? (
                  <motion.button
                    className="primary-button"
                    onClick={() => setWizardStep(wizardStep + 1)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Next
                  </motion.button>
                ) : (
                  <motion.button
                    className="primary-button"
                    onClick={() => {
                      setShowInviteWizard(false);
                      setWizardStep(1);
                      setSelectedCandidates([]);
                    }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Send size={18} />
                    Send Invitations
                  </motion.button>
                )}
              </div>
            </motion.div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

export default CandidatesTab;
