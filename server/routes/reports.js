const express = require('express');
const router = express.Router();
const { 
  Report, 
  AssessmentAssignment, 
  AssessmentResult,
  WorkshopCandidate,
  Workshop
} = require('../models');

// GET all reports
router.get('/', async (req, res) => {
  try {
    const { status, reportType, page = 1, limit = 20 } = req.query;
    
    const query = {};
    if (status) query.status = status;
    if (reportType) query.reportType = reportType;
    
    const reports = await Report.find(query)
      .populate({
        path: 'assignmentId',
        populate: [
          { 
            path: 'workshopCandidateId',
            populate: [
              { path: 'candidateId', select: 'name email designation department' },
              { path: 'workshopId', select: 'name clientId' }
            ]
          },
          { path: 'assessmentVersionId', select: 'versionNumber' }
        ]
      })
      .sort({ generatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    
    const total = await Report.countDocuments(query);
    
    res.json({
      success: true,
      data: reports,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single report
router.get('/:id', async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate({
        path: 'assignmentId',
        populate: [
          { 
            path: 'workshopCandidateId',
            populate: [
              { path: 'candidateId' },
              { path: 'workshopId', populate: { path: 'clientId' } }
            ]
          },
          { 
            path: 'assessmentVersionId', 
            populate: { path: 'assessmentId' }
          }
        ]
      });
    
    if (!report) {
      return res.status(404).json({ success: false, error: 'Report not found' });
    }
    
    // Get detailed results
    const results = await AssessmentResult.find({ 
      assignmentId: report.assignmentId._id 
    });
    
    res.json({
      success: true,
      data: {
        ...report.toObject(),
        results
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST generate report for assignment
router.post('/generate/:assignmentId', async (req, res) => {
  try {
    const assignment = await AssessmentAssignment.findById(req.params.assignmentId)
      .populate({
        path: 'workshopCandidateId',
        populate: [
          { path: 'candidateId' },
          { path: 'workshopId' }
        ]
      })
      .populate('assessmentVersionId');
    
    if (!assignment) {
      return res.status(404).json({ success: false, error: 'Assignment not found' });
    }
    
    if (assignment.status !== 'SUBMITTED') {
      return res.status(400).json({ success: false, error: 'Assessment not yet submitted' });
    }
    
    // Check if report already exists
    const existingReport = await Report.findOne({ assignmentId: assignment._id });
    if (existingReport) {
      return res.status(400).json({ success: false, error: 'Report already exists', data: existingReport });
    }
    
    // Get results
    const results = await AssessmentResult.find({ assignmentId: assignment._id });
    
    // Build report sections
    const pillarDetails = results.map(r => ({
      pillar: r.pillar,
      score: r.rawScore,
      maxScore: r.maxPossibleScore,
      band: r.bandName,
      interpretation: r.interpretationText,
      actions: r.recommendedActions
    }));
    
    const strengths = results
      .filter(r => ['COLLABORATIVE', 'GENERATE_EV', 'STRONG', 'EXCEPTIONAL'].includes(r.bandName))
      .map(r => `Strong ${r.pillar.toLowerCase()} skills`);
    
    const watchOuts = results
      .filter(r => ['HOSTILE', 'PASSIVE', 'FOUNDATIONAL', 'EMERGING'].includes(r.bandName))
      .map(r => `${r.pillar.toLowerCase()} needs improvement`);
    
    const candidateName = assignment.workshopCandidateId.candidateId.name;
    const totalScore = results.reduce((sum, r) => sum + r.rawScore, 0);
    const avgBand = results[0]?.bandName || 'PARTICIPATIVE';
    
    const report = new Report({
      assignmentId: assignment._id,
      reportType: 'INDIVIDUAL',
      sections: {
        executiveSummary: `${candidateName} demonstrates ${avgBand.toLowerCase()} behavioral alignment with a total score of ${totalScore}. The assessment reveals specific areas of strength and opportunities for development across the four AOIO pillars.`,
        strengths: strengths.length > 0 ? strengths : ['Shows potential for growth'],
        watchOuts: watchOuts.length > 0 ? watchOuts : ['Continue developing all areas'],
        recommendations: results.slice(0, 3).flatMap(r => r.recommendedActions.slice(0, 1)),
        pillarDetails
      },
      status: 'GENERATED'
    });
    
    await report.save();
    
    // Check workshop release rule
    const workshop = assignment.workshopCandidateId.workshopId;
    if (workshop.reportReleaseRule === 'IMMEDIATE') {
      report.status = 'RELEASED';
      report.releasedAt = new Date();
      await report.save();
    }
    
    res.status(201).json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT release report
router.put('/:id/release', async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    
    if (!report) {
      return res.status(404).json({ success: false, error: 'Report not found' });
    }
    
    if (report.status === 'RELEASED') {
      return res.status(400).json({ success: false, error: 'Report already released' });
    }
    
    report.status = 'RELEASED';
    report.releasedAt = new Date();
    await report.save();
    
    res.json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET reports by workshop
router.get('/workshop/:workshopId', async (req, res) => {
  try {
    const workshopCandidates = await WorkshopCandidate.find({ 
      workshopId: req.params.workshopId 
    });
    
    const workshopCandidateIds = workshopCandidates.map(wc => wc._id);
    
    const assignments = await AssessmentAssignment.find({
      workshopCandidateId: { $in: workshopCandidateIds }
    });
    
    const assignmentIds = assignments.map(a => a._id);
    
    const reports = await Report.find({
      assignmentId: { $in: assignmentIds }
    }).populate({
      path: 'assignmentId',
      populate: {
        path: 'workshopCandidateId',
        populate: { path: 'candidateId', select: 'name email designation' }
      }
    });
    
    res.json({ success: true, data: reports });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET reports by client
router.get('/client/:clientId', async (req, res) => {
  try {
    const workshops = await Workshop.find({ clientId: req.params.clientId });
    const workshopIds = workshops.map(w => w._id);
    
    const workshopCandidates = await WorkshopCandidate.find({ 
      workshopId: { $in: workshopIds }
    });
    const workshopCandidateIds = workshopCandidates.map(wc => wc._id);
    
    const assignments = await AssessmentAssignment.find({
      workshopCandidateId: { $in: workshopCandidateIds }
    });
    const assignmentIds = assignments.map(a => a._id);
    
    const reports = await Report.find({
      assignmentId: { $in: assignmentIds }
    }).populate({
      path: 'assignmentId',
      populate: {
        path: 'workshopCandidateId',
        populate: [
          { path: 'candidateId', select: 'name email designation department' },
          { path: 'workshopId', select: 'name' }
        ]
      }
    }).sort({ generatedAt: -1 });
    
    res.json({ success: true, data: reports });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
