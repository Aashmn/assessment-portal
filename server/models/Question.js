const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
  assessmentVersionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AssessmentVersion',
    required: [true, 'Assessment Version ID is required']
  },
  questionNumber: {
    type: Number,
    required: [true, 'Question number is required'],
    min: 1
  },
  questionText: {
    type: String,
    required: [true, 'Question text is required'],
    trim: true,
    maxlength: [2000, 'Question text cannot exceed 2000 characters']
  },
  pillar: {
    type: String,
    required: [true, 'Pillar is required'],
    enum: ['ALIGNMENT', 'OPENNESS', 'INITIATIVE', 'OWNERSHIP',
           'STRATEGIC_THINKING', 'DECISION_MAKING', 'TEAM_MANAGEMENT', 'COMMUNICATION']
  },
  isReverseScored: {
    type: Boolean,
    default: false
  },
  displayOrder: {
    type: Number,
    required: [true, 'Display order is required']
  },
  category: {
    type: String,
    trim: true,
    maxlength: [50, 'Category cannot exceed 50 characters']
  }
}, {
  timestamps: true
});

// Compound unique index: question number must be unique per assessment version
QuestionSchema.index({ assessmentVersionId: 1, questionNumber: 1 }, { unique: true });

// Index for display order
QuestionSchema.index({ assessmentVersionId: 1, displayOrder: 1 });

module.exports = mongoose.model('Question', QuestionSchema);
