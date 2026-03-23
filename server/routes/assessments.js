const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

// GET all assessments
router.get('/', async (req, res) => {
  try {
    const assessments = await prisma.assessment.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        versions: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });
    
    const assessmentsWithVersions = assessments.map(assessment => {
      const activeVersion = assessment.versions.find(v => v.status === 'ACTIVE');
      const latestVersion = assessment.versions[0];
      return {
        ...assessment,
        activeVersion,
        latestVersion,
        versionCount: assessment.versions.length,
        versions: undefined
      };
    });
    
    res.json({ success: true, data: assessmentsWithVersions });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single assessment with versions
router.get('/:id', async (req, res) => {
  try {
    const assessment = await prisma.assessment.findUnique({
      where: { id: req.params.id },
      include: {
        versions: { orderBy: { createdAt: 'desc' } }
      }
    });
    
    if (!assessment) {
      return res.status(404).json({ success: false, error: 'Assessment not found' });
    }
    
    res.json({ success: true, data: assessment });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create assessment
router.post('/', async (req, res) => {
  try {
    const assessment = await prisma.assessment.create({ data: req.body });
    res.status(201).json({ success: true, data: assessment });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// PUT update assessment
router.put('/:id', async (req, res) => {
  try {
    const { name, code, type, description, status } = req.body;
    const updateData = {};
    if (name) updateData.name = name;
    if (code) updateData.code = code.toUpperCase();
    if (type) updateData.type = type;
    if (description !== undefined) updateData.description = description;
    if (status) updateData.status = status;

    const assessment = await prisma.assessment.update({
      where: { id: req.params.id },
      data: updateData
    });
    res.json({ success: true, data: assessment });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Assessment not found' });
    }
    res.status(400).json({ success: false, error: error.message });
  }
});

// DELETE assessment (cascade handled by Prisma)
router.delete('/:id', async (req, res) => {
  try {
    await prisma.assessment.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Assessment deleted' });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Assessment not found' });
    }
    res.status(400).json({ success: false, error: error.message });
  }
});

// POST duplicate assessment
router.post('/:id/duplicate', async (req, res) => {
  try {
    const assessment = await prisma.assessment.findUnique({
      where: { id: req.params.id },
      include: {
        versions: {
          include: {
            questions: true,
            answerScales: true,
            pillarRules: true,
            bandDefinitions: true
          }
        }
      }
    });
    
    if (!assessment) {
      return res.status(404).json({ success: false, error: 'Assessment not found' });
    }

    const suffix = Date.now().toString().slice(-4);
    const newAssessment = await prisma.assessment.create({
      data: {
        name: `${assessment.name} Copy`,
        code: `${assessment.code}_COPY_${suffix}`,
        description: assessment.description,
        type: assessment.type,
        pillars: assessment.pillars,
        status: 'DRAFT',
        versions: {
          create: assessment.versions.map(v => ({
            versionNumber: v.versionNumber,
            instructions: v.instructions,
            timeLimitMinutes: v.timeLimitMinutes,
            allowCopyPaste: v.allowCopyPaste,
            allowPrint: v.allowPrint,
            allowRightClick: v.allowRightClick,
            allowTabSwitch: v.allowTabSwitch,
            tabSwitchWarningLimit: v.tabSwitchWarningLimit,
            questionsPerPage: v.questionsPerPage,
            allowSkip: v.allowSkip,
            allowReview: v.allowReview,
            randomizeQuestions: v.randomizeQuestions,
            randomizeOptions: v.randomizeOptions,
            status: 'DRAFT',
            questions: {
              create: v.questions.map(q => ({
                questionNumber: q.questionNumber,
                questionText: q.questionText,
                pillar: q.pillar,
                isReverseScored: q.isReverseScored,
                displayOrder: q.displayOrder,
                category: q.category
              }))
            },
            answerScales: {
              create: v.answerScales.map(s => ({
                label: s.label,
                value: s.value,
                displayOrder: s.displayOrder
              }))
            },
            pillarRules: {
              create: v.pillarRules.map(r => ({
                pillar: r.pillar,
                maxScore: r.maxScore,
                weightage: r.weightage
              }))
            },
            bandDefinitions: {
              create: v.bandDefinitions.map(b => ({
                pillar: b.pillar,
                bandName: b.bandName,
                minScore: b.minScore,
                maxScore: b.maxScore,
                interpretationText: b.interpretationText,
                recommendationText: b.recommendationText,
                recommendedActions: b.recommendedActions,
                color: b.color
              }))
            }
          }))
        }
      }
    });

    res.status(201).json({ success: true, data: newAssessment });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// PUT activate assessment
router.put('/:id/activate', async (req, res) => {
  try {
    const latestVersion = await prisma.assessmentVersion.findFirst({
      where: { assessmentId: req.params.id },
      orderBy: { createdAt: 'desc' }
    });

    if (!latestVersion) {
      return res.status(400).json({ success: false, error: 'No version available to activate' });
    }

    const questionCount = await prisma.question.count({ where: { assessmentVersionId: latestVersion.id } });
    if (questionCount === 0) {
      return res.status(400).json({ success: false, error: 'Cannot activate version without questions' });
    }

    // Archive current active versions
    await prisma.assessmentVersion.updateMany({
      where: { assessmentId: req.params.id, status: 'ACTIVE' },
      data: { status: 'ARCHIVED' }
    });

    // Activate latest version
    await prisma.assessmentVersion.update({
      where: { id: latestVersion.id },
      data: { status: 'ACTIVE' }
    });

    const assessment = await prisma.assessment.update({
      where: { id: req.params.id },
      data: { status: 'ACTIVE' }
    });

    res.json({ success: true, data: assessment });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// PUT deactivate assessment
router.put('/:id/deactivate', async (req, res) => {
  try {
    const assessment = await prisma.assessment.update({
      where: { id: req.params.id },
      data: { status: 'INACTIVE' }
    });
    res.json({ success: true, data: assessment });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Assessment not found' });
    }
    res.status(400).json({ success: false, error: error.message });
  }
});

// GET assessment version with full details
router.get('/versions/:versionId', async (req, res) => {
  try {
    const version = await prisma.assessmentVersion.findUnique({
      where: { id: req.params.versionId },
      include: {
        assessment: true,
        questions: { orderBy: { displayOrder: 'asc' } },
        answerScales: { orderBy: { displayOrder: 'asc' } },
        pillarRules: true,
        bandDefinitions: { orderBy: [{ pillar: 'asc' }, { minScore: 'asc' }] }
      }
    });
    
    if (!version) {
      return res.status(404).json({ success: false, error: 'Version not found' });
    }
    
    res.json({
      success: true,
      data: {
        ...version,
        assessmentId: version.assessment,
        answerScale: version.answerScales
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create assessment version
router.post('/:id/versions', async (req, res) => {
  try {
    const assessment = await prisma.assessment.findUnique({ where: { id: req.params.id } });
    if (!assessment) {
      return res.status(404).json({ success: false, error: 'Assessment not found' });
    }
    
    const version = await prisma.assessmentVersion.create({
      data: { ...req.body, assessmentId: req.params.id }
    });
    
    res.status(201).json({ success: true, data: version });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// PUT activate version
router.put('/versions/:versionId/activate', async (req, res) => {
  try {
    const version = await prisma.assessmentVersion.findUnique({ where: { id: req.params.versionId } });
    if (!version) {
      return res.status(404).json({ success: false, error: 'Version not found' });
    }
    
    const questionCount = await prisma.question.count({ where: { assessmentVersionId: version.id } });
    if (questionCount === 0) {
      return res.status(400).json({ success: false, error: 'Cannot activate version without questions' });
    }
    
    // Archive current active version
    await prisma.assessmentVersion.updateMany({
      where: { assessmentId: version.assessmentId, status: 'ACTIVE' },
      data: { status: 'ARCHIVED' }
    });
    
    // Activate this version
    await prisma.assessmentVersion.update({
      where: { id: version.id },
      data: { status: 'ACTIVE' }
    });

    // Update assessment status
    await prisma.assessment.update({
      where: { id: version.assessmentId },
      data: { status: 'ACTIVE' }
    });
    
    const updated = await prisma.assessmentVersion.findUnique({ where: { id: version.id } });
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST add questions to version
router.post('/versions/:versionId/questions', async (req, res) => {
  try {
    const version = await prisma.assessmentVersion.findUnique({ where: { id: req.params.versionId } });
    if (!version) {
      return res.status(404).json({ success: false, error: 'Version not found' });
    }
    
    if (version.status === 'ACTIVE') {
      return res.status(400).json({ success: false, error: 'Cannot modify an active version' });
    }
    
    const { questions, questionText, pillar, isReversedScored, displayOrder } = req.body;
    
    if (questions && Array.isArray(questions)) {
      const result = await prisma.question.createMany({
        data: questions.map(q => ({ ...q, assessmentVersionId: version.id }))
      });
      res.status(201).json({ success: true, count: result.count });
    } else if (questionText) {
      const existingCount = await prisma.question.count({ where: { assessmentVersionId: version.id } });
      const question = await prisma.question.create({
        data: {
          assessmentVersionId: version.id,
          questionNumber: existingCount + 1,
          questionText,
          pillar: pillar || 'ALIGNMENT',
          isReverseScored: isReversedScored || false,
          displayOrder: displayOrder || existingCount + 1
        }
      });
      res.status(201).json({ success: true, data: question });
    } else {
      res.status(400).json({ success: false, error: 'Questions data required' });
    }
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// PUT update a question
router.put('/versions/:versionId/questions/:questionId', async (req, res) => {
  try {
    const version = await prisma.assessmentVersion.findUnique({ where: { id: req.params.versionId } });
    if (version && version.status === 'ACTIVE') {
      return res.status(400).json({ success: false, error: 'Cannot modify an active version' });
    }
    
    const { questionText, pillar, isReversedScored, isReverseScored, displayOrder } = req.body;
    const updateData = {};
    if (questionText) updateData.questionText = questionText;
    if (pillar) updateData.pillar = pillar;
    if (typeof isReversedScored === 'boolean') updateData.isReverseScored = isReversedScored;
    if (typeof isReverseScored === 'boolean') updateData.isReverseScored = isReverseScored;
    if (displayOrder) updateData.displayOrder = displayOrder;
    
    const question = await prisma.question.update({
      where: { id: req.params.questionId },
      data: updateData
    });
    res.json({ success: true, data: question });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Question not found' });
    }
    res.status(400).json({ success: false, error: error.message });
  }
});

// PUT update version
router.put('/versions/:versionId', async (req, res) => {
  try {
    const { durationMinutes, timeLimitMinutes, status } = req.body;
    const updateData = {};
    if (durationMinutes || timeLimitMinutes) updateData.timeLimitMinutes = timeLimitMinutes || durationMinutes;
    if (status) updateData.status = status;
    
    const version = await prisma.assessmentVersion.update({
      where: { id: req.params.versionId },
      data: updateData
    });
    res.json({ success: true, data: version });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Version not found' });
    }
    res.status(400).json({ success: false, error: error.message });
  }
});

// POST add answer scale to version
router.post('/versions/:versionId/answer-scale', async (req, res) => {
  try {
    const version = await prisma.assessmentVersion.findUnique({ where: { id: req.params.versionId } });
    if (!version) {
      return res.status(404).json({ success: false, error: 'Version not found' });
    }
    
    if (version.status === 'ACTIVE') {
      return res.status(400).json({ success: false, error: 'Cannot modify an active version' });
    }
    
    const { answerScale } = req.body;
    const result = await prisma.answerScale.createMany({
      data: answerScale.map(s => ({ ...s, assessmentVersionId: version.id }))
    });
    res.status(201).json({ success: true, count: result.count });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// POST add band definitions to version
router.post('/versions/:versionId/bands', async (req, res) => {
  try {
    const version = await prisma.assessmentVersion.findUnique({ where: { id: req.params.versionId } });
    if (!version) {
      return res.status(404).json({ success: false, error: 'Version not found' });
    }
    
    if (version.status === 'ACTIVE') {
      return res.status(400).json({ success: false, error: 'Cannot modify an active version' });
    }
    
    const { bands } = req.body;
    const result = await prisma.bandDefinition.createMany({
      data: bands.map(b => ({ ...b, assessmentVersionId: version.id }))
    });
    res.status(201).json({ success: true, count: result.count });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// GET assessment for candidate (via access code)
router.get('/take/:accessCode', async (req, res) => {
  try {
    const assignment = await prisma.assessmentAssignment.findFirst({
      where: { accessCode: req.params.accessCode.toUpperCase() },
      include: {
        assessmentVersion: { include: { assessment: true } },
        workshopCandidate: { include: { candidate: true } },
        responses: true
      }
    });
    
    if (!assignment) {
      return res.status(404).json({ success: false, error: 'Invalid access code' });
    }
    
    if (new Date() > assignment.accessEnd) {
      return res.status(400).json({ success: false, error: 'Assessment access has expired' });
    }
    
    if (assignment.status === 'SUBMITTED') {
      return res.status(400).json({ success: false, error: 'Assessment already submitted' });
    }
    
    const questions = await prisma.question.findMany({
      where: { assessmentVersionId: assignment.assessmentVersionId },
      orderBy: { displayOrder: 'asc' }
    });
    
    const answerScale = await prisma.answerScale.findMany({
      where: { assessmentVersionId: assignment.assessmentVersionId },
      orderBy: { displayOrder: 'asc' }
    });
    
    res.json({
      success: true,
      data: {
        assignment: {
          _id: assignment.id,
          id: assignment.id,
          status: assignment.status,
          timeLimit: assignment.assessmentVersion.timeLimitMinutes,
          instructions: assignment.assessmentVersion.instructions,
          startedAt: assignment.startedAt
        },
        candidate: { name: assignment.workshopCandidate.candidate.name },
        assessment: {
          name: assignment.assessmentVersion.assessment.name,
          pillars: assignment.assessmentVersion.assessment.pillars
        },
        questions,
        answerScale,
        responses: assignment.responses
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST start assessment
router.post('/take/:accessCode/start', async (req, res) => {
  try {
    const assignment = await prisma.assessmentAssignment.findFirst({
      where: { accessCode: req.params.accessCode.toUpperCase() }
    });
    
    if (!assignment) {
      return res.status(404).json({ success: false, error: 'Invalid access code' });
    }
    
    if (assignment.status !== 'ASSIGNED') {
      return res.status(400).json({ success: false, error: 'Assessment already started or completed' });
    }
    
    const updated = await prisma.assessmentAssignment.update({
      where: { id: assignment.id },
      data: {
        status: 'IN_PROGRESS',
        startedAt: new Date(),
        browserInfo: req.body.metadata?.browser,
        ipAddress: req.body.metadata?.ip,
        userAgent: req.body.metadata?.userAgent
      }
    });
    
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST save response
router.post('/take/:accessCode/respond', async (req, res) => {
  try {
    const { questionId, selectedValue } = req.body;
    
    const assignment = await prisma.assessmentAssignment.findFirst({
      where: { accessCode: req.params.accessCode.toUpperCase() }
    });
    
    if (!assignment || assignment.status === 'SUBMITTED') {
      return res.status(400).json({ success: false, error: 'Cannot save response' });
    }
    
    // Upsert response
    await prisma.assessmentResponse.upsert({
      where: {
        assignmentId_questionId: { assignmentId: assignment.id, questionId }
      },
      update: { answerValue: selectedValue, answeredAt: new Date() },
      create: {
        assignmentId: assignment.id,
        questionId,
        answerValue: selectedValue,
        answeredAt: new Date()
      }
    });
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST submit assessment
router.post('/take/:accessCode/submit', async (req, res) => {
  try {
    const assignment = await prisma.assessmentAssignment.findFirst({
      where: { accessCode: req.params.accessCode.toUpperCase() },
      include: { assessmentVersion: true }
    });
    
    if (!assignment || assignment.status === 'SUBMITTED') {
      return res.status(400).json({ success: false, error: 'Cannot submit' });
    }
    
    // Get responses with questions
    const responses = await prisma.assessmentResponse.findMany({
      where: { assignmentId: assignment.id },
      include: { question: true }
    });
    
    // Calculate pillar scores
    const pillarScores = {};
    responses.forEach(r => {
      const pillar = r.question.pillar;
      if (!pillarScores[pillar]) {
        pillarScores[pillar] = { total: 0, count: 0 };
      }
      pillarScores[pillar].total += r.answerValue;
      pillarScores[pillar].count += 1;
    });
    
    // Create results
    const results = [];
    for (const [pillar, scores] of Object.entries(pillarScores)) {
      const band = await prisma.bandDefinition.findFirst({
        where: {
          assessmentVersionId: assignment.assessmentVersionId,
          pillar,
          minScore: { lte: scores.total },
          maxScore: { gte: scores.total }
        }
      });
      
      const pillarRule = await prisma.pillarScoreRule.findFirst({
        where: { assessmentVersionId: assignment.assessmentVersionId, pillar }
      });
      
      results.push({
        assignmentId: assignment.id,
        pillar,
        rawScore: scores.total,
        maxPossibleScore: pillarRule?.maxScore || 18,
        percentageScore: pillarRule?.maxScore ? Math.round((scores.total / pillarRule.maxScore) * 100) : 0,
        bandName: band?.bandName || 'PARTICIPATIVE',
        interpretationText: band?.interpretationText,
        recommendedActions: band?.recommendedActions || []
      });
    }
    
    await prisma.assessmentResult.createMany({ data: results });
    
    // Update assignment
    const updated = await prisma.assessmentAssignment.update({
      where: { id: assignment.id },
      data: {
        status: 'SUBMITTED',
        submittedAt: new Date(),
        timeSpentSeconds: Math.floor((new Date() - assignment.startedAt) / 1000)
      }
    });
    
    res.json({ success: true, data: { assignment: updated, results } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
