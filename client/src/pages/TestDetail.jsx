import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import * as Dialog from '@radix-ui/react-dialog';
import {
  ArrowLeft,
  Settings,
  HelpCircle,
  BarChart3,
  Play,
  Save,
  CheckCircle,
  AlertCircle,
  X,
  Plus,
  Edit,
  Trash2,
  GripVertical,
  Clock,
  Shield,
  Eye,
  Copy,
  Clipboard,
  MousePointer,
  Printer,
  ToggleLeft,
  ToggleRight,
  ChevronRight,
  AlertTriangle
} from 'lucide-react';
import Layout from '../components/Layout';

import { API_BASE } from '../config/api';

const STATUS_CONFIG = {
  draft: { label: 'Draft', color: '#b45309', bgColor: '#fef3c7', canEdit: true },
  completed: { label: 'Completed', color: '#1d4ed8', bgColor: '#dbeafe', canEdit: true },
  active: { label: 'Active', color: '#047857', bgColor: '#d1fae5', canEdit: false },
  inactive: { label: 'Inactive', color: '#6b7280', bgColor: '#f3f4f6', canEdit: true }
};

const PILLARS = [
  { id: 'alignment', name: 'Alignment', color: '#3b82f6' },
  { id: 'ownership', name: 'Ownership', color: '#10b981' },
  { id: 'integrity', name: 'Integrity', color: '#8b5cf6' },
  { id: 'openness', name: 'Openness', color: '#f59e0b' }
];

const LIKERT_SCALE = [
  { value: 1, label: 'Strongly Disagree' },
  { value: 2, label: 'Disagree' },
  { value: 3, label: 'Neutral' },
  { value: 4, label: 'Agree' },
  { value: 5, label: 'Strongly Agree' }
];

const BEHAVIORAL_BANDS = [
  { name: 'Exceptional', minScore: 81, maxScore: 100, color: '#047857' },
  { name: 'Strong', minScore: 61, maxScore: 80, color: '#10b981' },
  { name: 'Developing', minScore: 41, maxScore: 60, color: '#f59e0b' },
  { name: 'Needs Improvement', minScore: 21, maxScore: 40, color: '#ef4444' },
  { name: 'Critical', minScore: 0, maxScore: 20, color: '#991b1b' }
];

const validateTest = (test) => {
  const errors = [];
  if (!test.name) errors.push('Test name is required');
  if (!test.questions || test.questions.length === 0) errors.push('At least one question is required');
  return { isValid: errors.length === 0, errors };
};

