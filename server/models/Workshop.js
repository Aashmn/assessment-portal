const mongoose = require('mongoose');

const WorkshopSchema = new mongoose.Schema({
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: [true, 'Client ID is required']
  },
  name: {
    type: String,
    required: [true, 'Workshop name is required'],
    trim: true,
    maxlength: [200, 'Name cannot exceed 200 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  startDatetime: {
    type: Date,
    required: [true, 'Start date is required']
  },
  endDatetime: {
    type: Date,
    required: [true, 'End date is required']
  },
  reportReleaseRule: {
    type: String,
    enum: ['IMMEDIATE', 'AFTER_X_DAYS', 'MANUAL'],
    default: 'IMMEDIATE'
  },
  reportDelayDays: {
    type: Number,
    default: null,
    min: 0
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'INACTIVE', 'COMPLETED'],
    default: 'ACTIVE'
  },
  assessmentVersions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AssessmentVersion'
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Validation: endDatetime must be after startDatetime
WorkshopSchema.pre('save', function(next) {
  if (this.endDatetime <= this.startDatetime) {
    next(new Error('End date must be after start date'));
  }
  next();
});

// Validation: reportDelayDays required when rule is AFTER_X_DAYS
WorkshopSchema.pre('save', function(next) {
  if (this.reportReleaseRule === 'AFTER_X_DAYS' && !this.reportDelayDays) {
    next(new Error('Report delay days is required when using AFTER_X_DAYS rule'));
  }
  next();
});

// Virtual for participant count
WorkshopSchema.virtual('participantCount', {
  ref: 'WorkshopCandidate',
  localField: '_id',
  foreignField: 'workshopId',
  count: true
});

// Index for faster queries
WorkshopSchema.index({ clientId: 1, status: 1 });
WorkshopSchema.index({ startDatetime: 1, endDatetime: 1 });

module.exports = mongoose.model('Workshop', WorkshopSchema);
