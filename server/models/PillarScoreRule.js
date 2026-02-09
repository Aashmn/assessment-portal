const mongoose = require('mongoose');

const PillarScoreRuleSchema = new mongoose.Schema({
  assessmentVersionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AssessmentVersion',
    required: [true, 'Assessment Version ID is required']
  },
  pillar: {
    type: String,
    required: [true, 'Pillar is required'],
    enum: ['ALIGNMENT', 'OPENNESS', 'INITIATIVE', 'OWNERSHIP',
           'STRATEGIC_THINKING', 'DECISION_MAKING', 'TEAM_MANAGEMENT', 'COMMUNICATION']
  },
  minScore: {
    type: Number,
    required: [true, 'Minimum score is required'],
    min: 0
  },
  maxScore: {
    type: Number,
    required: [true, 'Maximum score is required']
  },
  questionCount: {
    type: Number,
    required: [true, 'Question count is required'],
    min: 1
  }
}, {
  timestamps: true
});

// Compound unique index: pillar must be unique per assessment version
PillarScoreRuleSchema.index({ assessmentVersionId: 1, pillar: 1 }, { unique: true });

// Validation: maxScore must be greater than minScore
PillarScoreRuleSchema.pre('save', function(next) {
  if (this.maxScore <= this.minScore) {
    next(new Error('Maximum score must be greater than minimum score'));
  }
  next();
});

module.exports = mongoose.model('PillarScoreRule', PillarScoreRuleSchema);
