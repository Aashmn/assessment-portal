const mongoose = require('mongoose');

const AnswerScaleSchema = new mongoose.Schema({
  assessmentVersionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AssessmentVersion',
    required: [true, 'Assessment Version ID is required']
  },
  label: {
    type: String,
    required: [true, 'Label is required'],
    trim: true,
    maxlength: [100, 'Label cannot exceed 100 characters']
  },
  value: {
    type: Number,
    required: [true, 'Value is required']
  },
  reversedValue: {
    type: Number,
    required: [true, 'Reversed value is required']
  },
  displayOrder: {
    type: Number,
    required: [true, 'Display order is required']
  }
}, {
  timestamps: true
});

// Compound unique index: value must be unique per assessment version
AnswerScaleSchema.index({ assessmentVersionId: 1, value: 1 }, { unique: true });

// Index for display order
AnswerScaleSchema.index({ assessmentVersionId: 1, displayOrder: 1 });

module.exports = mongoose.model('AnswerScale', AnswerScaleSchema);
