import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Users,
  FileText,
  Send,
  CheckCircle,
  AlertCircle,
  MoreVertical,
  Edit,
  Trash2,
  Download,
  Eye,
  Mail,
  RefreshCw,
  Plus,
  X,
  ChevronRight,
  BarChart3
} from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import Layout from '../components/Layout';
import WorkshopOverviewTab from '../components/workshops/WorkshopOverviewTab';
import WorkshopTimelineTab from '../components/workshops/WorkshopTimelineTab';
import WorkshopInvitationsTab from '../components/workshops/WorkshopInvitationsTab';
import WorkshopReportsTab from '../components/workshops/WorkshopReportsTab';
import WorkshopSummaryTab from '../components/workshops/WorkshopSummaryTab';
import { assessmentTypes } from '../data/mockData';

import { API_BASE } from '../config/api';

function WorkshopDetail() {
  const { clientId, workshopId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  const [workshop, setWorkshop] = useState(null);
  const [client, setClient] = useState(null);
  const [invitations, setInvitations] = useState([]);
  const [assessmentData, setAssessmentData] = useState([]);
  const [clientCandidates, setClientCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchWorkshopData();
  }, [clientId, workshopId]);

  const fetchWorkshopData = async () => {
    try {
      setLoading(true);
      const [workshopRes, clientRes, workshopCandidatesRes, clientCandidatesRes, assessmentsRes] = await Promise.all([
        fetch(`${API_BASE}/workshops/${workshopId}`),
        fetch(`${API_BASE}/clients/${clientId}`),
        fetch(`${API_BASE}/workshops/${workshopId}/candidates`),
        fetch(`${API_BASE}/clients/${clientId}/candidates`),
        fetch(`${API_BASE}/workshops/${workshopId}/assessments`)
      ]);

      const workshopData = await workshopRes.json();
      const clientData = await clientRes.json();
      const workshopCandidatesData = await workshopCandidatesRes.json();
      const clientCandidatesData = await clientCandidatesRes.json();
      const assessmentsDataRes = await assessmentsRes.json();

      if (workshopData.success) {
        setWorkshop(workshopData.data);
      } else {
        setError('Workshop not found');
      }

      if (clientData.success) {
        setClient(clientData.data);
      }

      if (workshopCandidatesData.success) {
        setInvitations(workshopCandidatesData.data || []);
      }

      if (clientCandidatesData.success) {
        setClientCandidates(clientCandidatesData.data || []);
      }

      if (assessmentsDataRes.success) {
        setAssessmentData(assessmentsDataRes.data || []);
      }
    } catch (err) {
      setError('Failed to load workshop');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="error-state">
          <AlertCircle size={48} />
          <h2>Loading workshop...</h2>
        </div>
      </Layout>
    );
  }

  if (error || !workshop || !client) {
    return (
      <Layout>
        <div className="error-state">
          <AlertCircle size={48} />
          <h2>Workshop not found</h2>
          <p>The workshop you're looking for doesn't exist.</p>
          <Link to={`/admin/clients/${clientId}`} className="primary-button">
            Back to Client
          </Link>
        </div>
      </Layout>
    );
  }

  const getStatusColor = (status) => {
    const normalized = (status || '').toLowerCase();
    switch (normalized) {
      case 'active':
        return 'green';
      case 'draft':
        return 'yellow';
      case 'closed':
        return 'neutral';
      default: return 'neutral';
    }
  };

  const workshopAssessments = (workshop.assessmentTypes || []).map(typeId => 
    assessmentTypes.find(t => t.id === typeId)
  ).filter(Boolean);

  const apiStats = workshop.stats || {};
  const stats = {
    totalInvited: apiStats.totalInvited ?? invitations.length,
    pending: apiStats.notInvited ?? invitations.filter(i => i.status === 'NOT_INVITED').length,
    invited: apiStats.invited ?? invitations.filter(i => i.status === 'INVITED').length,
    inProgress: apiStats.inProgress ?? invitations.filter(i => i.status === 'IN_PROGRESS').length,
    completed: apiStats.completed ?? invitations.filter(i => i.status === 'COMPLETED').length
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: FileText },
    // { id: 'timeline', label: 'Timeline', icon: Calendar },
    { id: 'invitations', label: 'Invitations', icon: Send, count: stats.totalInvited },
    { id: 'reports', label: 'Tests & Reports', icon: FileText, count: stats.completed },
    { id: 'summary', label: 'Summary', icon: BarChart3 }
  ];

  return (
    <Layout>
      <div className="workshop-detail-page">
        {/* Breadcrumb & Header */}
        <motion.div
          className="page-header-with-breadcrumb"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="breadcrumb">
            <Link to="/admin/clients" className="breadcrumb-link">Clients</Link>
            <ChevronRight size={16} />
            <Link to={`/admin/clients/${clientId}`} className="breadcrumb-link">
              {client.name || client.companyName}
            </Link>
            <ChevronRight size={16} />
            <span className="breadcrumb-current">{workshop.name}</span>
          </div>

          <div className="page-header">
            <div className="page-header-content">
              <button
                className="back-button"
                onClick={() => navigate(`/admin/clients/${clientId}`)}
              >
                <ArrowLeft size={20} />
              </button>
              <div>
                <div className="page-title-row">
                  <h1 className="page-title">{workshop.name}</h1>
                  <span className={`status-badge status-${getStatusColor(workshop.status)}`}>
                    {workshop.status?.toLowerCase() === 'active' && <CheckCircle size={14} />}
                    {workshop.status?.toLowerCase() === 'draft' && <AlertCircle size={14} />}
                    {workshop.status?.toLowerCase() || workshop.status}
                  </span>
                </div>
                <p className="page-subtitle">
                  {new Date(workshop.startDatetime || workshop.startDate).toLocaleDateString('en-IN', { 
                    day: 'numeric', month: 'short', year: 'numeric' 
                  })} - {new Date(workshop.endDatetime || workshop.endDate).toLocaleDateString('en-IN', { 
                    day: 'numeric', month: 'short', year: 'numeric' 
                  })}
                </p>
              </div>
            </div>
            <div className="page-header-actions">
              {/* Edit button removed - use edit from workshop list dropdown */}
            </div>
          </div>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          className="workshop-quick-stats"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="quick-stat">
            <div className="quick-stat-value">{stats.totalInvited}</div>
            <div className="quick-stat-label">Total Invited</div>
          </div>
          <div className="quick-stat">
            <div className="quick-stat-value">{stats.pending}</div>
            <div className="quick-stat-label">Pending</div>
          </div>
          <div className="quick-stat">
            <div className="quick-stat-value">{stats.inProgress}</div>
            <div className="quick-stat-label">In Progress</div>
          </div>
          <div className="quick-stat">
            <div className="quick-stat-value">{stats.completed}</div>
            <div className="quick-stat-label">Completed</div>
          </div>
          <div className="quick-stat">
            <div className="quick-stat-value">
              {stats.totalInvited > 0 
                ? Math.round((stats.completed / stats.totalInvited) * 100) 
                : 0}%
            </div>
            <div className="quick-stat-label">Completion Rate</div>
          </div>
        </motion.div>

        {/* Tabs */}
        <motion.div
          className="tabs-container"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="tabs-header">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <motion.button
                  key={tab.id}
                  className={`tab-button ${activeTab === tab.id ? 'tab-button-active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Icon size={18} />
                  {tab.label}
                  {tab.count !== undefined && (
                    <span className="tab-count">{tab.count}</span>
                  )}
                  {activeTab === tab.id && (
                    <motion.div className="tab-indicator" layoutId="workshopTabIndicator" />
                  )}
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="tab-content"
            >
              {activeTab === 'overview' && (
                <WorkshopOverviewTab 
                  workshop={workshop} 
                  client={client}
                  stats={stats}
                  assessments={workshopAssessments}
                />
              )}
              {activeTab === 'timeline' && (
                <WorkshopTimelineTab workshop={workshop} />
              )}
              {activeTab === 'invitations' && (
                <WorkshopInvitationsTab 
                  workshop={workshop}
                  client={client}
                  invitations={invitations}
                  candidates={clientCandidates}
                  onRefresh={fetchWorkshopData}
                />
              )}
              {activeTab === 'reports' && (
                <WorkshopReportsTab 
                  workshop={workshop}
                  invitations={invitations}
                  assessmentData={assessmentData}
                />
              )}
              {activeTab === 'summary' && (
                <WorkshopSummaryTab 
                  workshop={workshop}
                  invitations={invitations}
                  assessmentData={assessmentData}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </Layout>
  );
}

export default WorkshopDetail;
