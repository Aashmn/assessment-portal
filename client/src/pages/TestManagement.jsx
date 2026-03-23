import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import * as Dialog from '@radix-ui/react-dialog';
import {
  Plus,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Copy,
  Trash2,
  Eye,
  Clock,
  HelpCircle,
  FileText,
  CheckCircle,
  AlertCircle,
  ToggleLeft,
  ToggleRight,
  X,
  ChevronDown
} from 'lucide-react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import Layout from '../components/Layout';

import { API_BASE } from '../config/api';

const STATUS_CONFIG = {
  draft: { label: 'Draft', color: '#b45309', bgColor: '#fef3c7', canEdit: true },
  completed: { label: 'Completed', color: '#1d4ed8', bgColor: '#dbeafe', canEdit: true },
  active: { label: 'Active', color: '#047857', bgColor: '#d1fae5', canEdit: false },
  inactive: { label: 'Inactive', color: '#6b7280', bgColor: '#f3f4f6', canEdit: true }
};

function TestManagement() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTest, setSelectedTest] = useState(null);
  const [tests, setTests] = useState([]);
  const [editingTest, setEditingTest] = useState(null);
  const [formData, setFormData] = useState({ name: '', type: '', description: '' });
  const [loading, setLoading] = useState(true);

  // Load tests from API on mount
  useEffect(() => {
    fetchTests();
  }, []);

  const fetchTests = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/assessments`);
      const data = await response.json();
      if (data.success) {
        // Map API data to expected format
        const mappedTests = data.data.map(assessment => {
          const statusValue = (assessment.status || (assessment.activeVersion ? 'ACTIVE' : 'DRAFT')).toLowerCase();
          const versionInfo = assessment.activeVersion || assessment.latestVersion;
          return {
            _id: assessment._id,
            id: assessment._id,
            name: assessment.name,
            type: assessment.code || assessment.type,
            description: assessment.description,
            status: statusValue,
            questionCount: versionInfo?.questionCount || 0,
            versionCount: assessment.versionCount || 1,
            settings: {
              timeLimit: { hours: 0, minutes: versionInfo?.timeLimitMinutes || 60 }
            },
            version: versionInfo?.versionNumber || '1.0',
            createdAt: assessment.createdAt,
            updatedAt: assessment.updatedAt
          };
        });
        setTests(mappedTests);
      }
    } catch (error) {
      console.error('Error fetching tests:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTests = tests.filter(test => {
    const matchesSearch = test.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (test.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || test.status === statusFilter;
    const matchesType = typeFilter === 'all' || (test.type || '').toLowerCase() === typeFilter.toLowerCase();
    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusConfig = (status) => {
    return STATUS_CONFIG[status] || STATUS_CONFIG.draft;
  };

  const handleViewTest = (test) => {
    navigate(`/admin/tests/${test.id}`);
  };

  const handleEditTest = (test) => {
    setEditingTest(test);
    // Normalize type to match dropdown options (capitalize first letter)
    const normalizedType = test.type ? test.type.charAt(0).toUpperCase() + test.type.slice(1).toLowerCase() : '';
    setFormData({
      name: test.name || '',
      type: normalizedType,
      description: test.description || ''
    });
    setShowCreateModal(true);
  };

  const handleOpenCreateModal = () => {
    setEditingTest(null);
    setFormData({ name: '', type: '', description: '' });
    setShowCreateModal(true);
  };

  const handleSaveTest = async () => {
    if (!formData.name.trim()) return;
    
    try {
      const payload = {
        name: formData.name,
        code: formData.type.toUpperCase().replace(/\s+/g, '_'),
        description: formData.description
      };

      if (editingTest) {
        // Update existing test (only name/type/description)
        const response = await fetch(`${API_BASE}/assessments/${editingTest._id || editingTest.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await response.json();
        if (!data.success) {
          console.error('Failed to update test:', data.error);
        }
      } else {
        // Create new test (default status is DRAFT)
        const response = await fetch(`${API_BASE}/assessments`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await response.json();
        if (!data.success) {
          console.error('Failed to create test:', data.error);
        }
      }
      
      await fetchTests();
      setShowCreateModal(false);
      setEditingTest(null);
    } catch (error) {
      console.error('Error saving test:', error);
    }
  };

  const handleToggleActive = async (test) => {
    try {
      if (test.status === 'draft') return;

      const endpoint = test.status === 'active'
        ? `${API_BASE}/assessments/${test._id || test.id}/deactivate`
        : `${API_BASE}/assessments/${test._id || test.id}/activate`;

      const response = await fetch(endpoint, { method: 'PUT' });
      const data = await response.json();
      if (!data.success) {
        console.error('Failed to toggle status:', data.error);
      }
      await fetchTests();
    } catch (error) {
      console.error('Error toggling status:', error);
    }
  };

  const handleDuplicate = async (test) => {
    try {
      const response = await fetch(`${API_BASE}/assessments/${test._id || test.id}/duplicate`, {
        method: 'POST'
      });
      const data = await response.json();
      if (!data.success) {
        console.error('Failed to duplicate test:', data.error);
      }
      await fetchTests();
    } catch (error) {
      console.error('Error duplicating test:', error);
    }
  };

  const handleDelete = async (test) => {
    if (!window.confirm(`Delete "${test.name}"? This cannot be undone.`)) return;
    try {
      const response = await fetch(`${API_BASE}/assessments/${test._id || test.id}`, {
        method: 'DELETE'
      });
      const data = await response.json();
      if (!data.success) {
        console.error('Failed to delete test:', data.error);
      }
      await fetchTests();
    } catch (error) {
      console.error('Error deleting test:', error);
    }
  };

  return (
    <Layout>
      <div className="test-management-page">
        <motion.div
          className="page-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <h1 className="page-title">Test Management</h1>
            <p className="page-subtitle">Create and manage assessment templates</p>
          </div>
          <motion.button
            className="primary-button"
            onClick={handleOpenCreateModal}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Plus size={20} />
            Create New Test
          </motion.button>
        </motion.div>

        {/* Filters */}
        <motion.div
          className="filters-bar"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="search-input-wrapper">
            <Search size={20} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search tests..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="filter-group">
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="draft">Draft</option>
              <option value="completed">Completed</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <select
              className="filter-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="AOIO">AOIO</option>
              <option value="Leadership">Leadership</option>
              <option value="Behavioral">Behavioral</option>
              <option value="Technical">Technical</option>
              <option value="Cognitive">Cognitive</option>
            </select>
          </div>
        </motion.div>

        {/* Test Cards Grid */}
        <div className="test-cards-grid">
          {filteredTests.map((test, index) => (
            <motion.div
              key={test._id || test.id}
              className="test-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -4, boxShadow: '0 12px 24px rgba(0,0,0,0.1)' }}
            >
              {(() => {
                const statusConfig = getStatusConfig(test.status);
                const timeLimit = test.settings?.timeLimit;
                const timeLimitStr = timeLimit ? `${timeLimit.hours > 0 ? timeLimit.hours + 'h ' : ''}${timeLimit.minutes}m` : '25m';
                
                return (
                  <>
                    <div className="test-card-header">
                      <div className="test-card-title-row">
                        <h3 className="test-card-title">{test.name}</h3>
                        <span 
                          className="status-badge"
                          style={{ 
                            background: statusConfig.bgColor, 
                            color: statusConfig.color,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.25rem'
                          }}
                        >
                          {test.status === 'active' && <CheckCircle size={14} />}
                          {test.status === 'draft' && <AlertCircle size={14} />}
                          {statusConfig.label}
                        </span>
                      </div>
                      <p className="test-card-description">{test.description}</p>
                    </div>

                    <div className="test-card-meta">
                      <div className="test-meta-item">
                        <HelpCircle size={16} />
                        <span>{test.questionCount || 0} questions</span>
                      </div>
                      <div className="test-meta-item">
                        <Clock size={16} />
                        <span>{timeLimitStr}</span>
                      </div>
                      <div className="test-meta-item">
                        <FileText size={16} />
                        <span>v{test.version || '1.0'}</span>
                      </div>
                    </div>

                    <div className="test-card-pillars">
                      <span className="pillar-tag">{test.type}</span>
                    </div>

                    <div className="test-card-footer">
                      <span className="test-updated">
                        Updated {new Date(test.updatedAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </span>
                      <div className="test-card-actions">
                        <motion.button
                          className="icon-button"
                          title="View"
                          onClick={() => handleViewTest(test)}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <Eye size={18} />
                        </motion.button>
                        <motion.button
                          className="icon-button"
                          title="Edit"
                          onClick={() => handleEditTest(test)}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          disabled={!statusConfig.canEdit}
                          style={{ opacity: statusConfig.canEdit ? 1 : 0.4 }}
                        >
                          <Edit size={18} />
                        </motion.button>
                        <motion.button
                          className="icon-button"
                          title={test.status === 'active' ? 'Deactivate' : 'Activate'}
                          onClick={() => handleToggleActive(test)}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          disabled={test.status === 'draft'}
                          style={{ opacity: test.status === 'draft' ? 0.4 : 1 }}
                        >
                          {test.status === 'active' ? <ToggleLeft size={18} /> : <ToggleRight size={18} />}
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
                              <DropdownMenu.Item className="dropdown-item" onClick={() => handleDuplicate(test)}>
                                <Copy size={16} />
                                Duplicate
                              </DropdownMenu.Item>
                              <DropdownMenu.Item className="dropdown-item" onClick={() => handleDelete(test)}>
                                <Trash2 size={16} />
                                Delete
                              </DropdownMenu.Item>
                            </DropdownMenu.Content>
                          </DropdownMenu.Portal>
                        </DropdownMenu.Root>
                      </div>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          ))}
        </div>

        {filteredTests.length === 0 && (
          <motion.div
            className="empty-state"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <FileText size={48} />
            <h3>No tests found</h3>
            <p>Try adjusting your search or filters</p>
          </motion.div>
        )}

        {/* Create Test Modal */}
        <Dialog.Root open={showCreateModal} onOpenChange={setShowCreateModal}>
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
                  <Dialog.Title className="dialog-title">
                    {editingTest ? 'Edit Test' : 'Create New Test'}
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
                  <div className="form-group">
                    <label className="form-label">Test Name</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g., Leadership Assessment v2"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      style={{ 
                        width: '100%', 
                        padding: '0.75rem 1rem', 
                        border: '1px solid #d1d5db', 
                        borderRadius: '8px',
                        fontSize: '0.875rem'
                      }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Test Type</label>
                    <div style={{ position: 'relative' }}>
                      <select 
                        value={formData.type}
                        onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                        style={{ 
                          width: '100%', 
                          padding: '0.75rem 1rem', 
                          border: '1px solid #d1d5db', 
                          borderRadius: '8px',
                          fontSize: '0.875rem',
                          backgroundColor: '#fff',
                          appearance: 'none',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="">Select type...</option>
                        <option value="AOIO">AOIO</option>
                        <option value="Leadership">Leadership</option>
                        <option value="Behavioral">Behavioral</option>
                        <option value="Technical">Technical</option>
                        <option value="Cognitive">Cognitive</option>
                      </select>
                      <ChevronDown 
                        size={18} 
                        style={{ 
                          position: 'absolute', 
                          right: '12px', 
                          top: '50%', 
                          transform: 'translateY(-50%)', 
                          pointerEvents: 'none',
                          color: '#6b7280'
                        }} 
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea
                      rows={3}
                      placeholder="Brief description of the assessment..."
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      style={{ 
                        width: '100%', 
                        padding: '0.75rem 1rem', 
                        border: '1px solid #d1d5db', 
                        borderRadius: '8px',
                        fontSize: '0.875rem',
                        resize: 'vertical'
                      }}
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
                    onClick={handleSaveTest}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {editingTest ? 'Save Changes' : 'Create Test'}
                  </motion.button>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </Layout>
  );
}

export default TestManagement;
