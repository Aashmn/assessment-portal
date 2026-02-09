import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Dialog from '@radix-ui/react-dialog';
import {
  Eye,
  FileText,
  Download,
  User,
  Calendar,
  Award,
  X,
  TrendingUp,
  Target
} from 'lucide-react';
import { candidatesData, attemptsData } from '../../data/clientsData';
import { QUESTIONS as aoioQuestions } from '../../constants/aoioQuestions';

function TestsReportsTab({ client }) {
  const [activeSubTab, setActiveSubTab] = useState('aoio');
  const [showDetailedDataModal, setShowDetailedDataModal] = useState(false);
  const [selectedAttempt, setSelectedAttempt] = useState(null);

  const clientAttempts = attemptsData.filter(a => a.clientId === client.id);
  const aoioAttempts = clientAttempts.filter(a => a.assessmentType === 'AOIO');
  const leadershipAttempts = clientAttempts.filter(a => a.assessmentType === 'Leadership');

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

  const openDetailedData = (attempt) => {
    setSelectedAttempt(attempt);
    setShowDetailedDataModal(true);
  };

  const exportToCSV = (attempt) => {
    console.log('Exporting to CSV:', attempt);
  };

  const AttemptRow = ({ attempt }) => {
    const candidate = candidatesData.find(c => c.id === attempt.candidateId);

    return (
      <motion.tr
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        whileHover={{ backgroundColor: '#f9fafb' }}
      >
        <td>
          <div className="flex items-center gap-2">
            <div className="avatar-sm">
              <User size={16} />
            </div>
            <div>
              <div className="font-medium">{candidate?.name}</div>
              <div className="text-sm text-neutral-500">{candidate?.email}</div>
            </div>
          </div>
        </td>
        <td>
          <code className="text-xs bg-neutral-100 px-2 py-1 rounded">{attempt.id}</code>
        </td>
        <td>
          {attempt.completedAt
            ? new Date(attempt.completedAt).toLocaleDateString()
            : '-'}
        </td>
        <td>
          <div className="flex items-center gap-2">
            <span className="font-medium">{attempt.overallScore}</span>
            <span className={`badge badge-${getBandColor(attempt.overallBand)}`}>
              {attempt.overallBand}
            </span>
          </div>
        </td>
        <td>
          <div className="flex gap-2">
            <motion.button
              className="icon-button"
              onClick={() => openDetailedData(attempt)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              title="View Detailed Data"
            >
              <Eye size={18} />
            </motion.button>
            <motion.button
              className="icon-button"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              title="Management Report"
            >
              <FileText size={18} />
            </motion.button>
            <motion.button
              className="icon-button"
              onClick={() => exportToCSV(attempt)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              title="Download PDF"
            >
              <Download size={18} />
            </motion.button>
          </div>
        </td>
      </motion.tr>
    );
  };

  const subTabs = [
    { id: 'aoio', label: 'AOIO', count: aoioAttempts.length },
    { id: 'leadership', label: 'Leadership', count: leadershipAttempts.length }
  ];

  return (
    <div className="tab-content">
      <div className="subtabs-container">
        <div className="subtabs-header">
          {subTabs.map((tab) => (
            <motion.button
              key={tab.id}
              className={`subtab-button ${activeSubTab === tab.id ? 'subtab-button-active' : ''}`}
              onClick={() => setActiveSubTab(tab.id)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {tab.label}
              <span className="badge badge-sm badge-neutral">{tab.count}</span>
              {activeSubTab === tab.id && (
                <motion.div
                  className="subtab-indicator"
                  layoutId="activeTestSubTab"
                />
              )}
            </motion.button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {activeSubTab === 'aoio' && (
            <motion.div
              key="aoio"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="subtab-content"
            >
              <div className="content-card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">AOIO Assessment Attempts</h3>
                    <p className="card-subtitle">View completed assessments and detailed results</p>
                  </div>
                </div>

                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Candidate</th>
                        <th>Attempt ID</th>
                        <th>Completed On</th>
                        <th>Score / Band</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {aoioAttempts.length > 0 ? (
                        aoioAttempts.map((attempt) => (
                          <AttemptRow key={attempt.id} attempt={attempt} />
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5" className="text-center py-8">
                            <div className="empty-state-small">
                              <FileText size={32} />
                              <p>No completed AOIO assessments</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {activeSubTab === 'leadership' && (
            <motion.div
              key="leadership"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="subtab-content"
            >
              <div className="content-card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">Leadership Assessment Attempts</h3>
                    <p className="card-subtitle">View completed assessments and detailed results</p>
                  </div>
                </div>

                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Candidate</th>
                        <th>Attempt ID</th>
                        <th>Completed On</th>
                        <th>Score / Band</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leadershipAttempts.length > 0 ? (
                        leadershipAttempts.map((attempt) => (
                          <AttemptRow key={attempt.id} attempt={attempt} />
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5" className="text-center py-8">
                            <div className="empty-state-small">
                              <FileText size={32} />
                              <p>No completed Leadership assessments</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Dialog.Root open={showDetailedDataModal} onOpenChange={setShowDetailedDataModal}>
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
              className="dialog-content dialog-content-large"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              {selectedAttempt && (
                <>
                  <div className="dialog-header">
                    <div>
                      <Dialog.Title className="dialog-title">Detailed Data Report</Dialog.Title>
                      <p className="text-sm text-neutral-500">
                        {candidatesData.find(c => c.id === selectedAttempt.candidateId)?.name} •
                        {selectedAttempt.assessmentType} •
                        Version {selectedAttempt.assessmentVersion}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <motion.button
                        className="secondary-button"
                        onClick={() => exportToCSV(selectedAttempt)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Download size={18} />
                        Export CSV
                      </motion.button>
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
                  </div>

                  <div className="dialog-body">
                    <div className="detailed-data-section">
                      <h3 className="section-title">
                        <Target size={20} />
                        Candidate Information
                      </h3>
                      <div className="info-grid-3">
                        <div className="info-item">
                          <span className="info-label">Name</span>
                          <span className="info-value">
                            {candidatesData.find(c => c.id === selectedAttempt.candidateId)?.name}
                          </span>
                        </div>
                        <div className="info-item">
                          <span className="info-label">Email</span>
                          <span className="info-value">
                            {candidatesData.find(c => c.id === selectedAttempt.candidateId)?.email}
                          </span>
                        </div>
                        <div className="info-item">
                          <span className="info-label">Employee ID</span>
                          <span className="info-value">
                            {candidatesData.find(c => c.id === selectedAttempt.candidateId)?.employeeId || '-'}
                          </span>
                        </div>
                      </div>
                      <div className="info-grid-3 mt-2">
                        <div className="info-item">
                          <span className="info-label">Assessment Version</span>
                          <span className="info-value">{selectedAttempt.assessmentVersion}</span>
                        </div>
                        <div className="info-item">
                          <span className="info-label">Started</span>
                          <span className="info-value">
                            {new Date(selectedAttempt.startedAt).toLocaleString()}
                          </span>
                        </div>
                        <div className="info-item">
                          <span className="info-label">Completed</span>
                          <span className="info-value">
                            {new Date(selectedAttempt.completedAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="detailed-data-section">
                      <h3 className="section-title">
                        <TrendingUp size={20} />
                        Pillar Summary
                      </h3>
                      <div className="pillar-summary-grid">
                        {Object.entries(selectedAttempt.pillarScores).map(([pillar, data]) => (
                          <div key={pillar} className="pillar-summary-card">
                            <div className="pillar-name">{pillar.charAt(0).toUpperCase() + pillar.slice(1)}</div>
                            <div className="flex items-center gap-2">
                              <div className="pillar-score">{data.score}</div>
                              <span className={`badge badge-${getBandColor(data.band)}`}>
                                {data.band}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="detailed-data-section">
                      <h3 className="section-title">
                        <FileText size={20} />
                        Question-Level Scoring
                      </h3>
                      <div className="question-responses-table">
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th style={{ width: '60px' }}>Q#</th>
                              <th>Question Text</th>
                              <th style={{ width: '180px' }}>Response</th>
                              <th style={{ width: '80px' }}>Score</th>
                              <th style={{ width: '120px' }}>Pillar</th>
                            </tr>
                          </thead>
                          <tbody>
                            {aoioQuestions.slice(0, 4).map((question, index) => (
                              <tr key={question.id}>
                                <td className="text-center font-medium">{index + 1}</td>
                                <td>{question.text}</td>
                                <td>
                                  <span className="badge badge-neutral">
                                    {selectedAttempt.responses[index]?.response || 'N/A'}
                                  </span>
                                </td>
                                <td className="text-center font-medium">
                                  {selectedAttempt.responses[index]?.score || 0}
                                </td>
                                <td>
                                  <span className="badge badge-blue">
                                    {selectedAttempt.responses[index]?.pillar || 'N/A'}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

export default TestsReportsTab;
