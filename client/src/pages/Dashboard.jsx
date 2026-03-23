import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  Building2,
  ClipboardList,
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  TrendingUp,
  Calendar,
  Send,
  PlayCircle
} from 'lucide-react';
import Layout from '../components/Layout';
import {
  clientsData,
  candidatesData,
  workshopsData,
  invitationsData,
  attemptsData,
  activityData,
  getDashboardStats
} from '../data/mockData';

function Dashboard() {
  const [stats, setStats] = useState({
    activeWorkshops: 0,
    pendingInvitations: 0,
    inProgressAssessments: 0,
    completedAttempts: 0,
    pendingReports: 0,
    totalCandidates: 0,
    totalClients: 0
  });

  useEffect(() => {
    setStats(getDashboardStats());
  }, []);

  const recentActivity = activityData.slice(0, 5);

  const activeWorkshopsList = workshopsData
    .filter(w => w.status === 'active')
    .slice(0, 5)
    .map(workshop => {
      const client = clientsData.find(c => c.id === workshop.clientId);
      const invitations = invitationsData.filter(i => i.workshopId === workshop.id);
      const completed = invitations.filter(i => i.status === 'completed').length;
      return {
        ...workshop,
        clientName: client?.companyName,
        progress: invitations.length > 0 ? Math.round((completed / invitations.length) * 100) : 0,
        totalInvited: invitations.length
      };
    });

  const statCards = [
    {
      label: 'Active Workshops',
      value: stats.activeWorkshops,
      icon: Calendar,
      color: 'blue',
      link: '/admin/clients'
    },
    {
      label: 'Pending Invitations',
      value: stats.pendingInvitations,
      icon: Send,
      color: 'yellow',
      link: '/admin/clients'
    },
    {
      label: 'In Progress',
      value: stats.inProgressAssessments,
      icon: PlayCircle,
      color: 'purple',
      link: '/admin/clients'
    },
    {
      label: 'Completed',
      value: stats.completedAttempts,
      icon: CheckCircle,
      color: 'green',
      link: '/admin/clients'
    }
  ];

  const getActivityIcon = (type) => {
    switch (type) {
      case 'workshop_created': return Calendar;
      case 'invitations_sent': return Send;
      case 'assessment_completed': return CheckCircle;
      case 'report_generated': return FileText;
      case 'candidate_added': return Users;
      default: return ClipboardList;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'workshop_created': return 'blue';
      case 'invitations_sent': return 'purple';
      case 'assessment_completed': return 'green';
      case 'report_generated': return 'yellow';
      case 'candidate_added': return 'neutral';
      default: return 'neutral';
    }
  };

  return (
    <Layout>
      <div className="dashboard-page">
        <motion.div
          className="page-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <h1 className="page-title">Dashboard</h1>
            <p className="page-subtitle">Overview of your assessment operations</p>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="stats-grid">
          {statCards.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                className={`stat-card stat-card-${stat.color}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02, y: -2 }}
              >
                <div className="stat-card-icon">
                  <Icon size={24} />
                </div>
                <div className="stat-card-content">
                  <div className="stat-card-value">{stat.value}</div>
                  <div className="stat-card-label">{stat.label}</div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Main Content Grid */}
        <div className="dashboard-grid">
          {/* Active Workshops */}
          <motion.div
            className="content-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="card-header">
              <h3 className="card-title">
                <Calendar size={20} />
                Active Workshops
              </h3>
              <Link to="/admin/clients" className="card-link">
                View All <ArrowRight size={16} />
              </Link>
            </div>
            <div className="card-body">
              {activeWorkshopsList.length > 0 ? (
                <div className="workshop-list">
                  {activeWorkshopsList.map((workshop) => (
                    <div key={workshop.id} className="workshop-item">
                      <div className="workshop-info">
                        <div className="workshop-name">{workshop.name}</div>
                        <div className="workshop-client">{workshop.clientName}</div>
                      </div>
                      <div className="workshop-progress">
                        <div className="progress-bar">
                          <div
                            className="progress-fill"
                            style={{ width: `${workshop.progress}%` }}
                          />
                        </div>
                        <span className="progress-text">{workshop.progress}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state-small">
                  <Calendar size={32} />
                  <p>No active workshops</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            className="content-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="card-header">
              <h3 className="card-title">
                <Clock size={20} />
                Recent Activity
              </h3>
            </div>
            <div className="card-body">
              {recentActivity.length > 0 ? (
                <div className="activity-list">
                  {recentActivity.map((activity) => {
                    const Icon = getActivityIcon(activity.type);
                    const color = getActivityColor(activity.type);
                    return (
                      <div key={activity.id} className="activity-item">
                        <div className={`activity-icon activity-icon-${color}`}>
                          <Icon size={16} />
                        </div>
                        <div className="activity-content">
                          <div className="activity-description">{activity.description}</div>
                          <div className="activity-time">
                            {new Date(activity.timestamp).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-state-small">
                  <Clock size={32} />
                  <p>No recent activity</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Quick Stats */}
          <motion.div
            className="content-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="card-header">
              <h3 className="card-title">
                <TrendingUp size={20} />
                Platform Overview
              </h3>
            </div>
            <div className="card-body">
              <div className="overview-stats">
                <div className="overview-stat">
                  <div className="overview-stat-icon">
                    <Building2 size={20} />
                  </div>
                  <div className="overview-stat-content">
                    <div className="overview-stat-value">{stats.totalClients}</div>
                    <div className="overview-stat-label">Active Clients</div>
                  </div>
                </div>
                <div className="overview-stat">
                  <div className="overview-stat-icon">
                    <Users size={20} />
                  </div>
                  <div className="overview-stat-content">
                    <div className="overview-stat-value">{stats.totalCandidates}</div>
                    <div className="overview-stat-label">Total Candidates</div>
                  </div>
                </div>
                <div className="overview-stat">
                  <div className="overview-stat-icon">
                    <FileText size={20} />
                  </div>
                  <div className="overview-stat-content">
                    <div className="overview-stat-value">{stats.pendingReports}</div>
                    <div className="overview-stat-label">Reports Pending</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}

export default Dashboard;
