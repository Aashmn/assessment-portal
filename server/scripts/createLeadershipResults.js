require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/database');
const { AssessmentAssignment, AssessmentResult } = require('../models');

async function createLeadershipResults() {
  await connectDB();
  
  const leadershipAssignments = await AssessmentAssignment.find({
    assessmentVersionId: '6979cb382a95dd92905e41e9'
  });
  
  console.log('Leadership assignments:', leadershipAssignments.length);
  
  const pillars = ['STRATEGIC_THINKING', 'DECISION_MAKING', 'TEAM_MANAGEMENT', 'COMMUNICATION'];
  const bands = ['FOUNDATIONAL', 'EMERGING', 'DEVELOPING', 'STRONG', 'EXCEPTIONAL'];
  
  for (const assignment of leadershipAssignments) {
    for (const pillar of pillars) {
      const existing = await AssessmentResult.findOne({ 
        assignmentId: assignment._id, 
        pillar 
      });
      
      if (!existing) {
        const rawScore = Math.floor(Math.random() * 21) + 10;
        const maxScore = 30;
        const percentageScore = Math.round((rawScore / maxScore) * 100);
        const bandIdx = Math.floor(percentageScore / 20);
        const band = bands[Math.min(bandIdx, 4)];
        
        const result = new AssessmentResult({
          assignmentId: assignment._id,
          pillar,
          rawScore,
          maxPossibleScore: maxScore,
          percentageScore,
          bandName: band,
          interpretationText: pillar.replace('_', ' ') + ' score indicates ' + band.toLowerCase() + ' level.'
        });
        
        await result.save();
      }
    }
    console.log('Created results for assignment');
  }
  
  // Also fix AOIO results that have undefined percentageScore
  const aoioResults = await AssessmentResult.find({ percentageScore: { $exists: false } });
  console.log('Fixing', aoioResults.length, 'AOIO results with missing percentageScore');
  
  for (const result of aoioResults) {
    if (result.maxPossibleScore > 0) {
      result.percentageScore = Math.round((result.rawScore / result.maxPossibleScore) * 100);
      await result.save();
    }
  }
  
  await mongoose.disconnect();
  console.log('Done!');
}

createLeadershipResults().catch(console.error);
