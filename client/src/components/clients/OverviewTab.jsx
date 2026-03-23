import { motion } from 'framer-motion';
import {
  Users,
  Clock,
  CheckCircle,
  FileText,
  Mail,
  TrendingUp,
  UserCheck
} from 'lucide-react';
import { candidatesData, invitationsData, attemptsData, activityData } from '../../data/clientsData';

function OverviewTab({ client }) {
  const clientCandidates = candidatesData.filter(c => c.clientId === client.id);
  const clientInvitations = invitationsData.filter(i => i.clientId === client.id);
  const clientAttempts = attemptsData.filter(a => a.clientId === client.id);
  const clientActivity = activityData.filter(a => a.clientId === client.id);

  const invitedCount = clientCandidates.filter(c => c.status !== 'not_invited').length;
  const inProgressCount = clientCandidates.filter(c => c.status === 'in_progress').length;
  const completedCount = clientCandidates.filter(c => c.status === 'completed').length;
  const reportsCount = clientAttempts.length;

  const metrics = [
    {
      label: 'Invited',
      value: invitedCount,
      icon: Mail,
      color: 'blue',
      description: 'Candidates invited to assessments'
    },
    {
      label: 'In Progress',
      value: inProgressCount,
      icon: Clock,
      color: 'yellow',
      description: 'Assessments currently active'
    },
    {
      label: 'Completed',
      value: completedCount,
      icon: CheckCircle,
      color: 'green',
      description: 'Assessments finished'
    },
    {
      label: 'Reports Generated',
      value: reportsCount,
      icon: FileText,
      color: 'purple',
      description: 'Management reports available'
    }
  ];

  const getActivityIcon = (type) => {
    switch (type) {
      case 'invitation_sent':
        return Mail;
      case 'assessment_completed':
        return CheckCircle;
      case 'report_generated':
        return FileText;
      case 'candidate_added':
        return UserCheck;
      default:
        return TrendingUp;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'invitation_sent':
        return 'blue';
      case 'assessment_completed':
        return 'green';
      case 'report_generated':
        return 'purple';
      case 'candidate_added':
        return 'yellow';
      default:
        return 'neutral';
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));

    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="tab-content">
      <div className="metrics-grid">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <motion.div
              key={metric.label}
              className="metric-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className={`metric-icon metric-icon-${metric.color}`}>
                <Icon size={24} />
              </div>
              <div className="metric-content">
                <div className="metric-value">{metric.value}</div>
                <div className="metric-label">{metric.label}</div>
                <div className="metric-description">{metric.description}</div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="content-card">
        <div className="card-header">
          <h3 className="card-title">Recent Activity</h3>
          <p className="card-subtitle">Latest actions and events for this client</p>
        </div>

        <div className="activity-feed">
          {clientActivity.length > 0 ? (
            clientActivity.map((activity, index) => {
              const Icon = getActivityIcon(activity.type);
              const color = getActivityColor(activity.type);
              return (
                <motion.div
                  key={activity.id}
                  className="activity-item"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <div className={`activity-icon activity-icon-${color}`}>
                    <Icon size={16} />
                  </div>
                  <div className="activity-content">
                    <p className="activity-description">{activity.description}</p>
                    <span className="activity-timestamp">{formatTimestamp(activity.timestamp)}</span>
                  </div>
                </motion.div>
              );
            })
          ) : (
            <div className="empty-state-small">
              <Users size={32} />
              <p>No activity yet</p>
              <span className="text-sm text-neutral-500">
                Activity will appear here as candidates are invited and complete assessments
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="info-grid">
        <div className="content-card">
          <div className="card-header">
            <h3 className="card-title">Client Information</h3>
          </div>
          <div className="info-list">
            <div className="info-item">
              <span className="info-label">Primary Contact</span>
              <span className="info-value">{client.primaryContact}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Email</span>
              <span className="info-value">{client.email}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Phone</span>
              <span className="info-value">{client.phone || 'Not provided'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Created</span>
              <span className="info-value">{new Date(client.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        <div className="content-card">
          <div className="card-header">
            <h3 className="card-title">Assessments Enabled</h3>
          </div>
          <div className="assessments-list">
            {client.assessmentsEnabled.length > 0 ? (
              client.assessmentsEnabled.map((assessment) => (
                <div key={assessment} className="assessment-badge">
                  <CheckCircle size={16} />
                  {assessment}
                </div>
              ))
            ) : (
              <p className="text-neutral-500 text-sm">No assessments enabled yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default OverviewTab;
