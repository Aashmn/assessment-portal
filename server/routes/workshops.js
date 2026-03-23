const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const prisma = require('../lib/prisma');

// Generate unique access code
const generateAccessCode = () => crypto.randomBytes(4).toString('hex').toUpperCase();

// GET all workshops
router.get('/', async (req, res) => {
  try {
    const { clientId, status, page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const where = {};
    if (clientId) where.clientId = clientId;
    if (status) where.status = status;
    
    const [workshops, total] = await Promise.all([
      prisma.workshop.findMany({
        where,
        include: {
          client: { select: { id: true, name: true } },
          workshopAssessments: {
            include: { assessmentVersion: { include: { assessment: true } } }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit)
      }),
      prisma.workshop.count({ where })
    ]);
    
    const workshopsWithVersions = workshops.map(w => ({
      ...w,
      assessmentVersions: w.workshopAssessments.map(wa => wa.assessmentVersion),
      workshopAssessments: undefined
    }));
    
    res.json({
      success: true,
      data: workshopsWithVersions,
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

// PATCH fix workshop candidate statuses based on invitedAt
router.patch('/:id/fix-candidate-statuses', async (req, res) => {
  try {
    const workshopId = req.params.id;
    
    const result = await prisma.workshopCandidate.updateMany({
      where: { workshopId, status: 'INVITED', invitedAt: null },
      data: { status: 'NOT_INVITED' }
    });
    
    res.json({ 
      success: true, 
      message: `Fixed ${result.count} candidate statuses`,
      modifiedCount: result.count 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single workshop with stats
router.get('/:id', async (req, res) => {
  try {
    const workshop = await prisma.workshop.findUnique({
      where: { id: req.params.id },
      include: {
        client: { select: { id: true, name: true } },
        workshopAssessments: {
          include: { 
            assessmentVersion: { 
              include: { assessment: { select: { id: true, name: true, code: true, type: true } } } 
            } 
          }
        },
        _count: { select: { workshopCandidates: true } }
      }
    });
    
    if (!workshop) {
      return res.status(404).json({ success: false, error: 'Workshop not found' });
    }
    
    // Get stats
    const [notInvited, invited, inProgress, completed] = await Promise.all([
      prisma.workshopCandidate.count({ where: { workshopId: workshop.id, status: 'NOT_INVITED' } }),
      prisma.workshopCandidate.count({ where: { workshopId: workshop.id, status: 'INVITED' } }),
      prisma.workshopCandidate.count({ where: { workshopId: workshop.id, status: 'IN_PROGRESS' } }),
      prisma.workshopCandidate.count({ where: { workshopId: workshop.id, status: 'COMPLETED' } })
    ]);
    
    res.json({
      success: true,
      data: {
        ...workshop,
        assessmentVersions: workshop.workshopAssessments.map(wa => wa.assessmentVersion),
        workshopAssessments: undefined,
        stats: {
          totalInvited: workshop._count.workshopCandidates,
          notInvited,
          invited,
          inProgress,
          completed
        }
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
      name, description, clientId, startDatetime, endDatetime, 
      assessmentTypes, reportReleaseRule, reportDelayDays, status 
    } = req.body;

    // Convert assessment IDs to their active/latest version IDs
    let assessmentVersionIds = [];
    if (assessmentTypes && assessmentTypes.length > 0) {
      for (const assessmentId of assessmentTypes) {
        const activeVersion = await prisma.assessmentVersion.findFirst({
          where: { assessmentId, status: 'ACTIVE' },
          orderBy: { createdAt: 'desc' }
        });
        
        if (activeVersion) {
          assessmentVersionIds.push(activeVersion.id);
        } else {
          const latestVersion = await prisma.assessmentVersion.findFirst({
            where: { assessmentId },
            orderBy: { createdAt: 'desc' }
          });
          if (latestVersion) assessmentVersionIds.push(latestVersion.id);
        }
      }
    }

    const mapReportReleaseRule = (rule) => {
      const r = (rule || 'immediate').toLowerCase();
      switch (r) {
        case 'delayed': return 'AFTER_X_DAYS';
        case 'manual': return 'MANUAL';
        default: return 'IMMEDIATE';
      }
    };

    const workshop = await prisma.workshop.create({
      data: {
        name,
        description,
        clientId,
        startDatetime: startDatetime ? new Date(startDatetime) : null,
        endDatetime: endDatetime ? new Date(endDatetime) : null,
        reportReleaseRule: mapReportReleaseRule(reportReleaseRule),
        reportDelayDays: reportDelayDays || null,
        status: (status || 'active').toUpperCase(),
        workshopAssessments: {
          create: assessmentVersionIds.map(vId => ({ assessmentVersionId: vId }))
        }
      },
      include: {
        workshopAssessments: { include: { assessmentVersion: true } }
      }
    });
    
    res.status(201).json({ 
      success: true, 
      data: {
        ...workshop,
        assessmentVersions: workshop.workshopAssessments.map(wa => wa.assessmentVersion)
      }
    });
  } catch (error) {
    console.error('Workshop creation error:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// PUT update workshop
router.put('/:id', async (req, res) => {
  try {
    const workshop = await prisma.workshop.findUnique({ where: { id: req.params.id } });
    
    if (!workshop) {
      return res.status(404).json({ success: false, error: 'Workshop not found' });
    }
    
    if (workshop.status === 'CLOSED' && req.body.status !== 'CLOSED') {
      return res.status(400).json({ success: false, error: 'Cannot modify a closed workshop' });
    }

    const { assessmentTypes, reportReleaseRule, startDatetime, endDatetime, ...otherData } = req.body;

    // Build update data
    const updateData = { ...otherData };
    if (startDatetime) updateData.startDatetime = new Date(startDatetime);
    if (endDatetime) updateData.endDatetime = new Date(endDatetime);
    
    if (reportReleaseRule) {
      const r = reportReleaseRule.toLowerCase();
      switch (r) {
        case 'delayed': updateData.reportReleaseRule = 'AFTER_X_DAYS'; break;
        case 'manual': updateData.reportReleaseRule = 'MANUAL'; break;
        case 'immediate': updateData.reportReleaseRule = 'IMMEDIATE'; break;
        default: updateData.reportReleaseRule = reportReleaseRule.toUpperCase();
      }
    }

    // Update workshop assessments if provided
    if (assessmentTypes && Array.isArray(assessmentTypes)) {
      const assessmentVersionIds = [];
      for (const assessmentId of assessmentTypes) {
        const activeVersion = await prisma.assessmentVersion.findFirst({
          where: { assessmentId, status: 'ACTIVE' },
          orderBy: { createdAt: 'desc' }
        });
        if (activeVersion) {
          assessmentVersionIds.push(activeVersion.id);
        } else {
          const latestVersion = await prisma.assessmentVersion.findFirst({
            where: { assessmentId },
            orderBy: { createdAt: 'desc' }
          });
          if (latestVersion) assessmentVersionIds.push(latestVersion.id);
        }
      }
      
      // Delete existing and recreate
      await prisma.workshopAssessmentVersion.deleteMany({ where: { workshopId: req.params.id } });
      await prisma.workshopAssessmentVersion.createMany({
        data: assessmentVersionIds.map(vId => ({ workshopId: req.params.id, assessmentVersionId: vId }))
      });
    }

    const updated = await prisma.workshop.update({
      where: { id: req.params.id },
      data: updateData,
      include: {
        workshopAssessments: { include: { assessmentVersion: true } }
      }
    });
    
    res.json({ 
      success: true, 
      data: {
        ...updated,
        assessmentVersions: updated.workshopAssessments.map(wa => wa.assessmentVersion)
      }
    });
  } catch (error) {
    console.error('Workshop update error:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// DELETE workshop
router.delete('/:id', async (req, res) => {
  try {
    const workshop = await prisma.workshop.findUnique({ where: { id: req.params.id } });
    
    if (!workshop) {
      return res.status(404).json({ success: false, error: 'Workshop not found' });
    }
    
    // Cascade delete handled by Prisma schema
    await prisma.workshop.delete({ where: { id: req.params.id } });
    
    res.json({ success: true, message: 'Workshop deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET workshop candidates
router.get('/:id/candidates', async (req, res) => {
  try {
    const { status, page = 1, limit = 50 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const where = { workshopId: req.params.id };
    if (status) where.status = status;
    
    const [workshopCandidates, total] = await Promise.all([
      prisma.workshopCandidate.findMany({
        where,
        include: {
          candidate: true,
          assessmentAssignments: {
            include: {
              assessmentVersion: { include: { assessment: true } }
            }
          }
        },
        skip,
        take: parseInt(limit)
      }),
      prisma.workshopCandidate.count({ where })
    ]);
    
    const candidatesWithAssessments = workshopCandidates.map(wc => ({
      ...wc,
      candidateId: wc.candidate,
      assessments: wc.assessmentAssignments.map(a => ({
        id: a.assessmentVersion?.assessment?.id,
        name: a.assessmentVersion?.assessment?.name,
        code: a.assessmentVersion?.assessment?.code,
        status: a.status
      })),
      accessKey: wc.candidate?.accessKey || null
    })).sort((a, b) => {
      const nameA = (a.candidate?.name || '').toLowerCase();
      const nameB = (b.candidate?.name || '').toLowerCase();
      return nameA.localeCompare(nameB);
    });
    
    res.json({
      success: true,
      data: candidatesWithAssessments,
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

// POST add candidates to workshop
router.post('/:id/candidates', async (req, res) => {
  try {
    const { candidateIds } = req.body;
    
    if (!candidateIds || !Array.isArray(candidateIds)) {
      return res.status(400).json({ success: false, error: 'Candidate IDs array is required' });
    }
    
    const created = await prisma.workshopCandidate.createMany({
      data: candidateIds.map(candidateId => ({
        workshopId: req.params.id,
        candidateId,
        status: 'NOT_INVITED'
      })),
      skipDuplicates: true
    });
    
    res.status(201).json({ success: true, count: created.count });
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

    const workshop = await prisma.workshop.findUnique({ where: { id: workshopId } });
    if (!workshop) {
      return res.status(404).json({ success: false, error: 'Workshop not found' });
    }

    // Create workshop candidates
    const createdWcs = [];
    for (const candidateId of candidateIds) {
      try {
        const wc = await prisma.workshopCandidate.create({
          data: { workshopId, candidateId, status: 'NOT_INVITED' }
        });
        createdWcs.push(wc);
      } catch (e) {
        // Skip duplicates
      }
    }

    // Create assignments
    if (assessmentIds.length > 0 && createdWcs.length > 0) {
      const assignments = [];
      for (const wc of createdWcs) {
        for (const versionId of assessmentIds) {
          const accessCode = generateAccessCode();
          assignments.push({
            workshopCandidateId: wc.id,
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
        await prisma.assessmentAssignment.createMany({ data: assignments, skipDuplicates: true });
      }
    }

    const populatedCandidates = await prisma.workshopCandidate.findMany({
      where: { id: { in: createdWcs.map(wc => wc.id) } },
      include: { candidate: true }
    });

    res.status(201).json({
      success: true,
      data: populatedCandidates,
      count: createdWcs.length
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

    const workshop = await prisma.workshop.findUnique({ where: { id: workshopId } });
    if (!workshop) {
      return res.status(404).json({ success: false, error: 'Workshop not found' });
    }

    const assignments = [];
    for (const wcId of workshopCandidateIds) {
      for (const versionId of assessmentVersionIds) {
        const existing = await prisma.assessmentAssignment.findFirst({
          where: { workshopCandidateId: wcId, assessmentVersionId: versionId }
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
      await prisma.assessmentAssignment.createMany({ data: assignments });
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
    
    const workshop = await prisma.workshop.findUnique({
      where: { id: workshopId },
      include: { workshopAssessments: true }
    });
    if (!workshop) {
      return res.status(404).json({ success: false, error: 'Workshop not found' });
    }

    const assessmentVersionIds = workshop.workshopAssessments.map(wa => wa.assessmentVersionId);
    if (assessmentVersionIds.length === 0) {
      return res.status(400).json({ success: false, error: 'Workshop has no assessments configured' });
    }

    const workshopCandidates = await prisma.workshopCandidate.findMany({ where: { workshopId } });
    
    const assignments = [];
    for (const wc of workshopCandidates) {
      for (const versionId of assessmentVersionIds) {
        const existing = await prisma.assessmentAssignment.findFirst({
          where: { workshopCandidateId: wc.id, assessmentVersionId: versionId }
        });
        if (!existing) {
          const accessCode = generateAccessCode();
          assignments.push({
            workshopCandidateId: wc.id,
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
      await prisma.assessmentAssignment.createMany({ data: assignments });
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
    const workshopCandidates = await prisma.workshopCandidate.findMany({
      where: { workshopId: req.params.id },
      include: { candidate: true }
    });
    
    const workshopCandidateIds = workshopCandidates.map(wc => wc.id);
    
    const assignments = await prisma.assessmentAssignment.findMany({
      where: { workshopCandidateId: { in: workshopCandidateIds } },
      include: {
        workshopCandidate: { include: { candidate: true } },
        assessmentVersion: { include: { assessment: true } },
        results: true,
        reports: true
      }
    });
    
    const assignmentsWithResults = assignments.map(assignment => {
      let totalScore = 0;
      let totalMaxScore = 0;
      let overallBand = null;
      
      if (assignment.results.length > 0) {
        totalScore = assignment.results.reduce((sum, r) => sum + r.rawScore, 0);
        totalMaxScore = assignment.results.reduce((sum, r) => sum + r.maxPossibleScore, 0);
        const avgPercentage = totalMaxScore > 0 ? Math.round((totalScore / totalMaxScore) * 100) : 0;
        
        if (avgPercentage >= 80) overallBand = 'EXCEPTIONAL';
        else if (avgPercentage >= 60) overallBand = 'STRONG';
        else if (avgPercentage >= 40) overallBand = 'DEVELOPING';
        else if (avgPercentage >= 20) overallBand = 'EMERGING';
        else overallBand = 'FOUNDATIONAL';
      }
      
      return {
        ...assignment,
        workshopCandidateId: assignment.workshopCandidate,
        assessmentVersionId: assignment.assessmentVersion,
        report: assignment.reports[0] || null,
        overallScore: {
          totalScore,
          totalMaxScore,
          percentage: totalMaxScore > 0 ? Math.round((totalScore / totalMaxScore) * 100) : 0,
          overallBand
        }
      };
    }).sort((a, b) => {
      const nameA = (a.workshopCandidate?.candidate?.name || '').toLowerCase();
      const nameB = (b.workshopCandidate?.candidate?.name || '').toLowerCase();
      return nameA.localeCompare(nameB);
    });
    
    res.json({ success: true, data: assignmentsWithResults });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST send invitations
router.post('/:id/invite', async (req, res) => {
  try {
    const { workshopCandidateIds } = req.body;
    
    const workshop = await prisma.workshop.findUnique({
      where: { id: req.params.id },
      include: { workshopAssessments: true }
    });
    if (!workshop) {
      return res.status(404).json({ success: false, error: 'Workshop not found' });
    }
    
    // Update status to INVITED
    const result = await prisma.workshopCandidate.updateMany({
      where: {
        id: { in: workshopCandidateIds },
        workshopId: req.params.id,
        status: 'NOT_INVITED'
      },
      data: { status: 'INVITED', invitedAt: new Date() }
    });
    
    // Create assignments for each assessment version
    for (const wa of workshop.workshopAssessments) {
      const workshopCandidates = await prisma.workshopCandidate.findMany({
        where: { id: { in: workshopCandidateIds } }
      });
      
      for (const wc of workshopCandidates) {
        const existing = await prisma.assessmentAssignment.findFirst({
          where: { workshopCandidateId: wc.id, assessmentVersionId: wa.assessmentVersionId }
        });
        if (!existing) {
          const accessCode = generateAccessCode();
          await prisma.assessmentAssignment.create({
            data: {
              workshopCandidateId: wc.id,
              assessmentVersionId: wa.assessmentVersionId,
              accessCode,
              accessLink: `/assessment/access?code=${accessCode}`,
              accessStart: workshop.startDatetime,
              accessEnd: workshop.endDatetime,
              status: 'ASSIGNED'
            }
          });
        }
      }
    }
    
    res.json({ success: true, modifiedCount: result.count });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
