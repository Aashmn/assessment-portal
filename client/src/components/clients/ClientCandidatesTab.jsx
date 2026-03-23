import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Dialog from '@radix-ui/react-dialog';
import {
  Plus,
  Search,
  Upload,
  User,
  Mail,
  Phone,
  Building2,
  Briefcase,
  MapPin,
  Edit,
  Trash2,
  MoreVertical,
  X,
  CheckCircle,
  XCircle,
  Download,
  FileSpreadsheet,
  AlertTriangle,
  PlayCircle,
  PauseCircle
} from 'lucide-react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';

import { API_BASE } from '../../config/api';

function ClientCandidatesTab({ client, candidates: initialCandidates = [], onRefresh }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showDeactivateConfirm, setShowDeactivateConfirm] = useState(false);
  const [candidateToDeactivate, setCandidateToDeactivate] = useState(null);
  const [workshopAssignments, setWorkshopAssignments] = useState([]);
  const [editingCandidate, setEditingCandidate] = useState(null);
  const [candidates, setCandidates] = useState(initialCandidates);
  const [newCandidate, setNewCandidate] = useState({
    fullName: '',
    email: '',
    employeeId: '',
    department: '',
    designation: '',
    phone: '',
    managerName: '',
    location: '',
    grade: ''
  });

  const filteredCandidates = candidates.filter(candidate => {
    const name = candidate.fullName || candidate.name || '';
    const email = candidate.email || '';
    const empId = candidate.employeeId || '';
    const matchesSearch = name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      empId.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || candidate.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleAddCandidate = async () => {
    try {
      const res = await fetch(`${API_BASE}/candidates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: client._id,
          name: newCandidate.fullName,
          email: newCandidate.email,
          employeeId: newCandidate.employeeId,
          department: newCandidate.department,
          designation: newCandidate.designation,
          phone: newCandidate.phone,
          managerName: newCandidate.managerName,
          location: newCandidate.location,
          grade: newCandidate.grade,
          status: 'active'
        })
      });
      const data = await res.json();
      if (data.success) {
        setCandidates([data.data, ...candidates]);
        setShowAddModal(false);
        setNewCandidate({
          fullName: '',
          email: '',
          employeeId: '',
          department: '',
          designation: '',
          phone: '',
          managerName: '',
          location: '',
          grade: ''
        });
        if (onRefresh) onRefresh();
      } else {
        alert(data.error || 'Failed to add candidate');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to add candidate');
    }
  };

  const handleEditCandidate = (candidate) => {
    setNewCandidate({
      fullName: candidate.name || candidate.fullName || '',
      email: candidate.email || '',
      employeeId: candidate.employeeId || '',
      department: candidate.department || '',
      designation: candidate.designation || '',
      phone: candidate.phone || '',
      managerName: candidate.managerName || '',
      location: candidate.location || '',
      grade: candidate.grade || ''
    });
    setEditingCandidate(candidate);
    setShowAddModal(true);
  };

  const handleUpdateCandidate = async () => {
    try {
      const candidateId = editingCandidate._id || editingCandidate.id;
      const res = await fetch(`${API_BASE}/candidates/${candidateId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newCandidate.fullName,
          email: newCandidate.email,
          employeeId: newCandidate.employeeId,
          department: newCandidate.department,
          designation: newCandidate.designation,
          phone: newCandidate.phone,
          managerName: newCandidate.managerName,
          location: newCandidate.location,
          grade: newCandidate.grade
        })
      });
      const data = await res.json();
      if (data.success) {
        setCandidates(candidates.map(c => 
          (c._id || c.id) === candidateId ? data.data : c
        ));
        resetForm();
        if (onRefresh) onRefresh();
      } else {
        alert(data.error || 'Failed to update candidate');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to update candidate');
    }
  };

  const resetForm = () => {
    setShowAddModal(false);
    setEditingCandidate(null);
    setNewCandidate({
      fullName: '',
      email: '',
      employeeId: '',
      department: '',
      designation: '',
      phone: '',
      managerName: '',
      location: '',
      grade: ''
    });
  };

  const handleDeactivateClick = async (candidate) => {
    try {
      const candidateId = candidate._id || candidate.id;
      // Check for active workshop assignments
      const res = await fetch(`${API_BASE}/candidates/${candidateId}/workshop-assignments`);
      const data = await res.json();
      
      if (data.success && data.hasActiveAssignments) {
        setWorkshopAssignments(data.assignments);
        setCandidateToDeactivate(candidate);
        setShowDeactivateConfirm(true);
      } else {
        // No active assignments, deactivate directly
        await handleConfirmDeactivate(candidate);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to check workshop assignments');
    }
  };

  const handleConfirmDeactivate = async (candidate = candidateToDeactivate) => {
    try {
      const candidateId = candidate._id || candidate.id;
      const res = await fetch(`${API_BASE}/candidates/${candidateId}/deactivate`, {
        method: 'PUT'
      });
      const data = await res.json();
      if (data.success) {
        setCandidates(candidates.map(c => 
          (c._id || c.id) === candidateId ? { ...c, status: 'inactive' } : c
        ));
        setShowDeactivateConfirm(false);
        setCandidateToDeactivate(null);
        setWorkshopAssignments([]);
        if (onRefresh) onRefresh();
      }
    } catch (err) {
      console.error(err);
      alert('Failed to deactivate candidate');
    }
  };

  const handleActivate = async (candidate) => {
    try {
      const candidateId = candidate._id || candidate.id;
      const res = await fetch(`${API_BASE}/candidates/${candidateId}/activate`, {
        method: 'PUT'
      });
      const data = await res.json();
      if (data.success) {
        setCandidates(candidates.map(c => 
          (c._id || c.id) === candidateId ? { ...c, status: 'active' } : c
        ));
        if (onRefresh) onRefresh();
      }
    } catch (err) {
      console.error(err);
      alert('Failed to activate candidate');
    }
  };

  const handleDownloadTemplate = () => {
    console.log('Downloading Excel template...');
  };

  return (
    <div className="client-candidates-tab">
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
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <div className="tab-header-right">
          <motion.button
            className="secondary-button"
            onClick={() => setShowUploadModal(true)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Upload size={18} />
            Upload Excel
          </motion.button>
          <motion.button
            className="primary-button"
            onClick={() => setShowAddModal(true)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Plus size={18} />
            Add Candidate
          </motion.button>
        </div>
      </div>

      {/* Candidates Table */}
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
                <th>Employee ID</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Location</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCandidates.length > 0 ? (
                filteredCandidates.map((candidate) => (
                  <motion.tr
                    key={candidate._id || candidate.id}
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
                          <div className="candidate-name">{candidate.name || candidate.fullName}</div>
                          <div className="candidate-email">{candidate.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <code className="employee-id">{candidate.employeeId}</code>
                    </td>
                    <td>{candidate.department}</td>
                    <td>{candidate.designation}</td>
                    <td>{candidate.location || '-'}</td>
                    <td>
                      <span className={`status-badge status-${candidate.status === 'active' ? 'green' : 'neutral'}`}>
                        {candidate.status === 'active' ? (
                          <><CheckCircle size={14} /> Active</>
                        ) : (
                          <><XCircle size={14} /> Inactive</>
                        )}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <motion.button
                          className="icon-button"
                          title="Edit"
                          onClick={() => handleEditCandidate(candidate)}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <Edit size={16} />
                        </motion.button>
                        <DropdownMenu.Root>
                          <DropdownMenu.Trigger asChild>
                            <motion.button
                              className="icon-button"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                            >
                              <MoreVertical size={16} />
                            </motion.button>
                          </DropdownMenu.Trigger>
                          <DropdownMenu.Portal>
                            <DropdownMenu.Content className="dropdown-content" sideOffset={5}>
                              {candidate.status === 'active' ? (
                                <DropdownMenu.Item
                                  className="dropdown-item dropdown-item-danger"
                                  onClick={() => handleDeactivateClick(candidate)}
                                >
                                  <PauseCircle size={16} />
                                  Deactivate
                                </DropdownMenu.Item>
                              ) : (
                                <DropdownMenu.Item
                                  className="dropdown-item"
                                  onClick={() => handleActivate(candidate)}
                                >
                                  <PlayCircle size={16} />
                                  Activate
                                </DropdownMenu.Item>
                              )}
                            </DropdownMenu.Content>
                          </DropdownMenu.Portal>
                        </DropdownMenu.Root>
                      </div>
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="empty-table-cell">
                    <div className="empty-state-small">
                      <User size={32} />
                      <p>No candidates found</p>
                      <span>Add candidates manually or upload an Excel file</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Add/Edit Candidate Modal */}
      <Dialog.Root open={showAddModal} onOpenChange={(open) => {
        if (!open) resetForm();
        else setShowAddModal(open);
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
              className="dialog-content dialog-content-medium"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <div className="dialog-header">
                <Dialog.Title className="dialog-title">{editingCandidate ? 'Edit Candidate' : 'Add New Candidate'}</Dialog.Title>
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
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      <User size={16} />
                      Full Name *
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Enter full name"
                      value={newCandidate.fullName}
                      onChange={(e) => setNewCandidate({ ...newCandidate, fullName: e.target.value })}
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
                      placeholder="email@company.com"
                      value={newCandidate.email}
                      onChange={(e) => setNewCandidate({ ...newCandidate, email: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Employee ID *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g., EMP-2024-001"
                      value={newCandidate.employeeId}
                      onChange={(e) => setNewCandidate({ ...newCandidate, employeeId: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">
                      <Phone size={16} />
                      Phone
                    </label>
                    <input
                      type="tel"
                      className="form-input"
                      placeholder="+91 98765 43210"
                      value={newCandidate.phone}
                      onChange={(e) => setNewCandidate({ ...newCandidate, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      <Building2 size={16} />
                      Department *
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
                      Designation *
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g., Senior Engineer"
                      value={newCandidate.designation}
                      onChange={(e) => setNewCandidate({ ...newCandidate, designation: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      <MapPin size={16} />
                      Location
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g., Bangalore"
                      value={newCandidate.location}
                      onChange={(e) => setNewCandidate({ ...newCandidate, location: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Grade / Level</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g., L5"
                      value={newCandidate.grade}
                      onChange={(e) => setNewCandidate({ ...newCandidate, grade: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Manager Name</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Reporting manager's name"
                    value={newCandidate.managerName}
                    onChange={(e) => setNewCandidate({ ...newCandidate, managerName: e.target.value })}
                  />
                </div>
              </div>

              <div className="dialog-footer">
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
                  onClick={editingCandidate ? handleUpdateCandidate : handleAddCandidate}
                  disabled={!newCandidate.fullName || !newCandidate.email || !newCandidate.employeeId || !newCandidate.department || !newCandidate.designation}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {editingCandidate ? 'Save Changes' : 'Add Candidate'}
                </motion.button>
              </div>
            </motion.div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Upload Excel Modal */}
      <Dialog.Root open={showUploadModal} onOpenChange={setShowUploadModal}>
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
                <Dialog.Title className="dialog-title">Upload Candidates</Dialog.Title>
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
                <div className="upload-section">
                  <div className="upload-dropzone">
                    <FileSpreadsheet size={48} />
                    <p>Drag and drop your Excel file here</p>
                    <span>or</span>
                    <motion.button
                      className="secondary-button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Browse Files
                    </motion.button>
                    <p className="upload-hint">Supported formats: .xlsx, .xls</p>
                  </div>

                  <div className="upload-template">
                    <p>Don't have the template?</p>
                    <motion.button
                      className="text-button"
                      onClick={handleDownloadTemplate}
                      whileHover={{ scale: 1.02 }}
                    >
                      <Download size={16} />
                      Download Excel Template
                    </motion.button>
                  </div>
                </div>
              </div>

              <div className="dialog-footer">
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
                  disabled
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Upload & Import
                </motion.button>
              </div>
            </motion.div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Deactivate Confirmation Dialog */}
      <Dialog.Root open={showDeactivateConfirm} onOpenChange={(open) => {
        setShowDeactivateConfirm(open);
        if (!open) {
          setCandidateToDeactivate(null);
          setWorkshopAssignments([]);
        }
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
              className="dialog-content dialog-content-medium"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <div className="dialog-header">
                <Dialog.Title className="dialog-title">Deactivate Candidate</Dialog.Title>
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
                <div className="delete-warning">
                  <AlertTriangle size={48} className="warning-icon" />
                  <p className="warning-text">
                    <strong>{candidateToDeactivate?.name || candidateToDeactivate?.fullName}</strong> is currently assigned to active workshops.
                  </p>
                  <p className="warning-subtext">
                    Deactivating this candidate will pause their assessments in the following workshops:
                  </p>
                </div>

                <div className="assignment-list" style={{ marginTop: '16px', maxHeight: '200px', overflowY: 'auto' }}>
                  {workshopAssignments.map((assignment, index) => (
                    <div key={index} className="assignment-item" style={{ 
                      padding: '12px', 
                      background: '#f9fafb', 
                      borderRadius: '8px', 
                      marginBottom: '8px' 
                    }}>
                      <div style={{ fontWeight: 600, marginBottom: '4px' }}>{assignment.workshopName}</div>
                      <div style={{ fontSize: '13px', color: '#6b7280' }}>
                        Status: <span className="status-badge status-yellow" style={{ marginLeft: '4px' }}>{assignment.candidateStatus}</span>
                      </div>
                      {assignment.assessments.length > 0 && (
                        <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '4px' }}>
                          Assessments: {assignment.assessments.map(a => a.name).join(', ')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <p style={{ marginTop: '16px', fontSize: '14px', color: '#6b7280' }}>
                  Do you still want to deactivate this candidate?
                </p>
              </div>

              <div className="dialog-footer dialog-footer-equal">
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
                  className="danger-button"
                  onClick={() => handleConfirmDeactivate()}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <PauseCircle size={16} />
                  Deactivate Candidate
                </motion.button>
              </div>
            </motion.div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

export default ClientCandidatesTab;
