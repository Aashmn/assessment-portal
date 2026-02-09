const mongoose = require('mongoose');
const crypto = require('crypto');

const AssessmentAssignmentSchema = new mongoose.Schema({
  workshopCandidateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'WorkshopCandidate',
    required: [true, 'Workshop Candidate ID is required']
  },
  assessmentVersionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AssessmentVersion',
    required: [true, 'Assessment Version ID is required']
  },
  accessCode: {
    type: String,
    unique: true,
    uppercase: true
  },
  accessLink: {
    type: String
  },
  accessStart: {
    type: Date,
    required: [true, 'Access start date is required']
  },
  accessEnd: {
    type: Date,
    required: [true, 'Access end date is required']
  },
  status: {
    type: String,
    enum: ['ASSIGNED', 'STARTED', 'SUBMITTED', 'EXPIRED'],
    default: 'ASSIGNED'
  },
  startedAt: {
    type: Date,
    default: null
  },
  submittedAt: {
    type: Date,
    default: null
  },
  timeSpentSeconds: {
    type: Number,
    default: 0
  },
  tabSwitchCount: {
    type: Number,
    default: 0
  },
  metadata: {
    browser: String,
    ip: String,
    userAgent: String
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Generate access code before saving
AssessmentAssignmentSchema.pre('save', function(next) {
  if (!this.accessCode) {
    this.accessCode = crypto.randomBytes(4).toString('hex').toUpperCase();
  }
  if (!this.accessLink) {
    this.accessLink = `/assessment/access?code=${this.accessCode}`;
  }
  next();
});

// Validation: accessEnd must be after accessStart
AssessmentAssignmentSchema.pre('save', function(next) {
  if (this.accessEnd <= this.accessStart) {
    next(new Error('Access end date must be after access start date'));
  }
  next();
});

// Compound unique index
AssessmentAssignmentSchema.index({ workshopCandidateId: 1, assessmentVersionId: 1 }, { unique: true });

// Index for queries
AssessmentAssignmentSchema.index({ status: 1 });

module.exports = mongoose.model('AssessmentAssignment', AssessmentAssignmentSchema);
