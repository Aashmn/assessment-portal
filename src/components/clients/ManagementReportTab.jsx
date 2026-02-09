import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Download,
  Share2,
  RefreshCw,
  User,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Lightbulb
} from 'lucide-react';
import { candidatesData, attemptsData, reportsData } from '../../data/clientsData';

function ManagementReportTab({ client }) {
  const [selectedReport, setSelectedReport] = useState(null);

  const clientReports = reportsData.filter(r => r.clientId === client.id);

  if (clientReports.length === 0) {
    return (
      <div className="tab-content">
        <div className="empty-state">
          <FileText size={48} />
          <p>No management reports available</p>
          <span className="text-sm text-neutral-500">
            Reports will appear here once candidates complete their assessments
          </span>
        </div>
      </div>
    );
  }

  const displayReport = selectedReport || clientReports[0];
  const candidate = candidatesData.find(c => c.id === displayReport.candidateId);
  const attempt = attemptsData.find(a => a.id === displayReport.attemptId);

  return (
    <div className="tab-content">
      <div className="report-layout">
        <div className="report-sidebar">
          <h3 className="sidebar-title">Available Reports</h3>
          <div className="report-list">
            {clientReports.map((report) => {
              const cand = candidatesData.find(c => c.id === report.candidateId);
              const isActive = displayReport.id === report.id;
              return (
                <motion.button
                  key={report.id}
                  className={`report-list-item ${isActive ? 'report-list-item-active' : ''}`}
                  onClick={() => setSelectedReport(report)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center gap-2">
                    <div className="avatar-sm">
                      <User size={14} />
                    </div>
                    <div className="text-left">
                      <div className="font-medium text-sm">{cand?.name}</div>
                      <div className="text-xs text-neutral-500">{report.assessmentType}</div>
                    </div>
                  </div>
                  <div className="text-xs text-neutral-500">
                    {new Date(report.generatedAt).toLocaleDateString()}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        <div className="report-main">
          <div className="report-header">
            <div>
              <h2 className="report-title">Management Report</h2>
              <p className="report-subtitle">
                {candidate?.name} • {displayReport.assessmentType} Assessment
              </p>
            </div>
            <div className="flex gap-2">
              <motion.button
                className="secondary-button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Share2 size={18} />
                Share
              </motion.button>
              <motion.button
                className="secondary-button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <RefreshCw size={18} />
                Regenerate
              </motion.button>
              <motion.button
                className="primary-button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Download size={18} />
                Download PDF
              </motion.button>
            </div>
          </div>

          <div className="report-content">
            <div className="report-section">
              <div className="report-metadata">
                <div className="metadata-item">
                  <span className="metadata-label">Generated:</span>
                  <span className="metadata-value">
                    {new Date(displayReport.generatedAt).toLocaleString()}
                  </span>
                </div>
                <div className="metadata-item">
                  <span className="metadata-label">Template Version:</span>
                  <span className="metadata-value">{displayReport.templateVersion}</span>
                </div>
                <div className="metadata-item">
                  <span className="metadata-label">Status:</span>
                  <span className={`status-badge status-green`}>
                    <CheckCircle size={14} />
                    {displayReport.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="report-section">
              <h3 className="report-section-title">
                <FileText size={20} />
                Executive Summary
              </h3>
              <div className="report-text">
                {displayReport.sections.executiveSummary}
              </div>
            </div>

            {attempt && (
              <div className="report-section">
                <h3 className="report-section-title">
                  <TrendingUp size={20} />
                  Pillar Performance
                </h3>
                <div className="pillar-performance-grid">
                  {Object.entries(attempt.pillarScores).map(([pillar, data]) => {
                    const getBandColor = (band) => {
                      const colors = {
                        'Very High': 'green',
                        'High': 'blue',
                        'Medium-High': 'yellow',
                        'Medium': 'yellow',
                        'Low': 'red'
                      };
                      return colors[band] || 'neutral';
                    };

                    return (
                      <div key={pillar} className="pillar-performance-card">
                        <div className="pillar-header">
                          <div className="pillar-name">
                            {pillar.charAt(0).toUpperCase() + pillar.slice(1)}
                          </div>
                          <div className={`pillar-badge badge-${getBandColor(data.band)}`}>
                            {data.band}
                          </div>
                        </div>
                        <div className="pillar-score-display">{data.score}</div>
                        <div className="pillar-bar">
                          <div
                            className={`pillar-bar-fill pillar-bar-${getBandColor(data.band)}`}
                            style={{ width: `${data.score}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="report-section">
              <h3 className="report-section-title">
                <CheckCircle size={20} />
                Key Strengths
              </h3>
              <ul className="report-list">
                {displayReport.sections.strengths.map((strength, index) => (
                  <li key={index} className="report-list-item report-list-item-success">
                    <CheckCircle size={16} />
                    {strength}
                  </li>
                ))}
              </ul>
            </div>

            <div className="report-section">
              <h3 className="report-section-title">
                <AlertCircle size={20} />
                Areas to Watch
              </h3>
              <ul className="report-list">
                {displayReport.sections.watchOuts.map((watchOut, index) => (
                  <li key={index} className="report-list-item report-list-item-warning">
                    <AlertCircle size={16} />
                    {watchOut}
                  </li>
                ))}
              </ul>
            </div>

            <div className="report-section">
              <h3 className="report-section-title">
                <Lightbulb size={20} />
                Recommendations
              </h3>
              <ul className="report-list">
                {displayReport.sections.recommendations.map((recommendation, index) => (
                  <li key={index} className="report-list-item report-list-item-info">
                    <Lightbulb size={16} />
                    {recommendation}
                  </li>
                ))}
              </ul>
            </div>

            <div className="report-section">
              <div className="report-footer">
                <p className="text-sm text-neutral-500">
                  This report was generated on {new Date(displayReport.generatedAt).toLocaleString()}
                  using template version {displayReport.templateVersion}.
                  All data is locked to the assessment version at the time of completion.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ManagementReportTab;
