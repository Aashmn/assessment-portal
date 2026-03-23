const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

// GET all reports
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [reports, total] = await Promise.all([
      prisma.report.findMany({
        include: {
          assignment: {
            include: {
              workshopCandidate: {
                include: {
                  candidate: { select: { name: true, email: true, designation: true, department: true } },
                  workshop: { select: { name: true, clientId: true } }
                }
              },
              assessmentVersion: { select: { versionNumber: true } }
            }
          }
        },
        orderBy: { generatedAt: 'desc' },
        skip,
        take: parseInt(limit)
      }),
      prisma.report.count()
    ]);
    
    res.json({
      success: true,
      data: reports.map(r => ({ ...r, assignmentId: r.assignment })),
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

// GET single report
router.get('/:id', async (req, res) => {
  try {
    const report = await prisma.report.findUnique({
      where: { id: req.params.id },
      include: {
        assignment: {
          include: {
            workshopCandidate: {
              include: {
                candidate: true,
                workshop: { include: { client: true } }
              }
            },
            assessmentVersion: { include: { assessment: true } },
            results: true
          }
        }
      }
    });
    
    if (!report) {
      return res.status(404).json({ success: false, error: 'Report not found' });
    }
    
    res.json({
      success: true,
      data: {
        ...report,
        assignmentId: report.assignment,
        results: report.assignment.results
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST generate report for assignment
router.post('/generate/:assignmentId', async (req, res) => {
  try {
    const assignment = await prisma.assessmentAssignment.findUnique({
      where: { id: req.params.assignmentId },
      include: {
        workshopCandidate: {
          include: {
            candidate: true,
            workshop: true
          }
        },
        assessmentVersion: true,
        results: true
      }
    });
    
    if (!assignment) {
      return res.status(404).json({ success: false, error: 'Assignment not found' });
    }
    
    if (assignment.status !== 'SUBMITTED') {
      return res.status(400).json({ success: false, error: 'Assessment not yet submitted' });
    }
    
    // Check if report already exists
    const existingReport = await prisma.report.findFirst({ where: { assignmentId: assignment.id } });
    if (existingReport) {
      return res.status(400).json({ success: false, error: 'Report already exists', data: existingReport });
    }
    
    const results = assignment.results;
    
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
    
    const candidateName = assignment.workshopCandidate.candidate.name;
    const totalScore = results.reduce((sum, r) => sum + r.rawScore, 0);
    const avgBand = results[0]?.bandName || 'PARTICIPATIVE';
    
    const report = await prisma.report.create({
      data: {
        assignmentId: assignment.id,
        executiveSummary: `${candidateName} demonstrates ${avgBand.toLowerCase()} behavioral alignment with a total score of ${totalScore}. The assessment reveals specific areas of strength and opportunities for development across the four AOIO pillars.`,
        strengths: strengths.length > 0 ? strengths : ['Shows potential for growth'],
        watchOuts: watchOuts.length > 0 ? watchOuts : ['Continue developing all areas'],
        recommendations: results.slice(0, 3).flatMap(r => (r.recommendedActions || []).slice(0, 1)),
        pillarDetails: pillarDetails,
        generatedAt: new Date(),
        releasedAt: assignment.workshopCandidate.workshop.reportReleaseRule === 'IMMEDIATE' ? new Date() : null
      }
    });
    
    res.status(201).json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT release report
router.put('/:id/release', async (req, res) => {
  try {
    const report = await prisma.report.findUnique({ where: { id: req.params.id } });
    
    if (!report) {
      return res.status(404).json({ success: false, error: 'Report not found' });
    }
    
    if (report.releasedAt) {
      return res.status(400).json({ success: false, error: 'Report already released' });
    }
    
    const updated = await prisma.report.update({
      where: { id: req.params.id },
      data: { releasedAt: new Date() }
    });
    
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET reports by workshop
router.get('/workshop/:workshopId', async (req, res) => {
  try {
    const reports = await prisma.report.findMany({
      where: {
        assignment: {
          workshopCandidate: { workshopId: req.params.workshopId }
        }
      },
      include: {
        assignment: {
          include: {
            workshopCandidate: {
              include: { candidate: { select: { name: true, email: true, designation: true } } }
            }
          }
        }
      }
    });
    
    res.json({ success: true, data: reports.map(r => ({ ...r, assignmentId: r.assignment })) });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET reports by client
router.get('/client/:clientId', async (req, res) => {
  try {
    const reports = await prisma.report.findMany({
      where: {
        assignment: {
          workshopCandidate: {
            workshop: { clientId: req.params.clientId }
          }
        }
      },
      include: {
        assignment: {
          include: {
            workshopCandidate: {
              include: {
                candidate: { select: { name: true, email: true, designation: true, department: true } },
                workshop: { select: { name: true } }
              }
            }
          }
        }
      },
      orderBy: { generatedAt: 'desc' }
    });
    
    res.json({ success: true, data: reports.map(r => ({ ...r, assignmentId: r.assignment })) });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
