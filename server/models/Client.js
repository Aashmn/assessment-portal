const mongoose = require('mongoose');

const ClientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Client name is required'],
    trim: true,
    maxlength: [200, 'Name cannot exceed 200 characters']
  },
  industry: {
    type: String,
    enum: [
      'Technology',
      'Financial Services',
      'Healthcare',
      'Manufacturing',
      'Retail',
      'Consulting',
      'Education',
      'Government',
      'Real Estate',
      'Other'
    ],
    default: 'Other'
  },
  companySize: {
    type: String,
    enum: ['1-50', '51-200', '201-500', '501-1000', '1000+'],
    default: '1-50'
  },
  primaryContactName: {
    type: String,
    trim: true,
    maxlength: [100, 'Contact name cannot exceed 100 characters']
  },
  primaryContactEmail: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  primaryContactPhone: {
    type: String,
    trim: true
  },
  timezone: {
    type: String,
    default: 'Asia/Kolkata'
  },
  country: {
    type: String,
    default: 'India'
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'archived'],
    default: 'active'
  },
  defaultReportDelayDays: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for candidate count
ClientSchema.virtual('candidateCount', {
  ref: 'Candidate',
  localField: '_id',
  foreignField: 'clientId',
  count: true
});

// Virtual for workshop count
ClientSchema.virtual('workshopCount', {
  ref: 'Workshop',
  localField: '_id',
  foreignField: 'clientId',
  count: true
});

// Index for faster queries
ClientSchema.index({ status: 1 });
ClientSchema.index({ name: 'text' });

module.exports = mongoose.model('Client', ClientSchema);
