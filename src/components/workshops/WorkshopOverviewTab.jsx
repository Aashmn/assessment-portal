import { motion } from 'framer-motion';
import {
  Calendar,
  Clock,
  Users,
  FileText,
  CheckCircle,
  AlertCircle,
  Settings,
  Target
} from 'lucide-react';

function WorkshopOverviewTab({ workshop, client, stats, assessments }) {
  const getReportRuleLabel = (rule) => {
    switch (rule) {
      case 'immediate': return 'Immediate on completion';
      case 'delayed': return `Delayed by ${workshop.reportDelayDays} days`;
      case 'manual': return 'Manual release only';
      default: return rule;
    }
  };

  const completionRate = stats.totalInvited > 0 
    ? Math.round((stats.completed / stats.totalInvited) * 100) 
    : 0;

  const daysRemaining = Math.ceil(
    (new Date(workshop.endDate) - new Date()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="workshop-overview-tab">
      <div className="overview-grid">
        {/* Progress Card */}
        <motion.div
          className="content-card overview-progress-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h3 className="card-title">
            <Target size={20} />
            Progress Overview
          </h3>
          <div className="progress-overview">
            <div className="progress-circle-container">
              <svg className="progress-circle" viewBox="0 0 100 100">
                <circle
                  className="progress-circle-bg"
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  strokeWidth="10"
                />
                <circle
                  className="progress-circle-fill"
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  strokeWidth="10"
                  strokeDasharray={`${completionRate * 2.83} 283`}
                  transform="rotate(-90 50 50)"
                />
              </svg>
              <div className="progress-circle-text">
                <span className="progress-value">{completionRate}%</span>
                <span className="progress-label">Complete</span>
              </div>
            </div>
            <div className="progress-breakdown">
              <div className="progress-item">
                <span className="progress-dot progress-dot-pending"></span>
                <span className="progress-item-label">Pending</span>
                <span className="progress-item-value">{stats.pending}</span>
              </div>
              <div className="progress-item">
                <span className="progress-dot progress-dot-sent"></span>
                <span className="progress-item-label">Sent</span>
                <span className="progress-item-value">{stats.sent}</span>
              </div>
              <div className="progress-item">
                <span className="progress-dot progress-dot-progress"></span>
                <span className="progress-item-label">In Progress</span>
                <span className="progress-item-value">{stats.inProgress}</span>
              </div>
              <div className="progress-item">
                <span className="progress-dot progress-dot-completed"></span>
                <span className="progress-item-label">Completed</span>
                <span className="progress-item-value">{stats.completed}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Workshop Details Card */}
        <motion.div
          className="content-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h3 className="card-title">
            <FileText size={20} />
            Workshop Details
          </h3>
          <div className="details-grid">
            <div className="detail-item">
              <span className="detail-label">Client</span>
              <span className="detail-value">{client.companyName}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Status</span>
              <span className={`status-badge status-${workshop.status === 'active' ? 'green' : workshop.status === 'draft' ? 'yellow' : 'neutral'}`}>
                {workshop.status}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Start Date</span>
              <span className="detail-value">
                {new Date(workshop.startDate).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">End Date</span>
              <span className="detail-value">
                {new Date(workshop.endDate).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Days Remaining</span>
              <span className="detail-value">
                {daysRemaining > 0 ? `${daysRemaining} days` : 'Ended'}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Report Release</span>
              <span className="detail-value">{getReportRuleLabel(workshop.reportReleaseRule)}</span>
            </div>
          </div>
          {workshop.description && (
            <div className="detail-description">
              <span className="detail-label">Description</span>
              <p>{workshop.description}</p>
            </div>
          )}
        </motion.div>

        {/* Assessments Card */}
        <motion.div
          className="content-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="card-title">
            <CheckCircle size={20} />
            Assigned Assessments
          </h3>
          <div className="assessments-list">
            {assessments.map((assessment) => (
              <div key={assessment.id} className="assessment-item">
                <div className="assessment-icon">
                  <FileText size={20} />
                </div>
                <div className="assessment-info">
                  <div className="assessment-name">{assessment.name}</div>
                  <div className="assessment-meta">
                    <span><Clock size={14} /> {assessment.duration} min</span>
                    <span><FileText size={14} /> {assessment.questionCount} questions</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Configuration Card */}
        <motion.div
          className="content-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="card-title">
            <Settings size={20} />
            Configuration
          </h3>
          <div className="config-list">
            <div className="config-item">
              <span className="config-label">Report Release Rule</span>
              <span className={`config-badge config-badge-${workshop.reportReleaseRule}`}>
                {workshop.reportReleaseRule}
              </span>
            </div>
            {workshop.reportReleaseRule === 'delayed' && (
              <div className="config-item">
                <span className="config-label">Delay Period</span>
                <span className="config-value">{workshop.reportDelayDays} days</span>
              </div>
            )}
            <div className="config-item">
              <span className="config-label">Assessment Types</span>
              <span className="config-value">{assessments.length} assigned</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default WorkshopOverviewTab;
