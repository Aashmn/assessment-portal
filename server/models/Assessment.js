const mongoose = require('mongoose');

const AssessmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Assessment name is required'],
    trim: true,
    maxlength: [200, 'Name cannot exceed 200 characters']
  },
  code: {
    type: String,
    required: [true, 'Assessment code is required'],
    unique: true,
    uppercase: true,
    trim: true,
    maxlength: [20, 'Code cannot exceed 20 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  type: {
    type: String,
    enum: ['INTERNAL', 'EXTERNAL'],
    default: 'INTERNAL'
  },
  pillars: [{
    type: String,
    enum: ['ALIGNMENT', 'OPENNESS', 'INITIATIVE', 'OWNERSHIP', 
           'STRATEGIC_THINKING', 'DECISION_MAKING', 'TEAM_MANAGEMENT', 'COMMUNICATION']
  }],
  status: {
    type: String,
    enum: ['DRAFT', 'COMPLETED', 'ACTIVE', 'INACTIVE'],
    default: 'DRAFT'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for versions
AssessmentSchema.virtual('versions', {
  ref: 'AssessmentVersion',
  localField: '_id',
  foreignField: 'assessmentId'
});

module.exports = mongoose.model('Assessment', AssessmentSchema);
