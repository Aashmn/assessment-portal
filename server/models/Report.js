const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
  assignmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AssessmentAssignment',
    required: [true, 'Assignment ID is required']
  },
  reportType: {
    type: String,
    enum: ['INDIVIDUAL', 'MANAGEMENT', 'COHORT'],
    default: 'INDIVIDUAL'
  },
  templateVersion: {
    type: String,
    default: '1.0'
  },
  generatedAt: {
    type: Date,
    default: Date.now
  },
  releasedAt: {
    type: Date,
    default: null
  },
  status: {
    type: String,
    enum: ['GENERATED', 'RELEASED', 'ARCHIVED'],
    default: 'GENERATED'
  },
  sections: {
    executiveSummary: String,
    strengths: [String],
    watchOuts: [String],
    recommendations: [String],
    pillarDetails: [{
      pillar: String,
      score: Number,
      maxScore: Number,
      band: String,
      interpretation: String,
      actions: [String]
    }]
  },
  filePath: {
    type: String,
    default: null
  },
  htmlBlob: {
    type: String,
    default: null
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for queries
ReportSchema.index({ assignmentId: 1 });
ReportSchema.index({ status: 1 });
ReportSchema.index({ generatedAt: -1 });

module.exports = mongoose.model('Report', ReportSchema);
