import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import * as Dialog from '@radix-ui/react-dialog';
import {
  Plus,
  Search,
  Calendar,
  Eye,
  Edit,
  Trash2,
  PauseCircle,
  MoreVertical,
  X,
  CheckCircle,
  AlertTriangle,
  Clock,
  Users,
  FileText
} from 'lucide-react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';

import { API_BASE } from '../../config/api';

function ClientWorkshopsTab({ client, workshops: initialWorkshops = [], onRefresh }) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingWorkshop, setEditingWorkshop] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [workshopToDelete, setWorkshopToDelete] = useState(null);
  const [workshops, setWorkshops] = useState(initialWorkshops);
  const [availableAssessments, setAvailableAssessments] = useState([]);
  const [loadingAssessments, setLoadingAssessments] = useState(false);

  // Fetch active assessments from API
  useEffect(() => {
    const fetchAssessments = async () => {
      try {
        setLoadingAssessments(true);
        const response = await fetch(`${API_BASE}/assessments`);
        const data = await response.json();
        if (data.success) {
          // Only assessments with ACTIVE status
          const activeAssessments = data.data.filter(a =>
            (a.status || '').toUpperCase() === 'ACTIVE'
          );
          setAvailableAssessments(activeAssessments);
        }
      } catch (error) {
        console.error('Error fetching assessments:', error);
      } finally {
        setLoadingAssessments(false);
      }
    };
    fetchAssessments();
  }, []);
  const [newWorkshop, setNewWorkshop] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    assessmentTypes: [],
    reportReleaseRule: 'immediate',
    reportDelayDays: 0
  });

  const filteredWorkshops = workshops.filter(workshop => {
    const name = workshop.name || '';
    const matchesSearch = name.toLowerCase().includes(searchQuery.toLowerCase());
    const workshopStatus = (workshop.status || '').toLowerCase();
    const matchesStatus = statusFilter === 'all' || workshopStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status) => {
    const s = (status || '').toLowerCase();
    switch (s) {
      case 'active': return 'green';
      case 'inactive': return 'yellow';
      case 'completed': return 'blue';
      default: return 'neutral';
    }
  };

  const getStatusIcon = (status) => {
    const s = (status || '').toLowerCase();
    switch (s) {
      case 'active': return CheckCircle;
      case 'inactive': return PauseCircle;
      case 'completed': return CheckCircle;
      default: return Clock;
    }
  };

  const handleDeactivateWorkshop = async (workshop) => {
    try {
      const workshopId = workshop._id || workshop.id;
      const newStatus = workshop.status?.toLowerCase() === 'inactive' ? 'ACTIVE' : 'INACTIVE';
      const response = await fetch(`${API_BASE}/workshops/${workshopId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await response.json();
      if (data.success) {
        setWorkshops(prev => prev.map(w => 
          (w._id || w.id) === workshopId ? { ...w, status: newStatus } : w
        ));
        if (onRefresh) onRefresh();
      }
    } catch (error) {
      console.error('Error updating workshop status:', error);
    }
  };

  const handleDeleteClick = (workshop) => {
    setWorkshopToDelete(workshop);
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (!workshopToDelete) return;
    try {
      const workshopId = workshopToDelete._id || workshopToDelete.id;
      const response = await fetch(`${API_BASE}/workshops/${workshopId}`, {
        method: 'DELETE'
      });
      const data = await response.json();
      if (data.success) {
        setWorkshops(prev => prev.filter(w => (w._id || w.id) !== workshopId));
        setShowDeleteConfirm(false);
        setWorkshopToDelete(null);
        if (onRefresh) onRefresh();
      } else {
        alert(data.error || 'Failed to delete workshop');
      }
    } catch (error) {
      console.error('Error deleting workshop:', error);
      alert('Failed to delete workshop');
    }
  };

  const getWorkshopStats = (workshop) => {
    const totalInvited = workshop.participantCount || 0;
    const completed = workshop.completedCount || 0;
    return {
      totalInvited,
      completed,
      progress: totalInvited > 0 ? Math.round((completed / totalInvited) * 100) : 0
    };
  };

  const handleAssessmentToggle = (assessmentId) => {
    setNewWorkshop(prev => ({
      ...prev,
      assessmentTypes: prev.assessmentTypes.includes(assessmentId)
        ? prev.assessmentTypes.filter(id => id !== assessmentId)
        : [...prev.assessmentTypes, assessmentId]
    }));
  };

  const handleCreateWorkshop = async () => {
    try {
      const workshopData = {
        name: newWorkshop.name,
        description: newWorkshop.description,
        clientId: client._id || client.id,
        startDatetime: new Date(newWorkshop.startDate).toISOString(),
        endDatetime: new Date(newWorkshop.endDate).toISOString(),
        assessmentTypes: newWorkshop.assessmentTypes,
        reportReleaseRule: newWorkshop.reportReleaseRule,
        reportDelayDays: newWorkshop.reportDelayDays,
        status: 'active'
      };

      const response = await fetch(`${API_BASE}/workshops`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(workshopData)
      });

      const data = await response.json();
      if (data.success) {
        setWorkshops(prev => [data.data, ...prev]);
        setShowCreateModal(false);
        resetForm();
        if (onRefresh) onRefresh();
      } else {
        console.error('Failed to create workshop:', data.error);
      }
    } catch (error) {
      console.error('Error creating workshop:', error);
    }
  };

  const handleEditWorkshop = (workshop) => {
    const startDate = workshop.startDatetime ? new Date(workshop.startDatetime).toISOString().split('T')[0] : '';
    const endDate = workshop.endDatetime ? new Date(workshop.endDatetime).toISOString().split('T')[0] : '';
    // Get assessment IDs from assessmentVersions
    const assessmentIds = (workshop.assessmentVersions || []).map(v => 
      v.assessmentId?._id || v.assessmentId || v
    );
    
    // Map DB enum values back to frontend select values
    const mapDbRuleToFrontend = (dbRule) => {
      switch ((dbRule || '').toUpperCase()) {
        case 'AFTER_X_DAYS': return 'delayed';
        case 'MANUAL': return 'manual';
        case 'IMMEDIATE':
        default: return 'immediate';
      }
    };

    setNewWorkshop({
      name: workshop.name || '',
      description: workshop.description || '',
      startDate,
      endDate,
      assessmentTypes: assessmentIds,
      reportReleaseRule: mapDbRuleToFrontend(workshop.reportReleaseRule),
      reportDelayDays: workshop.reportDelayDays || 0
    });
    setEditingWorkshop(workshop);
    setShowCreateModal(true);
  };

  const handleSaveWorkshop = async () => {
    try {
      const workshopData = {
        name: newWorkshop.name,
        description: newWorkshop.description,
        startDatetime: new Date(newWorkshop.startDate).toISOString(),
        endDatetime: new Date(newWorkshop.endDate).toISOString(),
        assessmentTypes: newWorkshop.assessmentTypes,
        reportReleaseRule: newWorkshop.reportReleaseRule,
        reportDelayDays: newWorkshop.reportDelayDays
      };

      const workshopId = editingWorkshop._id || editingWorkshop.id;
      const response = await fetch(`${API_BASE}/workshops/${workshopId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(workshopData)
      });

      const data = await response.json();
      if (data.success) {
        setWorkshops(prev => prev.map(w => 
          (w._id || w.id) === workshopId ? data.data : w
        ));
        setShowCreateModal(false);
        resetForm();
        if (onRefresh) onRefresh();
      } else {
        console.error('Failed to update workshop:', data.error);
        alert(data.error || 'Failed to update workshop');
      }
    } catch (error) {
      console.error('Error updating workshop:', error);
      alert('Error updating workshop');
    }
  };

  const resetForm = () => {
    setNewWorkshop({
      name: '',
      description: '',
      startDate: '',
      endDate: '',
      assessmentTypes: [],
      reportReleaseRule: 'immediate',
      reportDelayDays: 0
    });
    setEditingWorkshop(null);
  };

  const handleViewWorkshop = (workshopId) => {
    const resolvedClientId = client._id || client.id;
    navigate(`/admin/clients/${resolvedClientId}/workshops/${workshopId}`);
  };

  return (
    <div className="client-workshops-tab">
      {/* Header */}
      <div className="tab-header">
        <div className="tab-header-left">
          <div className="search-input-wrapper">
            <Search size={20} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search workshops..."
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
            <option value="completed">Completed</option>
          </select>
        </div>
        <motion.button
          className="primary-button"
          onClick={() => setShowCreateModal(true)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Plus size={18} />
          Create Workshop
        </motion.button>
      </div>

      {/* Workshops Grid */}
      <div className="workshops-grid">
        {filteredWorkshops.length > 0 ? (
          filteredWorkshops.map((workshop, index) => {
            const stats = getWorkshopStats(workshop);
            const StatusIcon = getStatusIcon(workshop.status);
            const workshopAssessments = (workshop.assessmentTypes || [])
              .map(typeId => availableAssessments.find(t => t._id === typeId))
              .filter(Boolean);

            return (
              <motion.div
                key={workshop._id || workshop.id}
                className="workshop-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -4, boxShadow: '0 12px 24px rgba(0,0,0,0.1)' }}
              >
                <div className="workshop-card-header">
                  <div className="workshop-card-title-row">
                    <h3 className="workshop-card-title">{workshop.name}</h3>
                    <span className={`status-badge status-${getStatusColor(workshop.status)}`}>
                      <StatusIcon size={14} />
                      {workshop.status}
                    </span>
                  </div>
                  {workshop.description && (
                    <p className="workshop-card-description">{workshop.description}</p>
                  )}
                </div>

                <div className="workshop-card-dates">
                  <Calendar size={16} />
                  <span>
                    {new Date(workshop.startDatetime || workshop.startDate).toLocaleDateString('en-IN', { 
                      day: 'numeric', month: 'short' 
                    })} - {new Date(workshop.endDatetime || workshop.endDate).toLocaleDateString('en-IN', { 
                      day: 'numeric', month: 'short', year: 'numeric' 
                    })}
                  </span>
                </div>

                <div className="workshop-card-assessments">
                  {workshopAssessments.map(assessment => (
                    <span key={assessment.id} className="assessment-tag">
                      {assessment.name}
                    </span>
                  ))}
                </div>

                <div className="workshop-card-stats">
                  <div className="workshop-stat">
                    <Users size={16} />
                    <span>{stats.totalInvited} invited</span>
                  </div>
                  <div className="workshop-stat">
                    <CheckCircle size={16} />
                    <span>{stats.completed} completed</span>
                  </div>
                </div>

                {stats.totalInvited > 0 && (
                  <div className="workshop-progress">
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${stats.progress}%` }}
                      />
                    </div>
                    <span className="progress-text">{stats.progress}%</span>
                  </div>
                )}

                <div className="workshop-card-footer">
                  <motion.button
                    className="secondary-button"
                    onClick={() => handleViewWorkshop(workshop._id || workshop.id)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Eye size={16} />
                    View Details
                  </motion.button>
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
                        <DropdownMenu.Item 
                          className="dropdown-item"
                          onClick={() => handleEditWorkshop(workshop)}
                        >
                          <Edit size={16} />
                          Edit
                        </DropdownMenu.Item>
                        <DropdownMenu.Item 
                          className="dropdown-item"
                          onClick={() => handleDeactivateWorkshop(workshop)}
                        >
                          <PauseCircle size={16} />
                          {workshop.status?.toLowerCase() === 'inactive' ? 'Activate' : 'Deactivate'}
                        </DropdownMenu.Item>
                        <DropdownMenu.Item 
                          className="dropdown-item dropdown-item-danger"
                          onClick={() => handleDeleteClick(workshop)}
                        >
                          <Trash2 size={16} />
                          Delete
                        </DropdownMenu.Item>
                      </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                  </DropdownMenu.Root>
                </div>
              </motion.div>
            );
          })
        ) : (
          <motion.div
            className="empty-state-card"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <Calendar size={48} />
            <h3>No workshops found</h3>
            <p>Create your first workshop to start inviting candidates</p>
            <motion.button
              className="primary-button"
              onClick={() => setShowCreateModal(true)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Plus size={18} />
              Create Workshop
            </motion.button>
          </motion.div>
        )}
      </div>

      {/* Create/Edit Workshop Modal */}
      <Dialog.Root open={showCreateModal} onOpenChange={(open) => {
        setShowCreateModal(open);
        if (!open) resetForm();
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
                <Dialog.Title className="dialog-title">{editingWorkshop ? 'Edit Workshop' : 'Create New Workshop'}</Dialog.Title>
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
                  <label className="form-label">Workshop Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g., Q1 Leadership Development Program"
                    value={newWorkshop.name}
                    onChange={(e) => setNewWorkshop({ ...newWorkshop, name: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-textarea"
                    rows={3}
                    placeholder="Brief description of the workshop..."
                    value={newWorkshop.description}
                    onChange={(e) => setNewWorkshop({ ...newWorkshop, description: e.target.value })}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Start Date *</label>
                    <input
                      type="date"
                      className="form-input"
                      value={newWorkshop.startDate}
                      onChange={(e) => setNewWorkshop({ ...newWorkshop, startDate: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">End Date *</label>
                    <input
                      type="date"
                      className="form-input"
                      value={newWorkshop.endDate}
                      onChange={(e) => setNewWorkshop({ ...newWorkshop, endDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Assessment Types *</label>
                  <div className="checkbox-group">
                    {loadingAssessments ? (
                      <span className="text-muted">Loading assessments...</span>
                    ) : availableAssessments.length > 0 ? (
                      availableAssessments.map((assessment) => (
                        <label key={assessment._id} className="checkbox-label">
                          <input
                            type="checkbox"
                            checked={newWorkshop.assessmentTypes.includes(assessment._id)}
                            onChange={() => handleAssessmentToggle(assessment._id)}
                          />
                          <span>{assessment.name}</span>
                          <span className="checkbox-meta">{assessment.activeVersion?.timeLimitMinutes || assessment.latestVersion?.timeLimitMinutes || 60} min</span>
                        </label>
                      ))
                    ) : (
                      <span className="text-muted">No active assessments available</span>
                    )}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Report Release Rule *</label>
                    <select
                      className="form-input"
                      value={newWorkshop.reportReleaseRule}
                      onChange={(e) => setNewWorkshop({ ...newWorkshop, reportReleaseRule: e.target.value })}
                    >
                      <option value="immediate">Immediate on completion</option>
                      <option value="delayed">Delayed release</option>
                      <option value="manual">Manual release only</option>
                    </select>
                  </div>
                  {newWorkshop.reportReleaseRule === 'delayed' && (
                    <div className="form-group">
                      <label className="form-label">Delay (days)</label>
                      <input
                        type="number"
                        className="form-input"
                        min="1"
                        max="30"
                        value={newWorkshop.reportDelayDays}
                        onChange={(e) => setNewWorkshop({ ...newWorkshop, reportDelayDays: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                  )}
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
                  onClick={editingWorkshop ? handleSaveWorkshop : handleCreateWorkshop}
                  disabled={!newWorkshop.name || !newWorkshop.startDate || !newWorkshop.endDate || newWorkshop.assessmentTypes.length === 0}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {editingWorkshop ? 'Save Changes' : 'Create Workshop'}
                </motion.button>
              </div>
            </motion.div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Delete Confirmation Dialog */}
      <Dialog.Root open={showDeleteConfirm} onOpenChange={(open) => {
        setShowDeleteConfirm(open);
        if (!open) setWorkshopToDelete(null);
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
              className="dialog-content dialog-content-small"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <div className="dialog-header">
                <Dialog.Title className="dialog-title">Delete Workshop</Dialog.Title>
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
                    Are you sure you want to delete <strong>{workshopToDelete?.name}</strong>?
                  </p>
                  <p className="warning-subtext">
                    This will permanently remove the workshop and all associated data including invitations, candidate assignments, and assessment results. This action cannot be undone.
                  </p>
                </div>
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
                  onClick={handleConfirmDelete}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Trash2 size={16} />
                  Delete Workshop
                </motion.button>
              </div>
            </motion.div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

export default ClientWorkshopsTab;
