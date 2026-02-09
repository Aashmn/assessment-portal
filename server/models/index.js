// Export all models
const Client = require('./Client');
const Candidate = require('./Candidate');
const Workshop = require('./Workshop');
const WorkshopCandidate = require('./WorkshopCandidate');
const Assessment = require('./Assessment');
const AssessmentVersion = require('./AssessmentVersion');
const Question = require('./Question');
const AnswerScale = require('./AnswerScale');
const PillarScoreRule = require('./PillarScoreRule');
const BandDefinition = require('./BandDefinition');
const AssessmentAssignment = require('./AssessmentAssignment');
const AssessmentResponse = require('./AssessmentResponse');
const AssessmentResult = require('./AssessmentResult');
const Report = require('./Report');
const ActivityLog = require('./ActivityLog');

module.exports = {
  Client,
  Candidate,
  Workshop,
  WorkshopCandidate,
  Assessment,
  AssessmentVersion,
  Question,
  AnswerScale,
  PillarScoreRule,
  BandDefinition,
  AssessmentAssignment,
  AssessmentResponse,
  AssessmentResult,
  Report,
  ActivityLog
};
