const mongoose = require('mongoose');

const CandidateSchema = new mongoose.Schema({
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: [true, 'Client ID is required']
  },
  name: {
    type: String,
    required: [true, 'Candidate name is required'],
    trim: true,
    maxlength: [200, 'Name cannot exceed 200 characters']
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  employeeId: {
    type: String,
    trim: true
  },
  designation: {
    type: String,
    trim: true,
    maxlength: [100, 'Designation cannot exceed 100 characters']
  },
  department: {
    type: String,
    trim: true,
    maxlength: [100, 'Department cannot exceed 100 characters']
  },
  phone: {
    type: String,
    trim: true
  },
  managerName: {
    type: String,
    trim: true
  },
  location: {
    type: String,
    trim: true
  },
  grade: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  accessKey: {
    type: String,
    trim: true,
    unique: true,
    sparse: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound unique index: email must be unique per client (if provided)
CandidateSchema.index(
  { clientId: 1, email: 1 }, 
  { 
    unique: true, 
    partialFilterExpression: { email: { $type: 'string', $ne: '' } }
  }
);

// Index for faster queries
CandidateSchema.index({ clientId: 1, status: 1 });
CandidateSchema.index({ name: 'text', email: 'text' });

module.exports = mongoose.model('Candidate', CandidateSchema);
