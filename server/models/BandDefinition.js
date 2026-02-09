const mongoose = require('mongoose');

const BandDefinitionSchema = new mongoose.Schema({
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
  bandName: {
    type: String,
    required: [true, 'Band name is required'],
    enum: ['HOSTILE', 'PASSIVE', 'PARTICIPATIVE', 'COLLABORATIVE', 'GENERATE_EV',
           'FOUNDATIONAL', 'EMERGING', 'DEVELOPING', 'STRONG', 'EXCEPTIONAL']
  },
  minScore: {
    type: Number,
    required: [true, 'Minimum score is required']
  },
  maxScore: {
    type: Number,
    required: [true, 'Maximum score is required']
  },
  interpretationText: {
    type: String,
    trim: true,
    maxlength: [2000, 'Interpretation text cannot exceed 2000 characters']
  },
  recommendationText: {
    type: String,
    trim: true,
    maxlength: [2000, 'Recommendation text cannot exceed 2000 characters']
  },
  recommendedActions: [{
    type: String,
    trim: true,
    maxlength: [500, 'Each action cannot exceed 500 characters']
  }],
  color: {
    type: String,
    default: '#6b7280'
  }
}, {
  timestamps: true
});

// Compound unique index: band must be unique per pillar per assessment version
BandDefinitionSchema.index({ assessmentVersionId: 1, pillar: 1, bandName: 1 }, { unique: true });

// Index for queries
BandDefinitionSchema.index({ assessmentVersionId: 1, pillar: 1, minScore: 1, maxScore: 1 });

module.exports = mongoose.model('BandDefinition', BandDefinitionSchema);
