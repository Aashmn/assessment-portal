const mongoose = require('mongoose');

const AssessmentResultSchema = new mongoose.Schema({
  assignmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AssessmentAssignment',
    required: [true, 'Assignment ID is required']
  },
  pillar: {
    type: String,
    required: [true, 'Pillar is required'],
    enum: ['ALIGNMENT', 'OPENNESS', 'INITIATIVE', 'OWNERSHIP',
           'STRATEGIC_THINKING', 'DECISION_MAKING', 'TEAM_MANAGEMENT', 'COMMUNICATION']
  },
  rawScore: {
    type: Number,
    required: [true, 'Raw score is required']
  },
  maxPossibleScore: {
    type: Number,
    required: [true, 'Max possible score is required']
  },
  percentageScore: {
    type: Number
  },
  bandName: {
    type: String,
    required: [true, 'Band name is required'],
    enum: ['HOSTILE', 'PASSIVE', 'PARTICIPATIVE', 'COLLABORATIVE', 'GENERATE_EV',
           'FOUNDATIONAL', 'EMERGING', 'DEVELOPING', 'STRONG', 'EXCEPTIONAL']
  },
  interpretationText: {
    type: String
  },
  recommendedActions: [{
    type: String
  }],
  calculatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Calculate percentage score before saving
AssessmentResultSchema.pre('save', function(next) {
  if (this.maxPossibleScore > 0) {
    this.percentageScore = Math.round((this.rawScore / this.maxPossibleScore) * 100);
  }
  next();
});

// Compound unique index: only one result per pillar per assignment
AssessmentResultSchema.index({ assignmentId: 1, pillar: 1 }, { unique: true });

// Index for queries
AssessmentResultSchema.index({ assignmentId: 1 });

module.exports = mongoose.model('AssessmentResult', AssessmentResultSchema);
