const mongoose = require('mongoose');

const AssessmentVersionSchema = new mongoose.Schema({
  assessmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assessment',
    required: [true, 'Assessment ID is required']
  },
  versionNumber: {
    type: String,
    required: [true, 'Version number is required'],
    trim: true
  },
  instructions: {
    type: String,
    trim: true,
    maxlength: [5000, 'Instructions cannot exceed 5000 characters']
  },
  timeLimitMinutes: {
    type: Number,
    required: [true, 'Time limit is required'],
    min: [1, 'Time limit must be at least 1 minute']
  },
  allowCopyPaste: {
    type: Boolean,
    default: false
  },
  allowPrint: {
    type: Boolean,
    default: false
  },
  allowRightClick: {
    type: Boolean,
    default: false
  },
  allowTabSwitch: {
    type: Boolean,
    default: false
  },
  tabSwitchWarningLimit: {
    type: Number,
    default: 3
  },
  questionsPerPage: {
    type: Number,
    default: 1
  },
  allowSkip: {
    type: Boolean,
    default: true
  },
  allowReview: {
    type: Boolean,
    default: true
  },
  randomizeQuestions: {
    type: Boolean,
    default: false
  },
  randomizeOptions: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['DRAFT', 'ACTIVE', 'ARCHIVED'],
    default: 'DRAFT'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound unique index: version number must be unique per assessment
AssessmentVersionSchema.index({ assessmentId: 1, versionNumber: 1 }, { unique: true });

// Prevent editing once ACTIVE
AssessmentVersionSchema.pre('save', function(next) {
  if (this.isModified() && !this.isNew) {
    // Get the original document
    this.constructor.findById(this._id).then(original => {
      if (original && original.status === 'ACTIVE' && this.status === 'ACTIVE') {
        // Only allow status change to ARCHIVED
        const modifiedPaths = this.modifiedPaths().filter(p => p !== 'status');
        if (modifiedPaths.length > 0) {
          return next(new Error('Cannot modify an ACTIVE assessment version. Create a new version instead.'));
        }
      }
      next();
    });
  } else {
    next();
  }
});

// Virtual for questions
AssessmentVersionSchema.virtual('questions', {
  ref: 'Question',
  localField: '_id',
  foreignField: 'assessmentVersionId'
});

// Virtual for answer scale
AssessmentVersionSchema.virtual('answerScale', {
  ref: 'AnswerScale',
  localField: '_id',
  foreignField: 'assessmentVersionId'
});

// Index for faster queries
AssessmentVersionSchema.index({ assessmentId: 1, status: 1 });

module.exports = mongoose.model('AssessmentVersion', AssessmentVersionSchema);
