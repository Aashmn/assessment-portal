const mongoose = require('mongoose');

const WorkshopCandidateSchema = new mongoose.Schema({
  workshopId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workshop',
    required: [true, 'Workshop ID is required']
  },
  candidateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Candidate',
    required: [true, 'Candidate ID is required']
  },
  invitedAt: {
    type: Date,
    default: null
  },
  status: {
    type: String,
    enum: ['NOT_INVITED', 'INVITED', 'IN_PROGRESS', 'COMPLETED', 'PAUSED'],
    default: 'NOT_INVITED'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound unique index: same candidate cannot be added twice to same workshop
WorkshopCandidateSchema.index({ workshopId: 1, candidateId: 1 }, { unique: true });

// Index for faster queries
WorkshopCandidateSchema.index({ workshopId: 1, status: 1 });
WorkshopCandidateSchema.index({ candidateId: 1 });

module.exports = mongoose.model('WorkshopCandidate', WorkshopCandidateSchema);
