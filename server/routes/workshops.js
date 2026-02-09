const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { 
  Workshop, 
  WorkshopCandidate, 
  Candidate,
  AssessmentAssignment,
  AssessmentVersion,
  AssessmentResult,
  Report
} = require('../models');

// Generate unique access code
const generateAccessCode = () => crypto.randomBytes(4).toString('hex').toUpperCase();

// GET all workshops
router.get('/', async (req, res) => {
  try {
    const { clientId, status, page = 1, limit = 20 } = req.query;
    
    const query = {};
    if (clientId) query.clientId = clientId;
    if (status) query.status = status;
    
    const workshops = await Workshop.find(query)
      .populate('clientId', 'name')
      .populate('assessmentVersions')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    
    const total = await Workshop.countDocuments(query);
    
    res.json({
      success: true,
      data: workshops,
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

// PATCH fix workshop candidate statuses based on invitedAt
router.patch('/:id/fix-candidate-statuses', async (req, res) => {
  try {
    const workshopId = req.params.id;
    
    // Find candidates with INVITED status but no invitedAt date
    const result = await WorkshopCandidate.updateMany(
      { workshopId, status: 'INVITED', invitedAt: null },
      { status: 'NOT_INVITED' }
    );
    
    res.json({ 
      success: true, 
      message: `Fixed ${result.modifiedCount} candidate statuses`,
      modifiedCount: result.modifiedCount 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PATCH migrate old workshop statuses (DRAFT->ACTIVE, CLOSED->COMPLETED)
router.patch('/migrate-status', async (req, res) => {
  try {
    const result = await Workshop.updateMany(
      { status: { $in: ['DRAFT', 'CLOSED'] } },
      [{ $set: { 
        status: { 
          $switch: {
            branches: [
              { case: { $eq: ['$status', 'DRAFT'] }, then: 'ACTIVE' },
              { case: { $eq: ['$status', 'CLOSED'] }, then: 'COMPLETED' }
            ],
            default: '$status'
          }
        }
      }}]
    );
    res.json({ 
      success: true, 
      message: `Migrated ${result.modifiedCount} workshops`,
      modifiedCount: result.modifiedCount 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single workshop with stats
router.get('/:id', async (req, res) => {
  try {
    const workshop = await Workshop.findById(req.params.id)
      .populate('clientId', 'name')
      .populate({
        path: 'assessmentVersions',
        populate: { path: 'assessmentId', select: 'name code type' }
      });
    
    if (!workshop) {
      return res.status(404).json({ success: false, error: 'Workshop not found' });
    }
    
    // Get stats
    const stats = {
      totalInvited: await WorkshopCandidate.countDocuments({ workshopId: workshop._id }),
      notInvited: await WorkshopCandidate.countDocuments({ workshopId: workshop._id, status: 'NOT_INVITED' }),
      invited: await WorkshopCandidate.countDocuments({ workshopId: workshop._id, status: 'INVITED' }),
      inProgress: await WorkshopCandidate.countDocuments({ workshopId: workshop._id, status: 'IN_PROGRESS' }),
      completed: await WorkshopCandidate.countDocuments({ workshopId: workshop._id, status: 'COMPLETED' })
    };
    
    res.json({
      success: true,
      data: {
        ...workshop.toObject(),
        stats
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create workshop
router.post('/', async (req, res) => {
  try {
    const { 
      name, 
      description, 
      clientId, 
      startDatetime, 
      endDatetime, 
      assessmentTypes,  // Array of assessment IDs from frontend
      reportReleaseRule, 
      reportDelayDays, 
      status 
    } = req.body;

    // Convert assessment IDs to their active/latest version IDs
    let assessmentVersionIds = [];
    if (assessmentTypes && assessmentTypes.length > 0) {
      for (const assessmentId of assessmentTypes) {
        // Find active version, or fall back to latest version
        const activeVersion = await AssessmentVersion.findOne({ 
          assessmentId, 
          status: 'ACTIVE' 
        }).sort({ createdAt: -1 });
        
        if (activeVersion) {
          assessmentVersionIds.push(activeVersion._id);
        } else {
          // Fall back to latest version
          const latestVersion = await AssessmentVersion.findOne({ assessmentId })
            .sort({ createdAt: -1 });
          if (latestVersion) {
            assessmentVersionIds.push(latestVersion._id);
          }
        }
      }
    }

    // Map frontend values to model enum values
    const mapReportReleaseRule = (rule) => {
      const r = (rule || 'immediate').toLowerCase();
      switch (r) {
        case 'delayed': return 'AFTER_X_DAYS';
        case 'manual': return 'MANUAL';
        case 'immediate':
        default: return 'IMMEDIATE';
      }
    };

    const workshopData = {
      name,
      description,
      clientId,
      startDatetime,
      endDatetime,
      assessmentVersions: assessmentVersionIds,
      reportReleaseRule: mapReportReleaseRule(reportReleaseRule),
      reportDelayDays: reportDelayDays || null,
      status: (status || 'active').toUpperCase()
    };

    const workshop = new Workshop(workshopData);
    await workshop.save();
    
    // Populate and return
    await workshop.populate('assessmentVersions');
    
    res.status(201).json({ success: true, data: workshop });
  } catch (error) {
    console.error('Workshop creation error:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// PUT update workshop
router.put('/:id', async (req, res) => {
  try {
    const workshop = await Workshop.findById(req.params.id);
    
    if (!workshop) {
      return res.status(404).json({ success: false, error: 'Workshop not found' });
    }
    
    // Prevent updating closed workshops
    if (workshop.status === 'CLOSED' && req.body.status !== 'CLOSED') {
      return res.status(400).json({ success: false, error: 'Cannot modify a closed workshop' });
    }

    const { assessmentTypes, reportReleaseRule, ...otherData } = req.body;

    // Convert assessment IDs to version IDs if provided
    if (assessmentTypes && Array.isArray(assessmentTypes)) {
      const assessmentVersionIds = [];
      for (const assessmentId of assessmentTypes) {
        const activeVersion = await AssessmentVersion.findOne({ 
          assessmentId, 
          status: 'ACTIVE' 
        }).sort({ createdAt: -1 });
        
        if (activeVersion) {
          assessmentVersionIds.push(activeVersion._id);
        } else {
          const latestVersion = await AssessmentVersion.findOne({ assessmentId })
            .sort({ createdAt: -1 });
          if (latestVersion) {
            assessmentVersionIds.push(latestVersion._id);
          }
        }
      }
      workshop.assessmentVersions = assessmentVersionIds;
    }

    // Map frontend values to model enum values for reportReleaseRule
    if (reportReleaseRule) {
      const r = reportReleaseRule.toLowerCase();
      switch (r) {
        case 'delayed': workshop.reportReleaseRule = 'AFTER_X_DAYS'; break;
        case 'manual': workshop.reportReleaseRule = 'MANUAL'; break;
        case 'immediate': workshop.reportReleaseRule = 'IMMEDIATE'; break;
        default: workshop.reportReleaseRule = reportReleaseRule.toUpperCase();
      }
    }

    // Apply other updates
    Object.assign(workshop, otherData);
    await workshop.save();
    
    // Populate and return
    await workshop.populate('assessmentVersions');
    
    res.json({ success: true, data: workshop });
  } catch (error) {
    console.error('Workshop update error:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// DELETE workshop
router.delete('/:id', async (req, res) => {
  try {
    const workshop = await Workshop.findById(req.params.id);
    
    if (!workshop) {
      return res.status(404).json({ success: false, error: 'Workshop not found' });
    }
    
    // Delete related workshop candidates and their assignments
    const workshopCandidates = await WorkshopCandidate.find({ workshopId: req.params.id });
    for (const wc of workshopCandidates) {
      await AssessmentAssignment.deleteMany({ workshopCandidateId: wc._id });
    }
    await WorkshopCandidate.deleteMany({ workshopId: req.params.id });
    
    // Delete the workshop
    await Workshop.findByIdAndDelete(req.params.id);
    
    res.json({ success: true, message: 'Workshop deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET workshop candidates
router.get('/:id/candidates', async (req, res) => {
  try {
    const { status, page = 1, limit = 50 } = req.query;
    
    const query = { workshopId: req.params.id };
    if (status) query.status = status;
    
    const workshopCandidates = await WorkshopCandidate.find(query)
      .populate('candidateId')
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    
    // Get assessment assignments for each candidate
    const candidatesWithAssessments = await Promise.all(
      workshopCandidates.map(async (wc) => {
        const assignments = await AssessmentAssignment.find({ workshopCandidateId: wc._id })
          .populate({
            path: 'assessmentVersionId',
            populate: { path: 'assessmentId' }
          });
        
        const assessments = assignments.map(a => ({
          id: a.assessmentVersionId?.assessmentId?._id,
          name: a.assessmentVersionId?.assessmentId?.name,
          code: a.assessmentVersionId?.assessmentId?.code,
          status: a.status
        }));
        
        return {
          ...wc.toObject(),
          assessments,
          accessKey: wc.candidateId?.accessKey || null
        };
      })
    );
    
    // Sort by candidate name alphabetically
    candidatesWithAssessments.sort((a, b) => {
      const nameA = (a.candidateId?.name || '').toLowerCase();
      const nameB = (b.candidateId?.name || '').toLowerCase();
      return nameA.localeCompare(nameB);
    });
    
    const total = await WorkshopCandidate.countDocuments(query);
    
    res.json({
      success: true,
      data: candidatesWithAssessments,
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

// POST add candidates to workshop
router.post('/:id/candidates', async (req, res) => {
  try {
    const { candidateIds } = req.body;
    
    if (!candidateIds || !Array.isArray(candidateIds)) {
      return res.status(400).json({ success: false, error: 'Candidate IDs array is required' });
    }
    
    const workshopCandidates = candidateIds.map(candidateId => ({
      workshopId: req.params.id,
      candidateId,
      status: 'NOT_INVITED'
    }));
    
    const result = await WorkshopCandidate.insertMany(workshopCandidates, { ordered: false });
    
    res.status(201).json({
      success: true,
      data: result,
      count: result.length
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// POST add candidates to workshop with assessment assignments
router.post('/:id/add-candidates', async (req, res) => {
  try {
    const { candidateIds, assessmentIds = [] } = req.body;
    const workshopId = req.params.id;
    
    if (!candidateIds || !Array.isArray(candidateIds) || candidateIds.length === 0) {
      return res.status(400).json({ success: false, error: 'Candidate IDs array is required' });
    }

    // Get the workshop to find its assessment versions
    const workshop = await Workshop.findById(workshopId);
    if (!workshop) {
      return res.status(404).json({ success: false, error: 'Workshop not found' });
    }

    // Create workshop candidates
    const workshopCandidatesData = candidateIds.map(candidateId => ({
      workshopId,
      candidateId,
      status: 'NOT_INVITED'
    }));
    
    const createdWorkshopCandidates = await WorkshopCandidate.insertMany(workshopCandidatesData, { ordered: false });

    // Use selected assessments from request, these are assessment version IDs
    const selectedVersionIds = assessmentIds || [];
    if (selectedVersionIds.length > 0) {
      const assignments = [];
      for (const wc of createdWorkshopCandidates) {
        for (const versionId of selectedVersionIds) {
          const accessCode = generateAccessCode();
          assignments.push({
            workshopCandidateId: wc._id,
            assessmentVersionId: versionId,
            accessCode,
            accessLink: `/assessment/access?code=${accessCode}`,
            accessStart: workshop.startDatetime || new Date(),
            accessEnd: workshop.endDatetime || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            status: 'ASSIGNED'
          });
        }
      }
      if (assignments.length > 0) {
        await AssessmentAssignment.insertMany(assignments, { ordered: false });
      }
    }

    // Populate and return
    const populatedCandidates = await WorkshopCandidate.find({
      _id: { $in: createdWorkshopCandidates.map(wc => wc._id) }
    }).populate('candidateId');

    res.status(201).json({
      success: true,
      data: populatedCandidates,
      count: createdWorkshopCandidates.length
    });
  } catch (error) {
    console.error('Error adding candidates:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// POST assign assessments to existing workshop candidates
router.post('/:id/assign-assessments', async (req, res) => {
  try {
    const { workshopCandidateIds, assessmentVersionIds } = req.body;
    const workshopId = req.params.id;
    
    if (!workshopCandidateIds || !assessmentVersionIds || assessmentVersionIds.length === 0) {
      return res.status(400).json({ success: false, error: 'Workshop candidate IDs and assessment version IDs are required' });
    }

    const workshop = await Workshop.findById(workshopId);
    if (!workshop) {
      return res.status(404).json({ success: false, error: 'Workshop not found' });
    }

    const assignments = [];
    for (const wcId of workshopCandidateIds) {
      for (const versionId of assessmentVersionIds) {
        // Check if assignment already exists
        const existing = await AssessmentAssignment.findOne({
          workshopCandidateId: wcId,
          assessmentVersionId: versionId
        });
        if (!existing) {
          const accessCode = generateAccessCode();
          assignments.push({
            workshopCandidateId: wcId,
            assessmentVersionId: versionId,
            accessCode,
            accessLink: `/assessment/access?code=${accessCode}`,
            accessStart: workshop.startDatetime || new Date(),
            accessEnd: workshop.endDatetime || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            status: 'ASSIGNED'
          });
        }
      }
    }

    if (assignments.length > 0) {
      await AssessmentAssignment.insertMany(assignments, { ordered: false });
    }

    res.json({ 
      success: true, 
      message: `Created ${assignments.length} assessment assignments`,
      count: assignments.length 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST auto-assign workshop assessments to all candidates without assignments
router.post('/:id/auto-assign-assessments', async (req, res) => {
  try {
    const workshopId = req.params.id;
    
    const workshop = await Workshop.findById(workshopId);
    if (!workshop) {
      return res.status(404).json({ success: false, error: 'Workshop not found' });
    }

    const assessmentVersionIds = workshop.assessmentVersions || [];
    if (assessmentVersionIds.length === 0) {
      return res.status(400).json({ success: false, error: 'Workshop has no assessments configured' });
    }

    // Get all workshop candidates
    const workshopCandidates = await WorkshopCandidate.find({ workshopId });
    
    const assignments = [];
    for (const wc of workshopCandidates) {
      for (const versionId of assessmentVersionIds) {
        // Check if assignment already exists
        const existing = await AssessmentAssignment.findOne({
          workshopCandidateId: wc._id,
          assessmentVersionId: versionId
        });
        if (!existing) {
          const accessCode = generateAccessCode();
          assignments.push({
            workshopCandidateId: wc._id,
            assessmentVersionId: versionId,
            accessCode,
            accessLink: `/assessment/access?code=${accessCode}`,
            accessStart: workshop.startDatetime || new Date(),
            accessEnd: workshop.endDatetime || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            status: 'ASSIGNED'
          });
        }
      }
    }

    if (assignments.length > 0) {
      await AssessmentAssignment.insertMany(assignments, { ordered: false });
    }

    res.json({ 
      success: true, 
      message: `Created ${assignments.length} assessment assignments for ${workshopCandidates.length} candidates`,
      count: assignments.length 
    });
  } catch (error) {
    console.error('Auto-assign error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET workshop assessment assignments with results
router.get('/:id/assessments', async (req, res) => {
  try {
    const workshopCandidates = await WorkshopCandidate.find({ 
      workshopId: req.params.id 
    }).populate('candidateId');
    
    const workshopCandidateIds = workshopCandidates.map(wc => wc._id);
    
    // Get all assignments for this workshop
    const assignments = await AssessmentAssignment.find({
      workshopCandidateId: { $in: workshopCandidateIds }
    })
    .populate({
      path: 'workshopCandidateId',
      populate: { path: 'candidateId' }
    })
    .populate({
      path: 'assessmentVersionId',
      populate: { path: 'assessmentId' }
    });
    
    // Get results for each assignment
    const assignmentsWithResults = await Promise.all(
      assignments.map(async (assignment) => {
        const results = await AssessmentResult.find({ 
          assignmentId: assignment._id 
        });
        
        const report = await Report.findOne({ 
          assignmentId: assignment._id 
        });
        
        // Calculate overall score and band
        let totalScore = 0;
        let totalMaxScore = 0;
        let overallBand = null;
        
        if (results.length > 0) {
          totalScore = results.reduce((sum, r) => sum + r.rawScore, 0);
          totalMaxScore = results.reduce((sum, r) => sum + r.maxPossibleScore, 0);
          const avgPercentage = totalMaxScore > 0 ? Math.round((totalScore / totalMaxScore) * 100) : 0;
          
          // Determine overall band based on average percentage
          if (avgPercentage >= 80) overallBand = 'EXCEPTIONAL';
          else if (avgPercentage >= 60) overallBand = 'STRONG';
          else if (avgPercentage >= 40) overallBand = 'DEVELOPING';
          else if (avgPercentage >= 20) overallBand = 'EMERGING';
          else overallBand = 'FOUNDATIONAL';
        }
        
        return {
          ...assignment.toObject(),
          results,
          report,
          overallScore: {
            totalScore,
            totalMaxScore,
            percentage: totalMaxScore > 0 ? Math.round((totalScore / totalMaxScore) * 100) : 0,
            overallBand
          }
        };
      })
    );
    
    // Sort by candidate name alphabetically
    assignmentsWithResults.sort((a, b) => {
      const nameA = (a.workshopCandidateId?.candidateId?.name || '').toLowerCase();
      const nameB = (b.workshopCandidateId?.candidateId?.name || '').toLowerCase();
      return nameA.localeCompare(nameB);
    });
    
    res.json({
      success: true,
      data: assignmentsWithResults
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST send invitations
router.post('/:id/invite', async (req, res) => {
  try {
    const { workshopCandidateIds } = req.body;
    
    const workshop = await Workshop.findById(req.params.id);
    if (!workshop) {
      return res.status(404).json({ success: false, error: 'Workshop not found' });
    }
    
    // Update status to INVITED
    const result = await WorkshopCandidate.updateMany(
      { 
        _id: { $in: workshopCandidateIds },
        workshopId: req.params.id,
        status: 'NOT_INVITED'
      },
      { 
        $set: { 
          status: 'INVITED',
          invitedAt: new Date()
        }
      }
    );
    
    // Create assignments for each assessment version in the workshop
    for (const versionId of workshop.assessmentVersions) {
      const workshopCandidates = await WorkshopCandidate.find({
        _id: { $in: workshopCandidateIds }
      });
      
      const assignments = workshopCandidates.map(wc => ({
        workshopCandidateId: wc._id,
        assessmentVersionId: versionId,
        accessStart: workshop.startDatetime,
        accessEnd: workshop.endDatetime,
        status: 'ASSIGNED'
      }));
      
      await AssessmentAssignment.insertMany(assignments, { ordered: false }).catch(() => {});
    }
    
    res.json({
      success: true,
      modifiedCount: result.modifiedCount
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
