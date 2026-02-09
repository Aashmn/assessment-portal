const mongoose = require('mongoose');

const ActivityLogSchema = new mongoose.Schema({
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    default: null
  },
  workshopId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workshop',
    default: null
  },
  candidateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Candidate',
    default: null
  },
  userId: {
    type: String,
    default: 'system'
  },
  type: {
    type: String,
    required: [true, 'Activity type is required'],
    enum: [
      'client_created',
      'client_updated',
      'client_archived',
      'candidate_added',
      'candidate_updated',
      'candidate_archived',
      'candidates_imported',
      'workshop_created',
      'workshop_updated',
      'workshop_closed',
      'invitation_sent',
      'invitations_sent',
      'assessment_started',
      'assessment_completed',
      'assessments_completed',
      'report_generated',
      'report_released',
      'test_created',
      'test_updated',
      'test_activated',
      'test_deactivated'
    ]
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for faster queries
ActivityLogSchema.index({ clientId: 1, timestamp: -1 });
ActivityLogSchema.index({ workshopId: 1, timestamp: -1 });
ActivityLogSchema.index({ type: 1, timestamp: -1 });
ActivityLogSchema.index({ timestamp: -1 });

module.exports = mongoose.model('ActivityLog', ActivityLogSchema);
