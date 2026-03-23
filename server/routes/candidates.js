const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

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
    const existing = await prisma.candidate.findFirst({ where: { accessKey } });
    exists = !!existing;
  }
  return accessKey;
};

// GET all candidates
router.get('/', async (req, res) => {
  try {
    const { clientId, status, search, page = 1, limit = 50 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const where = {};
    if (clientId) where.clientId = clientId;
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { department: { contains: search, mode: 'insensitive' } }
      ];
    }
    
    const [candidates, total] = await Promise.all([
      prisma.candidate.findMany({
        where,
        include: { client: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit)
      }),
      prisma.candidate.count({ where })
    ]);
    
    res.json({
      success: true,
      data: candidates,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single candidate
router.get('/:id', async (req, res) => {
  try {
    const candidate = await prisma.candidate.findUnique({
      where: { id: req.params.id },
      include: {
        client: { select: { id: true, name: true } },
        workshopCandidates: {
          include: {
            workshop: { select: { id: true, name: true, status: true, startDatetime: true, endDatetime: true } }
          }
        }
      }
    });
    
    if (!candidate) {
      return res.status(404).json({ success: false, error: 'Candidate not found' });
    }
    
    res.json({
      success: true,
      data: {
        ...candidate,
        workshopParticipations: candidate.workshopCandidates
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create candidate
router.post('/', async (req, res) => {
  try {
    const accessKey = await getUniqueAccessKey();
    const candidate = await prisma.candidate.create({
      data: {
        ...req.body,
        accessKey
      }
    });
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
    
    const createdCandidates = [];
    for (const c of candidates) {
      const accessKey = await getUniqueAccessKey();
      const candidate = await prisma.candidate.create({
        data: { ...c, clientId, accessKey }
      });
      createdCandidates.push(candidate);
    }
    
    res.status(201).json({
      success: true,
      data: createdCandidates,
      count: createdCandidates.length
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// PUT update candidate
router.put('/:id', async (req, res) => {
  try {
    const candidate = await prisma.candidate.update({
      where: { id: req.params.id },
      data: req.body
    });
    res.json({ success: true, data: candidate });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Candidate not found' });
    }
    res.status(400).json({ success: false, error: error.message });
  }
});

// GET check candidate workshop assignments before deactivation
router.get('/:id/workshop-assignments', async (req, res) => {
  try {
    const candidateId = req.params.id;
    
    const workshopAssignments = await prisma.workshopCandidate.findMany({
      where: {
        candidateId,
        status: { in: ['INVITED', 'IN_PROGRESS'] },
        workshop: { status: 'ACTIVE' }
      },
      include: {
        workshop: { select: { name: true, status: true } },
        assessmentAssignments: {
          include: {
            assessmentVersion: {
              include: { assessment: { select: { name: true, code: true } } }
            }
          }
        }
      }
    });
    
    const assignmentsWithAssessments = workshopAssignments.map(wa => ({
      workshopName: wa.workshop.name,
      workshopStatus: wa.workshop.status,
      candidateStatus: wa.status,
      assessments: wa.assessmentAssignments.map(a => ({
        name: a.assessmentVersion?.assessment?.name || 'Unknown',
        status: a.status
      }))
    }));
    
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
    
    const candidate = await prisma.candidate.update({
      where: { id: candidateId },
      data: { status: 'inactive' }
    });
    
    // Pause all workshop participations
    await prisma.workshopCandidate.updateMany({
      where: {
        candidateId,
        status: { in: ['NOT_INVITED', 'INVITED', 'IN_PROGRESS'] }
      },
      data: { status: 'PAUSED' }
    });
    
    // Get workshop candidate IDs
    const wcIds = await prisma.workshopCandidate.findMany({
      where: { candidateId },
      select: { id: true }
    });
    
    // Pause all active assessment assignments
    await prisma.assessmentAssignment.updateMany({
      where: {
        workshopCandidateId: { in: wcIds.map(wc => wc.id) },
        status: { in: ['ASSIGNED', 'IN_PROGRESS'] }
      },
      data: { status: 'PAUSED' }
    });
    
    res.json({ success: true, data: candidate });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Candidate not found' });
    }
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT activate candidate and resume their assessments
router.put('/:id/activate', async (req, res) => {
  try {
    const candidateId = req.params.id;
    
    const candidate = await prisma.candidate.update({
      where: { id: candidateId },
      data: { status: 'active' }
    });
    
    // Resume paused workshop participations
    const pausedParticipations = await prisma.workshopCandidate.findMany({
      where: { candidateId, status: 'PAUSED' }
    });
    
    for (const wc of pausedParticipations) {
      const restoredStatus = wc.invitedAt ? 'INVITED' : 'NOT_INVITED';
      await prisma.workshopCandidate.update({
        where: { id: wc.id },
        data: { status: restoredStatus }
      });
    }
    
    // Resume paused assessment assignments
    const wcIds = await prisma.workshopCandidate.findMany({
      where: { candidateId },
      select: { id: true }
    });
    
    await prisma.assessmentAssignment.updateMany({
      where: {
        workshopCandidateId: { in: wcIds.map(wc => wc.id) },
        status: 'PAUSED'
      },
      data: { status: 'ASSIGNED' }
    });
    
    res.json({ success: true, data: candidate });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Candidate not found' });
    }
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST generate access keys for existing candidates without one
router.post('/generate-access-keys', async (req, res) => {
  try {
    const candidatesWithoutKey = await prisma.candidate.findMany({
      where: {
        OR: [{ accessKey: null }, { accessKey: '' }]
      }
    });
    
    let updated = 0;
    for (const candidate of candidatesWithoutKey) {
      const accessKey = await getUniqueAccessKey();
      await prisma.candidate.update({
        where: { id: candidate.id },
        data: { accessKey }
      });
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
    const candidate = await prisma.candidate.update({
      where: { id: req.params.id },
      data: { status: 'inactive' }
    });
    res.json({ success: true, data: candidate });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Candidate not found' });
    }
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
