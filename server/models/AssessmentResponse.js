const mongoose = require('mongoose');

const AssessmentResponseSchema = new mongoose.Schema({
  assignmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AssessmentAssignment',
    required: [true, 'Assignment ID is required']
  },
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
    required: [true, 'Question ID is required']
  },
  selectedValue: {
    type: Number,
    required: [true, 'Selected value is required']
  },
  adjustedScore: {
    type: Number,
    required: [true, 'Adjusted score is required']
  },
  answeredAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Compound unique index: only one response per question per assignment
AssessmentResponseSchema.index({ assignmentId: 1, questionId: 1 }, { unique: true });

// Index for queries
AssessmentResponseSchema.index({ assignmentId: 1 });

module.exports = mongoose.model('AssessmentResponse', AssessmentResponseSchema);
