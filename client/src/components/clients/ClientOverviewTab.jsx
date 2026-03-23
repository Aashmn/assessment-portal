import { motion } from 'framer-motion';
import {
  Users,
  Calendar,
  CheckCircle,
  Clock,
  TrendingUp,
  FileText,
  Building2,
  Mail,
  Phone,
  Globe,
  AlertCircle
} from 'lucide-react';
import {
  getActivityByClient,
  invitationsData,
  attemptsData
} from '../../data/mockData';

function ClientOverviewTab({ client, candidates, workshops }) {
  const activity = getActivityByClient(client.id).slice(0, 5);
  
  const activeWorkshops = workshops.filter(w => w.status === 'active').length;
  const completedWorkshops = workshops.filter(w => w.status === 'closed').length;
  
  const clientInvitations = invitationsData.filter(inv => {
    const workshop = workshops.find(w => w.id === inv.workshopId);
    return workshop !== undefined;
  });
  
  const completedAssessments = clientInvitations.filter(inv => inv.status === 'completed').length;
  const inProgressAssessments = clientInvitations.filter(inv => inv.status === 'in_progress').length;

  const stats = [
    {
      label: 'Total Candidates',
      value: candidates.length,
      icon: Users,
      color: 'blue'
    },
    {
      label: 'Active Workshops',
      value: activeWorkshops,
      icon: Calendar,
      color: 'green'
    },
    {
      label: 'Assessments Completed',
      value: completedAssessments,
      icon: CheckCircle,
      color: 'purple'
    },
    {
      label: 'In Progress',
      value: inProgressAssessments,
      icon: Clock,
      color: 'yellow'
    }
  ];

  const getActivityIcon = (type) => {
    switch (type) {
      case 'workshop_created': return Calendar;
      case 'invitations_sent': return Mail;
      case 'assessment_completed': return CheckCircle;
      case 'report_generated': return FileText;
      case 'candidate_added': return Users;
      default: return AlertCircle;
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
    <div className="client-overview-tab">
      {/* Stats Grid */}
      <div className="stats-grid">
        {stats.map((stat, index) => {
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

      <div className="overview-grid">
        {/* Client Information */}
        <motion.div
          className="content-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="card-title">
            <Building2 size={20} />
            Client Information
          </h3>
          <div className="info-list">
            <div className="info-item">
              <span className="info-label">Company</span>
              <span className="info-value">{client.companyName}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Industry</span>
              <span className="info-value">{client.industry}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Size</span>
              <span className="info-value">{client.organizationSize} employees</span>
            </div>
            <div className="info-item">
              <span className="info-label">Country</span>
              <span className="info-value">{client.country}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Timezone</span>
              <span className="info-value">{client.timezone}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Report Delay</span>
              <span className="info-value">
                {client.defaultReportDelayDays === 0 
                  ? 'Immediate' 
                  : `${client.defaultReportDelayDays} days`}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Primary Contact */}
        <motion.div
          className="content-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h3 className="card-title">
            <Users size={20} />
            Primary Contact
          </h3>
          <div className="contact-card">
            <div className="contact-avatar">
              <Users size={24} />
            </div>
            <div className="contact-info">
              <div className="contact-name">{client.primaryContactName}</div>
              <div className="contact-detail">
                <Mail size={14} />
                {client.primaryContactEmail}
              </div>
              {client.primaryContactPhone && (
                <div className="contact-detail">
                  <Phone size={14} />
                  {client.primaryContactPhone}
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          className="content-card content-card-wide"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h3 className="card-title">
            <Clock size={20} />
            Recent Activity
          </h3>
          {activity.length > 0 ? (
            <div className="activity-list">
              {activity.map((item) => {
                const Icon = getActivityIcon(item.type);
                const color = getActivityColor(item.type);
                return (
                  <div key={item.id} className="activity-item">
                    <div className={`activity-icon activity-icon-${color}`}>
                      <Icon size={16} />
                    </div>
                    <div className="activity-content">
                      <div className="activity-description">{item.description}</div>
                      <div className="activity-time">
                        {new Date(item.timestamp).toLocaleDateString('en-IN', {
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
        </motion.div>
      </div>
    </div>
  );
}

export default ClientOverviewTab;
