import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  UserPlus,
  Calendar,
  Download,
  CheckCircle,
  XCircle,
  Users,
  LayoutGrid,
  FileText,
  Loader2,
  BarChart3
} from 'lucide-react';
import Layout from '../components/Layout';
import ClientOverviewTab from '../components/clients/ClientOverviewTab';
import ClientCandidatesTab from '../components/clients/ClientCandidatesTab';
import ClientWorkshopsTab from '../components/clients/ClientWorkshopsTab';
import ClientSummaryTab from '../components/clients/ClientSummaryTab';

import { API_BASE } from '../config/api';

function ClientDetail() {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [client, setClient] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchClientData();
  }, [clientId]);

  const fetchClientData = async () => {
    try {
      setLoading(true);
      const [clientRes, candidatesRes, workshopsRes] = await Promise.all([
        fetch(`${API_BASE}/clients/${clientId}`),
        fetch(`${API_BASE}/clients/${clientId}/candidates`),
        fetch(`${API_BASE}/clients/${clientId}/workshops`)
      ]);

      const clientData = await clientRes.json();
      const candidatesData = await candidatesRes.json();
      const workshopsData = await workshopsRes.json();

      if (clientData.success) {
        setClient(clientData.data);
      } else {
        setError('Client not found');
      }

      if (candidatesData.success) {
        setCandidates(candidatesData.data);
      }

      if (workshopsData.success) {
        setWorkshops(workshopsData.data);
      }
    } catch (err) {
      setError('Failed to fetch client data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="page-container">
          <div className="empty-state">
            <Loader2 size={48} className="animate-spin" />
            <p>Loading client...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !client) {
    return (
      <Layout>
        <div className="page-container">
          <div className="empty-state">
            <p>{error || 'Client not found'}</p>
            <button onClick={() => navigate('/admin/clients')} className="primary-button">
              Back to Clients
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    { id: 'candidates', label: 'Candidates', icon: Users, count: candidates.length },
    { id: 'workshops', label: 'Workshops', icon: Calendar, count: workshops.length },
    { id: 'summary', label: 'Summary', icon: BarChart3 }
  ];

  return (
    <Layout>
      <div className="page-container">
        <motion.div
          className="page-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-4">
            <motion.button
              className="icon-button"
              onClick={() => navigate('/admin/clients')}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <ArrowLeft size={20} />
            </motion.button>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="page-title-large">{client.name || client.companyName}</h1>
                <span className={`status-badge status-${client.status === 'active' ? 'green' : 'neutral'}`}>
                  {client.status === 'active' ? (
                    <>
                      <CheckCircle size={14} />
                      Active
                    </>
                  ) : (
                    <>
                      <XCircle size={14} />
                      Archived
                    </>
                  )}
                </span>
              </div>
              <p className="page-subtitle">{client.industry} • {client.companySize || client.organizationSize} employees</p>
            </div>
          </div>
          <div className="flex gap-2">
            <motion.button
              className="secondary-button"
              onClick={() => setActiveTab('candidates')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <UserPlus size={18} />
              Add Candidate
            </motion.button>
            <motion.button
              className="primary-button"
              onClick={() => setActiveTab('workshops')}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Calendar size={18} />
              Create Workshop
            </motion.button>
          </div>
        </motion.div>

        <motion.div
          className="tabs-container"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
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
                    <motion.div
                      className="tab-indicator"
                      layoutId="clientDetailTab"
                    />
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
              className="tabs-content"
            >
              {activeTab === 'overview' && (
                <ClientOverviewTab client={client} candidates={candidates} workshops={workshops} />
              )}
              {activeTab === 'candidates' && (
                <ClientCandidatesTab client={client} candidates={candidates} onRefresh={fetchClientData} />
              )}
              {activeTab === 'workshops' && (
                <ClientWorkshopsTab client={client} workshops={workshops} onRefresh={fetchClientData} />
              )}
              {activeTab === 'summary' && (
                <ClientSummaryTab client={client} candidates={candidates} workshops={workshops} />
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </Layout>
  );
}

export default ClientDetail;