function TestDetail() {
  const { testId } = useParams();
  const navigate = useNavigate();
  
  const [test, setTest] = useState(null);
  const [activeTab, setActiveTab] = useState('settings');
  const [hasChanges, setHasChanges] = useState(false);
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);
  const [showActivateModal, setShowActivateModal] = useState(false);
  const [validationResult, setValidationResult] = useState({ isValid: true, errors: [] });
  
  // Form states for Basic Settings
  const [settings, setSettings] = useState({
    name: '',
    description: '',
    timeLimit: { hours: 0, minutes: 25 },
    userAccessDuration: 7,
    disableCopy: true,
    disablePaste: true,
    disableRightClick: true,
    disablePrint: true
  });
  
  // Questions state
  const [questions, setQuestions] = useState([]);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [questionForm, setQuestionForm] = useState({
    text: '',
    pillar: 'alignment',
    isReversed: false
  });
  const [loading, setLoading] = useState(true);
  const [activeVersion, setActiveVersion] = useState(null);
  
  useEffect(() => {
    fetchTestData();
  }, [testId]);

  const fetchTestData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/assessments/${testId}`);
      const data = await response.json();
      
      if (data.success) {
        const assessment = data.data;
        const versions = assessment.versions || [];
        const latestVersion = versions[0];

        setTest({
          _id: assessment._id,
          id: assessment._id,
          name: assessment.name,
          description: assessment.description,
          type: assessment.code,
          status: (assessment.status || 'DRAFT').toLowerCase(),
          version: latestVersion?.versionNumber || 1,
          updatedAt: assessment.updatedAt,
          versions
        });

        setActiveVersion(latestVersion);
        
        setSettings({
          name: assessment.name,
          description: assessment.description || '',
          timeLimit: { hours: 0, minutes: latestVersion?.timeLimitMinutes || 60 },
          userAccessDuration: 7,
          disableCopy: true,
          disablePaste: true,
          disableRightClick: true,
          disablePrint: true
        });

        // Fetch questions if version exists
        let fetchedQuestions = [];
        if (latestVersion) {
          const versionRes = await fetch(`${API_BASE}/assessments/versions/${latestVersion._id}`);
          const versionData = await versionRes.json();
          if (versionData.success && versionData.data.questions) {
            fetchedQuestions = versionData.data.questions.map(q => ({
              id: q._id,
              _id: q._id,
              text: q.questionText,
              pillar: q.pillar?.toLowerCase() || 'alignment',
              isReversed: q.isReverseScored,
              number: q.displayOrder,
              order: q.displayOrder,
              isDeleted: false
            }));
            setQuestions(fetchedQuestions);
          }
        }
        
        setValidationResult(validateTest({ name: assessment.name, questions: fetchedQuestions }));
      }
    } catch (error) {
      console.error('Error fetching test:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!test) {
    return (
      <Layout>
        <div className="loading-state">
          <p>Loading test...</p>
        </div>
      </Layout>
    );
  }

  const statusConfig = STATUS_CONFIG[test.status] || STATUS_CONFIG.draft;
  const canEdit = statusConfig.canEdit;

  const tabs = [
    { id: 'settings', label: 'Basic Settings', icon: Settings },
    { id: 'questions', label: 'Questions', icon: HelpCircle, count: questions.filter(q => !q.isDeleted).length },
    { id: 'scoring', label: 'Scoring & Rules', icon: BarChart3 },
    { id: 'preview', label: 'Preview', icon: Play }
  ];

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    try {
      // Update assessment basic info
      await fetch(`${API_BASE}/assessments/${testId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: settings.name,
          description: settings.description
        })
      });

      // Create or update version
      let versionId = activeVersion?._id;
      if (!versionId) {
        // Create new version
        const versionRes = await fetch(`${API_BASE}/assessments/${testId}/versions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            versionNumber: '1.0',
            timeLimitMinutes: settings.timeLimit.hours * 60 + settings.timeLimit.minutes,
            status: 'DRAFT'
          })
        });
        const versionData = await versionRes.json();
        if (versionData.success) {
          versionId = versionData.data._id;
          setActiveVersion(versionData.data);
        }
      } else {
        // Update existing version duration
        await fetch(`${API_BASE}/assessments/versions/${versionId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            timeLimitMinutes: settings.timeLimit.hours * 60 + settings.timeLimit.minutes
          })
        });
      }

      // Save questions
      if (versionId) {
        for (const question of questions.filter(q => !q.isDeleted)) {
          if (question._id && !question._id.startsWith('q-')) {
            // Update existing question
            await fetch(`${API_BASE}/assessments/versions/${versionId}/questions/${question._id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                questionText: question.text,
                pillar: question.pillar.toUpperCase(),
                isReverseScored: question.isReversed,
                displayOrder: question.order
              })
            });
          } else {
            // Create new question
            const createRes = await fetch(`${API_BASE}/assessments/versions/${versionId}/questions`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                questionText: question.text,
                pillar: question.pillar.toUpperCase(),
                isReverseScored: question.isReversed,
                displayOrder: question.order || questions.indexOf(question) + 1
              })
            });
            const createData = await createRes.json();
            if (!createData.success) {
              console.error('Failed to create question:', createData.error);
            }
          }
        }
      }

      setHasChanges(false);
      setShowSaveConfirm(true);
      setTimeout(() => setShowSaveConfirm(false), 3000);
      // Refetch to get updated data with real IDs
      await fetchTestData();
    } catch (error) {
      console.error('Error saving test:', error);
      alert('Failed to save changes: ' + error.message);
    }
  };

  const handleMarkComplete = async () => {
    // Validate the test first
    const validation = validateTest({ ...test, questions });
    setValidationResult(validation);
    
    if (validation.isValid) {
      try {
        // Save current changes first
        await handleSave();
        // Update assessment status to COMPLETED
        await fetch(`${API_BASE}/assessments/${testId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'COMPLETED' })
        });
        navigate('/admin/tests');
      } catch (error) {
        console.error('Error marking complete:', error);
      }
    }
  };

  const handleAddQuestion = () => {
    setEditingQuestion(null);
    setQuestionForm({ text: '', pillar: 'alignment', isReversed: false });
    setShowQuestionModal(true);
  };

  const handleEditQuestion = (question) => {
    setEditingQuestion(question);
    setQuestionForm({
      text: question.text,
      pillar: question.pillar,
      isReversed: question.isReversed
    });
    setShowQuestionModal(true);
  };

  const handleSaveQuestion = () => {
    if (!questionForm.text.trim()) return;
    
    if (editingQuestion) {
      setQuestions(prev => prev.map(q => 
        q.id === editingQuestion.id 
          ? { ...q, ...questionForm }
          : q
      ));
    } else {
      const newQuestion = {
        id: `q-${Date.now()}`,
        number: questions.filter(q => !q.isDeleted).length + 1,
        ...questionForm,
        order: questions.length + 1,
        isDeleted: false
      };
      setQuestions(prev => [...prev, newQuestion]);
    }
    
    setShowQuestionModal(false);
    setHasChanges(true);
  };

  const handleDeleteQuestion = (questionId) => {
    setQuestions(prev => prev.map(q => 
      q.id === questionId ? { ...q, isDeleted: true } : q
    ));
    setHasChanges(true);
  };

  const handleActivate = async () => {
    try {
      if (!activeVersion?._id) {
        console.error('No version to activate');
        return;
      }
      
      const response = await fetch(`${API_BASE}/assessments/versions/${activeVersion._id}/activate`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
      });
      
      const data = await response.json();
      if (data.success) {
        setShowActivateModal(false);
        navigate('/admin/tests');
      } else {
        console.error('Failed to activate:', data.error);
        alert(data.error || 'Failed to activate test');
      }
    } catch (error) {
      console.error('Error activating test:', error);
    }
  };

  const handleDeactivate = async () => {
    try {
      if (!activeVersion?._id) return;
      
      // Archive the current version
      await fetch(`${API_BASE}/assessments/versions/${activeVersion._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'ARCHIVED' })
      });
      
      navigate('/admin/tests');
    } catch (error) {
      console.error('Error deactivating test:', error);
    }
  };

  const activeQuestions = questions.filter(q => !q.isDeleted);

  return (
    <Layout>
      <div className="test-detail-page">
        {/* Header */}
        <motion.div
          className="page-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="header-left">
            <motion.button
              className="back-button"
              onClick={() => navigate('/admin/tests')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ArrowLeft size={20} />
            </motion.button>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <h1 className="page-title">{test.name}</h1>
                <span 
                  className="status-badge"
                  style={{ 
                    background: statusConfig.bgColor, 
                    color: statusConfig.color,
                    padding: '0.25rem 0.75rem',
                    borderRadius: '9999px',
                    fontSize: '0.75rem',
                    fontWeight: '500'
                  }}
                >
                  {statusConfig.label}
                </span>
              </div>
              <p className="page-subtitle">Version {test.version} • Last updated {new Date(test.updatedAt).toLocaleDateString('en-IN')}</p>
            </div>
          </div>
          <div className="header-actions" style={{ display: 'flex', gap: '0.75rem' }}>
            {hasChanges && canEdit && (
              <motion.button
                className="primary-button"
                onClick={handleSave}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Save size={18} />
                Save Changes
              </motion.button>
            )}
            {test.status === 'draft' && (
              <motion.button
                className="secondary-button"
                onClick={handleMarkComplete}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <CheckCircle size={18} />
                Mark Complete
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Save Confirmation Toast */}
        <AnimatePresence>
          {showSaveConfirm && (
            <motion.div
              className="toast toast-success"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              style={{
                position: 'fixed',
                top: '1rem',
                right: '1rem',
                background: '#22c55e',
                color: '#fff',
                padding: '0.75rem 1.5rem',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                zIndex: 1000,
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
              }}
            >
              <CheckCircle size={18} />
              Changes saved successfully
            </motion.div>
          )}
        </AnimatePresence>

        {/* Validation Errors */}
        {!validationResult.isValid && validationResult.errors.length > 0 && (
          <motion.div
            className="validation-errors"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '8px',
              padding: '1rem',
              marginBottom: '1.5rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: '#dc2626' }}>
              <AlertTriangle size={18} />
              <span style={{ fontWeight: '600' }}>Validation Issues</span>
            </div>
            <ul style={{ margin: 0, paddingLeft: '1.5rem', color: '#991b1b', fontSize: '0.875rem' }}>
              {validationResult.errors.map((error, idx) => (
                <li key={idx}>{error}</li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* Tabs */}
        <div className="tabs-container" style={{ marginBottom: '1.5rem' }}>
          <div className="tabs" style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '0' }}>
            {tabs.map((tab) => (
              <motion.button
                key={tab.id}
                className={`tab-button ${activeTab === tab.id ? 'tab-button-active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem 1.25rem',
                  border: 'none',
                  background: activeTab === tab.id ? '#fff' : 'transparent',
                  borderBottom: activeTab === tab.id ? '2px solid #dc2626' : '2px solid transparent',
                  color: activeTab === tab.id ? '#dc2626' : '#6b7280',
                  fontWeight: activeTab === tab.id ? '600' : '500',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  transition: 'all 0.2s'
                }}
              >
                <tab.icon size={18} />
                {tab.label}
                {tab.count !== undefined && (
                  <span style={{
                    background: activeTab === tab.id ? '#fef2f2' : '#f3f4f6',
                    color: activeTab === tab.id ? '#dc2626' : '#6b7280',
                    padding: '0.125rem 0.5rem',
                    borderRadius: '9999px',
                    fontSize: '0.75rem'
                  }}>
                    {tab.count}
                  </span>
                )}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {/* Basic Settings Tab */}
          {activeTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="tab-content"
            >
              <div className="settings-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                {/* Left Column - Basic Info */}
                <div className="settings-card" style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1.25rem', color: '#111827' }}>Basic Information</h3>
                  
                  <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                    <label className="form-label" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Test Name</label>
                    <input
                      type="text"
                      className="form-input"
                      value={settings.name}
                      onChange={(e) => handleSettingChange('name', e.target.value)}
                      disabled={!canEdit}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '8px',
                        fontSize: '0.875rem',
                        background: canEdit ? '#fff' : '#f9fafb'
                      }}
                    />
                  </div>
                  
                  <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                    <label className="form-label" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Description</label>
                    <textarea
                      className="form-textarea"
                      rows={4}
                      value={settings.description}
                      onChange={(e) => handleSettingChange('description', e.target.value)}
                      disabled={!canEdit}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '8px',
                        fontSize: '0.875rem',
                        resize: 'vertical',
                        background: canEdit ? '#fff' : '#f9fafb'
                      }}
                    />
                  </div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>
                        <Clock size={16} style={{ display: 'inline', marginRight: '0.25rem', verticalAlign: 'middle' }} />
                        Time Limit
                      </label>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <input
                          type="number"
                          min="0"
                          max="4"
                          value={settings.timeLimit.hours}
                          onChange={(e) => handleSettingChange('timeLimit', { ...settings.timeLimit, hours: parseInt(e.target.value) || 0 })}
                          disabled={!canEdit}
                          style={{ width: '60px', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '6px', textAlign: 'center' }}
                        />
                        <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>hrs</span>
                        <input
                          type="number"
                          min="0"
                          max="59"
                          value={settings.timeLimit.minutes}
                          onChange={(e) => handleSettingChange('timeLimit', { ...settings.timeLimit, minutes: parseInt(e.target.value) || 0 })}
                          disabled={!canEdit}
                          style={{ width: '60px', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '6px', textAlign: 'center' }}
                        />
                        <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>mins</span>
                      </div>
                    </div>
                    
                    <div className="form-group">
                      <label className="form-label" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>User Access Duration</label>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <input
                          type="number"
                          min="1"
                          max="30"
                          value={settings.userAccessDuration}
                          onChange={(e) => handleSettingChange('userAccessDuration', parseInt(e.target.value) || 7)}
                          disabled={!canEdit}
                          style={{ width: '80px', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '6px', textAlign: 'center' }}
                        />
                        <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>days</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Right Column - Security Rules */}
                <div className="settings-card" style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1.25rem', color: '#111827', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Shield size={18} />
                    Security Rules (SEAL Requirement)
                  </h3>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {[
                      { key: 'disableCopy', icon: Copy, label: 'Disable Copy', description: 'Prevent copying text from questions' },
                      { key: 'disablePaste', icon: Clipboard, label: 'Disable Paste', description: 'Prevent pasting content' },
                      { key: 'disableRightClick', icon: MousePointer, label: 'Disable Right Click', description: 'Prevent context menu access' },
                      { key: 'disablePrint', icon: Printer, label: 'Disable Print', description: 'Prevent printing the assessment' }
                    ].map((rule) => (
                      <div 
                        key={rule.key}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '1rem',
                          background: settings[rule.key] ? '#f0fdf4' : '#f9fafb',
                          borderRadius: '8px',
                          border: `1px solid ${settings[rule.key] ? '#bbf7d0' : '#e5e7eb'}`
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <rule.icon size={18} style={{ color: settings[rule.key] ? '#22c55e' : '#9ca3af' }} />
                          <div>
                            <div style={{ fontWeight: '500', color: '#111827', fontSize: '0.875rem' }}>{rule.label}</div>
                            <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{rule.description}</div>
                          </div>
                        </div>
                        <motion.button
                          onClick={() => canEdit && handleSettingChange(rule.key, !settings[rule.key])}
                          whileTap={{ scale: 0.95 }}
                          disabled={!canEdit}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: canEdit ? 'pointer' : 'not-allowed',
                            color: settings[rule.key] ? '#22c55e' : '#9ca3af'
                          }}
                        >
                          {settings[rule.key] ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
                        </motion.button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Questions Tab */}
          {activeTab === 'questions' && (
            <motion.div
              key="questions"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="tab-content"
            >
              <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
                {/* Questions Header */}
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  padding: '1rem 1.5rem',
                  borderBottom: '1px solid #e5e7eb'
                }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '600', color: '#111827' }}>Questions</h3>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', color: '#6b7280' }}>
                      {activeQuestions.length} questions configured
                    </p>
                  </div>
                  {canEdit && (
                    <motion.button
                      className="primary-button"
                      onClick={handleAddQuestion}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                      <Plus size={18} />
                      Add Question
                    </motion.button>
                  )}
                </div>
                
                {/* Questions Table */}
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#f9fafb' }}>
                        <th style={{ padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', width: '50px' }}>#</th>
                        <th style={{ padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Question Text</th>
                        <th style={{ padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', width: '120px' }}>Pillar</th>
                        <th style={{ padding: '0.75rem 1rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', width: '100px' }}>Reverse</th>
                        {canEdit && (
                          <th style={{ padding: '0.75rem 1rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', width: '100px' }}>Actions</th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {activeQuestions.length > 0 ? (
                        activeQuestions.map((question, idx) => (
                          <tr key={question.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                            <td style={{ padding: '1rem', color: '#6b7280', fontSize: '0.875rem' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                {canEdit && <GripVertical size={16} style={{ color: '#d1d5db', cursor: 'grab' }} />}
                                {idx + 1}
                              </div>
                            </td>
                            <td style={{ padding: '1rem', color: '#111827', fontSize: '0.875rem', maxWidth: '400px' }}>
                              {question.text}
                            </td>
                            <td style={{ padding: '1rem' }}>
                              <span style={{
                                display: 'inline-block',
                                padding: '0.25rem 0.75rem',
                                background: '#f3f4f6',
                                borderRadius: '9999px',
                                fontSize: '0.75rem',
                                fontWeight: '500',
                                color: '#374151',
                                textTransform: 'capitalize'
                              }}>
                                {question.pillar}
                              </span>
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'center' }}>
                              {question.isReversed ? (
                                <span style={{ color: '#f59e0b', fontWeight: '500', fontSize: '0.875rem' }}>Yes</span>
                              ) : (
                                <span style={{ color: '#9ca3af', fontSize: '0.875rem' }}>No</span>
                              )}
                            </td>
                            {canEdit && (
                              <td style={{ padding: '1rem', textAlign: 'center' }}>
                                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                                  <motion.button
                                    onClick={() => handleEditQuestion(question)}
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', padding: '0.25rem' }}
                                  >
                                    <Edit size={16} />
                                  </motion.button>
                                  <motion.button
                                    onClick={() => handleDeleteQuestion(question.id)}
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626', padding: '0.25rem' }}
                                  >
                                    <Trash2 size={16} />
                                  </motion.button>
                                </div>
                              </td>
                            )}
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={canEdit ? 5 : 4} style={{ padding: '3rem', textAlign: 'center', color: '#6b7280' }}>
                            <HelpCircle size={32} style={{ marginBottom: '0.5rem', opacity: 0.5 }} />
                            <p style={{ margin: 0 }}>No questions added yet</p>
                            {canEdit && (
                              <motion.button
                                onClick={handleAddQuestion}
                                whileHover={{ scale: 1.02 }}
                                style={{ marginTop: '1rem', color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer', fontWeight: '500' }}
                              >
                                + Add your first question
                              </motion.button>
                            )}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Question Modal */}
              <Dialog.Root open={showQuestionModal} onOpenChange={setShowQuestionModal}>
                <Dialog.Portal>
                  <Dialog.Overlay asChild>
                    <motion.div className="dialog-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
                  </Dialog.Overlay>
                  <Dialog.Content asChild>
                    <motion.div
                      className="dialog-content"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      style={{ maxWidth: '500px' }}
                    >
                      <div className="dialog-header">
                        <Dialog.Title className="dialog-title">
                          {editingQuestion ? 'Edit Question' : 'Add Question'}
                        </Dialog.Title>
                        <Dialog.Close asChild>
                          <motion.button className="close-button" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                            <X size={20} />
                          </motion.button>
                        </Dialog.Close>
                      </div>
                      <div className="dialog-body">
                        <div className="form-group" style={{ marginBottom: '1rem' }}>
                          <label className="form-label" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Question Text</label>
                          <textarea
                            rows={4}
                            value={questionForm.text}
                            onChange={(e) => setQuestionForm(prev => ({ ...prev, text: e.target.value }))}
                            placeholder="Enter the question text..."
                            style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '8px', resize: 'vertical' }}
                          />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                          <div className="form-group">
                            <label className="form-label" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Pillar</label>
                            <select
                              value={questionForm.pillar}
                              onChange={(e) => setQuestionForm(prev => ({ ...prev, pillar: e.target.value }))}
                              style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '8px' }}
                            >
                              {PILLARS.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                              ))}
                            </select>
                          </div>
                          <div className="form-group">
                            <label className="form-label" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Reverse Scoring</label>
                            <select
                              value={questionForm.isReversed ? 'yes' : 'no'}
                              onChange={(e) => setQuestionForm(prev => ({ ...prev, isReversed: e.target.value === 'yes' }))}
                              style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '8px' }}
                            >
                              <option value="no">No</option>
                              <option value="yes">Yes</option>
                            </select>
                          </div>
                        </div>
                      </div>
                      <div className="dialog-footer" style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                        <Dialog.Close asChild>
                          <motion.button className="secondary-button" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                            Cancel
                          </motion.button>
                        </Dialog.Close>
                        <motion.button 
                          className="primary-button" 
                          onClick={handleSaveQuestion}
                          whileHover={{ scale: 1.02 }} 
                          whileTap={{ scale: 0.98 }}
                          disabled={!questionForm.text.trim()}
                        >
                          {editingQuestion ? 'Update' : 'Add'} Question
                        </motion.button>
                      </div>
                    </motion.div>
                  </Dialog.Content>
                </Dialog.Portal>
              </Dialog.Root>
            </motion.div>
          )}

          {/* Scoring & Rules Tab */}
          {activeTab === 'scoring' && (
            <motion.div
              key="scoring"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="tab-content"
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                {/* Likert Scale */}
                <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem', color: '#111827' }}>Likert Scale (Fixed)</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {LIKERT_SCALE.map((option) => (
                      <div 
                        key={option.value}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          padding: '0.75rem 1rem',
                          background: '#f9fafb',
                          borderRadius: '6px'
                        }}
                      >
                        <span style={{ fontWeight: '500', color: '#374151' }}>{option.label}</span>
                        <div style={{ display: 'flex', gap: '1rem', color: '#6b7280', fontSize: '0.875rem' }}>
                          <span>Score: {option.value}</span>
                          <span>Reversed: {option.reversedScore}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Behavioral Bands - Editable */}
                <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: '600', margin: 0, color: '#111827' }}>Behavioral Bands</h3>
                    {canEdit && <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Click to edit ranges</span>}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {Object.values(BEHAVIORAL_BANDS).map((band) => (
                      <div 
                        key={band.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '0.75rem 1rem',
                          background: band.bgColor,
                          borderRadius: '8px',
                          border: `1px solid ${band.color}30`
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: band.color }} />
                          <span style={{ fontWeight: '500', color: band.color }}>{band.label}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <input
                            type="number"
                            min="0"
                            max="18"
                            defaultValue={band.minScore}
                            disabled={!canEdit}
                            style={{
                              width: '50px',
                              padding: '0.375rem 0.5rem',
                              border: `1px solid ${band.color}40`,
                              borderRadius: '4px',
                              textAlign: 'center',
                              fontSize: '0.875rem',
                              background: canEdit ? '#fff' : 'transparent'
                            }}
                          />
                          <span style={{ color: '#6b7280' }}>-</span>
                          <input
                            type="number"
                            min="0"
                            max="18"
                            defaultValue={band.maxScore}
                            disabled={!canEdit}
                            style={{
                              width: '50px',
                              padding: '0.375rem 0.5rem',
                              border: `1px solid ${band.color}40`,
                              borderRadius: '4px',
                              textAlign: 'center',
                              fontSize: '0.875rem',
                              background: canEdit ? '#fff' : 'transparent'
                            }}
                          />
                          <span style={{ color: '#6b7280', fontSize: '0.75rem' }}>pts</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p style={{ margin: '0.75rem 0 0', fontSize: '0.75rem', color: '#9ca3af' }}>
                    Note: Ranges should be consecutive (e.g., 0-5, 6-10, 11-15, 16-18)
                  </p>
                </div>

                {/* Pillar Configuration */}
                <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb', gridColumn: '1 / -1' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1rem', color: '#111827' }}>Pillar Score Ranges</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
                    {PILLARS.map((pillar) => {
                      const pillarQuestions = activeQuestions.filter(q => q.pillar === pillar.id);
                      return (
                        <div 
                          key={pillar.id}
                          style={{
                            padding: '1rem',
                            background: '#f9fafb',
                            borderRadius: '8px',
                            textAlign: 'center'
                          }}
                        >
                          <div style={{ fontWeight: '600', color: '#111827', marginBottom: '0.5rem' }}>{pillar.name}</div>
                          <div style={{ fontSize: '2rem', fontWeight: '700', color: '#dc2626' }}>{pillarQuestions.length}</div>
                          <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>questions</div>
                          <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.5rem' }}>
                            Max: {pillarQuestions.length * 3} pts
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Escape Velocity */}
                <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e5e7eb', gridColumn: '1 / -1' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.25rem', color: '#111827' }}>Escape Velocity</h3>
                      <p style={{ margin: 0, fontSize: '0.875rem', color: '#6b7280' }}>
                        Minimum overall score percentage to be considered for leadership roles
                      </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={test.scoring?.escapeVelocity?.threshold || 60}
                        disabled={!canEdit}
                        style={{ width: '80px', padding: '0.5rem', border: '1px solid #d1d5db', borderRadius: '6px', textAlign: 'center' }}
                      />
                      <span style={{ color: '#6b7280' }}>%</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Preview Tab */}
          {activeTab === 'preview' && (
            <motion.div
              key="preview"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="tab-content"
            >
              <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                {/* Preview Header */}
                <div style={{ 
                  background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)', 
                  color: '#fff', 
                  padding: '2rem',
                  textAlign: 'center'
                }}>
                  <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.5rem' }}>{test.name}</h2>
                  <p style={{ margin: 0, opacity: 0.9 }}>{test.description}</p>
                </div>

                {/* Instructions Preview */}
                <div style={{ padding: '2rem' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#111827' }}>Instructions</h3>
                  <div style={{ background: '#f9fafb', borderRadius: '8px', padding: '1.5rem', marginBottom: '2rem' }}>
                    <ul style={{ margin: 0, paddingLeft: '1.25rem', color: '#374151', lineHeight: '1.8' }}>
                      <li>This assessment contains <strong>{activeQuestions.length} questions</strong></li>
                      <li>You have <strong>{settings.timeLimit.hours > 0 ? `${settings.timeLimit.hours} hour(s) ` : ''}{settings.timeLimit.minutes} minutes</strong> to complete</li>
                      <li>Answer all questions honestly based on your workplace behavior</li>
                      <li>There are no right or wrong answers</li>
                      <li>Your responses are confidential</li>
                    </ul>
                  </div>

                  {/* Sample Question Preview */}
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#111827' }}>Sample Question</h3>
                  {activeQuestions.length > 0 ? (
                    <div style={{ 
                      background: '#fff', 
                      border: '1px solid #e5e7eb', 
                      borderRadius: '12px', 
                      padding: '1.5rem',
                      marginBottom: '2rem'
                    }}>
                      <div style={{ marginBottom: '1rem' }}>
                        <span style={{ 
                          display: 'inline-block',
                          background: '#fef2f2',
                          color: '#dc2626',
                          padding: '0.25rem 0.75rem',
                          borderRadius: '9999px',
                          fontSize: '0.75rem',
                          fontWeight: '500',
                          marginBottom: '0.75rem'
                        }}>
                          Question 1 of {activeQuestions.length}
                        </span>
                        <p style={{ margin: 0, fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                          {activeQuestions[0].text}
                        </p>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {LIKERT_SCALE.map((option) => (
                          <label
                            key={option.value}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.75rem',
                              padding: '0.75rem 1rem',
                              border: '1px solid #e5e7eb',
                              borderRadius: '8px',
                              cursor: 'pointer',
                              transition: 'all 0.2s'
                            }}
                          >
                            <input type="radio" name="sample" style={{ accentColor: '#dc2626' }} />
                            <span style={{ color: '#374151' }}>{option.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
                      No questions to preview
                    </div>
                  )}

                  {/* Timer Preview */}
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#111827' }}>Timer Preview</h3>
                  <div style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    gap: '0.5rem',
                    background: '#f9fafb',
                    padding: '0.75rem 1.25rem',
                    borderRadius: '8px',
                    marginBottom: '2rem'
                  }}>
                    <Clock size={18} style={{ color: '#dc2626' }} />
                    <span style={{ fontSize: '1.25rem', fontWeight: '600', color: '#111827' }}>
                      {String(settings.timeLimit.hours).padStart(2, '0')}:{String(settings.timeLimit.minutes).padStart(2, '0')}:00
                    </span>
                  </div>

                  {/* Security Rules Preview */}
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: '#111827' }}>Active Security Rules</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {settings.disableCopy && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', background: '#fef2f2', color: '#dc2626', padding: '0.5rem 0.75rem', borderRadius: '6px', fontSize: '0.75rem' }}>
                        <Copy size={14} /> Copy Disabled
                      </span>
                    )}
                    {settings.disablePaste && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', background: '#fef2f2', color: '#dc2626', padding: '0.5rem 0.75rem', borderRadius: '6px', fontSize: '0.75rem' }}>
                        <Clipboard size={14} /> Paste Disabled
                      </span>
                    )}
                    {settings.disableRightClick && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', background: '#fef2f2', color: '#dc2626', padding: '0.5rem 0.75rem', borderRadius: '6px', fontSize: '0.75rem' }}>
                        <MousePointer size={14} /> Right Click Disabled
                      </span>
                    )}
                    {settings.disablePrint && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', background: '#fef2f2', color: '#dc2626', padding: '0.5rem 0.75rem', borderRadius: '6px', fontSize: '0.75rem' }}>
                        <Printer size={14} /> Print Disabled
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Activate Modal */}
        <Dialog.Root open={showActivateModal} onOpenChange={setShowActivateModal}>
          <Dialog.Portal>
            <Dialog.Overlay asChild>
              <motion.div className="dialog-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            </Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.div
                className="dialog-content"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                style={{ maxWidth: '450px' }}
              >
                <div className="dialog-header">
                  <Dialog.Title className="dialog-title">Activate Test</Dialog.Title>
                  <Dialog.Close asChild>
                    <motion.button className="close-button" whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                      <X size={20} />
                    </motion.button>
                  </Dialog.Close>
                </div>
                <div className="dialog-body">
                  <div style={{ textAlign: 'center', padding: '1rem' }}>
                    <div style={{ 
                      width: '64px', 
                      height: '64px', 
                      borderRadius: '50%', 
                      background: '#dcfce7', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      margin: '0 auto 1rem'
                    }}>
                      <CheckCircle size={32} style={{ color: '#22c55e' }} />
                    </div>
                    <h3 style={{ margin: '0 0 0.5rem', color: '#111827' }}>Ready to Activate?</h3>
                    <p style={{ margin: 0, color: '#6b7280', fontSize: '0.875rem' }}>
                      Once activated, this test will be live and assignable to workshops. You won't be able to edit questions while it's active.
                    </p>
                  </div>
                </div>
                <div className="dialog-footer" style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                  <Dialog.Close asChild>
                    <motion.button className="secondary-button" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                      Cancel
                    </motion.button>
                  </Dialog.Close>
                  <motion.button 
                    className="primary-button"
                    onClick={handleActivate}
                    whileHover={{ scale: 1.02 }} 
                    whileTap={{ scale: 0.98 }}
                    style={{ background: '#22c55e' }}
                  >
                    Activate Test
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

export default TestDetail;
