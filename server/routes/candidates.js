const express = require('express');
const router = express.Router();
const { Candidate, WorkshopCandidate, AssessmentAssignment } = require('../models');

// Generate random access key in XXX-XXX format
const generateAccessKey = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const part1 = Array.from({ length: 3 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  const part2 = Array.from({ length: 3 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `${part1}-${part2}`;
};

// Ensure unique access key
const getUniqueAccessKey = async () => {
  let accessKey;
  let exists = true;
  while (exists) {
    accessKey = generateAccessKey();
    const existing = await Candidate.findOne({ accessKey });
    exists = !!existing;
  }
  return accessKey;
};

// GET all candidates
router.get('/', async (req, res) => {
  try {
    const { clientId, status, search, page = 1, limit = 50 } = req.query;
    
    const query = {};
    if (clientId) query.clientId = clientId;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } }
      ];
    }
    
    const candidates = await Candidate.find(query)
      .populate('clientId', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    
    const total = await Candidate.countDocuments(query);
    
    res.json({
      success: true,
      data: candidates,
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

// GET single candidate
router.get('/:id', async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id)
      .populate('clientId', 'name');
    
    if (!candidate) {
      return res.status(404).json({ success: false, error: 'Candidate not found' });
    }
    
    // Get workshop participation
    const workshopParticipations = await WorkshopCandidate.find({ candidateId: candidate._id })
      .populate({
        path: 'workshopId',
        select: 'name status startDatetime endDatetime'
      });
    
    res.json({
      success: true,
      data: {
        ...candidate.toObject(),
        workshopParticipations
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create candidate
router.post('/', async (req, res) => {
  try {
    // Generate unique access key
    const accessKey = await getUniqueAccessKey();
    const candidate = new Candidate({ ...req.body, accessKey });
    await candidate.save();
    res.status(201).json({ success: true, data: candidate });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// POST bulk create candidates
router.post('/bulk', async (req, res) => {
  try {
    const { candidates, clientId } = req.body;
    
    if (!candidates || !Array.isArray(candidates)) {
      return res.status(400).json({ success: false, error: 'Candidates array is required' });
    }
    
    const candidatesWithClient = candidates.map(c => ({
      ...c,
      clientId
    }));
    
    const result = await Candidate.insertMany(candidatesWithClient, { ordered: false });
    
    res.status(201).json({
      success: true,
      data: result,
      count: result.length
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// PUT update candidate
router.put('/:id', async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!candidate) {
      return res.status(404).json({ success: false, error: 'Candidate not found' });
    }
    
    res.json({ success: true, data: candidate });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// GET check candidate workshop assignments before deactivation
router.get('/:id/workshop-assignments', async (req, res) => {
  try {
    const candidateId = req.params.id;
    
    // Find all workshop participations for this candidate
    const workshopAssignments = await WorkshopCandidate.find({ 
      candidateId,
      status: { $in: ['INVITED', 'IN_PROGRESS'] }
    }).populate({
      path: 'workshopId',
      select: 'name status',
      match: { status: 'ACTIVE' }
    });
    
    // Filter out null workshopId (inactive workshops)
    const activeAssignments = workshopAssignments.filter(wa => wa.workshopId);
    
    // Get assessment assignments for each workshop candidate
    const assignmentsWithAssessments = await Promise.all(
      activeAssignments.map(async (wa) => {
        const assessments = await AssessmentAssignment.find({ workshopCandidateId: wa._id })
          .populate({
            path: 'assessmentVersionId',
            populate: { path: 'assessmentId', select: 'name code' }
          });
        return {
          workshopName: wa.workshopId.name,
          workshopStatus: wa.workshopId.status,
          candidateStatus: wa.status,
          assessments: assessments.map(a => ({
            name: a.assessmentVersionId?.assessmentId?.name || 'Unknown',
            status: a.status
          }))
        };
      })
    );
    
    res.json({
      success: true,
      hasActiveAssignments: assignmentsWithAssessments.length > 0,
      assignments: assignmentsWithAssessments
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT deactivate candidate and pause their assessments
router.put('/:id/deactivate', async (req, res) => {
  try {
    const candidateId = req.params.id;
    
    // Update candidate status
    const candidate = await Candidate.findByIdAndUpdate(
      candidateId,
      { status: 'inactive' },
      { new: true }
    );
    
    if (!candidate) {
      return res.status(404).json({ success: false, error: 'Candidate not found' });
    }
    
    // Pause all workshop participations (including not_invited)
    await WorkshopCandidate.updateMany(
      { candidateId, status: { $in: ['NOT_INVITED', 'INVITED', 'IN_PROGRESS'] } },
      { status: 'PAUSED' }
    );
    
    // Pause all active assessment assignments
    await AssessmentAssignment.updateMany(
      { 
        workshopCandidateId: { 
          $in: (await WorkshopCandidate.find({ candidateId })).map(wc => wc._id) 
        },
        status: { $in: ['PENDING', 'IN_PROGRESS'] }
      },
      { status: 'PAUSED' }
    );
    
    res.json({ success: true, data: candidate });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT activate candidate and resume their assessments
router.put('/:id/activate', async (req, res) => {
  try {
    const candidateId = req.params.id;
    
    // Update candidate status
    const candidate = await Candidate.findByIdAndUpdate(
      candidateId,
      { status: 'active' },
      { new: true }
    );
    
    if (!candidate) {
      return res.status(404).json({ success: false, error: 'Candidate not found' });
    }
    
    // Resume paused workshop participations - restore correct status based on invitedAt
    const pausedParticipations = await WorkshopCandidate.find({ candidateId, status: 'PAUSED' });
    for (const wc of pausedParticipations) {
      // If invitedAt is set, they were invited before being paused
      // Otherwise, they were never invited (NOT_INVITED)
      const restoredStatus = wc.invitedAt ? 'INVITED' : 'NOT_INVITED';
      await WorkshopCandidate.findByIdAndUpdate(wc._id, { status: restoredStatus });
    }
    
    // Resume paused assessment assignments
    await AssessmentAssignment.updateMany(
      { 
        workshopCandidateId: { 
          $in: (await WorkshopCandidate.find({ candidateId })).map(wc => wc._id) 
        },
        status: 'PAUSED'
      },
      { status: 'PENDING' }
    );
    
    res.json({ success: true, data: candidate });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST generate access keys for existing candidates without one
router.post('/generate-access-keys', async (req, res) => {
  try {
    const candidatesWithoutKey = await Candidate.find({ 
      $or: [{ accessKey: null }, { accessKey: '' }, { accessKey: { $exists: false } }]
    });
    
    let updated = 0;
    for (const candidate of candidatesWithoutKey) {
      const accessKey = await getUniqueAccessKey();
      await Candidate.findByIdAndUpdate(candidate._id, { accessKey });
      updated++;
    }
    
    res.json({ 
      success: true, 
      message: `Generated access keys for ${updated} candidates`,
      updatedCount: updated 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE candidate (archive)
router.delete('/:id', async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      { status: 'inactive' },
      { new: true }
    );
    
    if (!candidate) {
      return res.status(404).json({ success: false, error: 'Candidate not found' });
    }
    
    res.json({ success: true, data: candidate });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
