const express = require('express');
const router = express.Router();
const { 
  Assessment, 
  AssessmentVersion, 
  Question, 
  AnswerScale,
  PillarScoreRule,
  BandDefinition,
  AssessmentAssignment,
  AssessmentResponse,
  AssessmentResult,
  Report
} = require('../models');

// GET all assessments
router.get('/', async (req, res) => {
  try {
    const assessments = await Assessment.find()
      .sort({ createdAt: -1 });
    
    // Get active version for each assessment
    const assessmentsWithVersions = await Promise.all(assessments.map(async (assessment) => {
      const activeVersion = await AssessmentVersion.findOne({
        assessmentId: assessment._id,
        status: 'ACTIVE'
      });
      const latestVersion = await AssessmentVersion.findOne({
        assessmentId: assessment._id
      }).sort({ createdAt: -1 });
      const versionCount = await AssessmentVersion.countDocuments({ assessmentId: assessment._id });
      const computedStatus = assessment.status || (activeVersion ? 'ACTIVE' : 'DRAFT');
      return {
        ...assessment.toObject(),
        activeVersion,
        latestVersion,
        status: computedStatus,
        versionCount
      };
    }));
    
    res.json({ success: true, data: assessmentsWithVersions });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single assessment with versions
router.get('/:id', async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id);
    if (!assessment) {
      return res.status(404).json({ success: false, error: 'Assessment not found' });
    }
    
    const versions = await AssessmentVersion.find({ assessmentId: assessment._id })
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: {
        ...assessment.toObject(),
        versions
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create assessment
router.post('/', async (req, res) => {
  try {
    const assessment = new Assessment(req.body);
    await assessment.save();
    res.status(201).json({ success: true, data: assessment });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// PUT update assessment (name/type/description/status)
router.put('/:id', async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id);
    if (!assessment) {
      return res.status(404).json({ success: false, error: 'Assessment not found' });
    }

    const { name, code, type, description, status } = req.body;
    if (name) assessment.name = name;
    if (code) assessment.code = code.toUpperCase();
    if (type) assessment.type = type;
    if (description !== undefined) assessment.description = description;
    if (status) assessment.status = status;

    await assessment.save();
    res.json({ success: true, data: assessment });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// DELETE assessment and related data
router.delete('/:id', async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id);
    if (!assessment) {
      return res.status(404).json({ success: false, error: 'Assessment not found' });
    }

    const versions = await AssessmentVersion.find({ assessmentId: assessment._id });
    const versionIds = versions.map(v => v._id);

    // Delete related question/rules data
    await Question.deleteMany({ assessmentVersionId: { $in: versionIds } });
    await AnswerScale.deleteMany({ assessmentVersionId: { $in: versionIds } });
    await PillarScoreRule.deleteMany({ assessmentVersionId: { $in: versionIds } });
    await BandDefinition.deleteMany({ assessmentVersionId: { $in: versionIds } });

    // Delete assignments/responses/results/reports
    const assignments = await AssessmentAssignment.find({ assessmentVersionId: { $in: versionIds } });
    const assignmentIds = assignments.map(a => a._id);
    await AssessmentResponse.deleteMany({ assignmentId: { $in: assignmentIds } });
    await AssessmentResult.deleteMany({ assignmentId: { $in: assignmentIds } });
    await Report.deleteMany({ assignmentId: { $in: assignmentIds } });
    await AssessmentAssignment.deleteMany({ _id: { $in: assignmentIds } });

    await AssessmentVersion.deleteMany({ _id: { $in: versionIds } });
    await Assessment.deleteOne({ _id: assessment._id });

    res.json({ success: true, message: 'Assessment deleted' });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// POST duplicate assessment with versions/questions/rules
router.post('/:id/duplicate', async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id);
    if (!assessment) {
      return res.status(404).json({ success: false, error: 'Assessment not found' });
    }

    const versions = await AssessmentVersion.find({ assessmentId: assessment._id });
    const versionIds = versions.map(v => v._id);

    const questions = await Question.find({ assessmentVersionId: { $in: versionIds } });
    const answerScales = await AnswerScale.find({ assessmentVersionId: { $in: versionIds } });
    const pillarRules = await PillarScoreRule.find({ assessmentVersionId: { $in: versionIds } });
    const bandDefinitions = await BandDefinition.find({ assessmentVersionId: { $in: versionIds } });

    const suffix = Date.now().toString().slice(-4);
    const newAssessment = new Assessment({
      name: `${assessment.name} Copy`,
      code: `${assessment.code}_COPY_${suffix}`,
      description: assessment.description,
      type: assessment.type,
      pillars: assessment.pillars,
      status: 'DRAFT'
    });
    await newAssessment.save();

    const versionMap = new Map();
    for (const version of versions) {
      const newVersion = new AssessmentVersion({
        assessmentId: newAssessment._id,
        versionNumber: version.versionNumber,
        instructions: version.instructions,
        timeLimitMinutes: version.timeLimitMinutes,
        allowCopyPaste: version.allowCopyPaste,
        allowPrint: version.allowPrint,
        allowRightClick: version.allowRightClick,
        allowTabSwitch: version.allowTabSwitch,
        tabSwitchWarningLimit: version.tabSwitchWarningLimit,
        questionsPerPage: version.questionsPerPage,
        allowSkip: version.allowSkip,
        allowReview: version.allowReview,
        randomizeQuestions: version.randomizeQuestions,
        randomizeOptions: version.randomizeOptions,
        status: 'DRAFT'
      });
      await newVersion.save();
      versionMap.set(version._id.toString(), newVersion._id);
    }

    const remapVersionId = (id) => versionMap.get(id.toString());

    if (questions.length > 0) {
      await Question.insertMany(questions.map(q => ({
        assessmentVersionId: remapVersionId(q.assessmentVersionId),
        questionNumber: q.questionNumber,
        questionText: q.questionText,
        pillar: q.pillar,
        isReverseScored: q.isReverseScored,
        displayOrder: q.displayOrder,
        category: q.category
      })));
    }

    if (answerScales.length > 0) {
      await AnswerScale.insertMany(answerScales.map(s => ({
        assessmentVersionId: remapVersionId(s.assessmentVersionId),
        label: s.label,
        value: s.value,
        displayOrder: s.displayOrder
      })));
    }

    if (pillarRules.length > 0) {
      await PillarScoreRule.insertMany(pillarRules.map(r => ({
        assessmentVersionId: remapVersionId(r.assessmentVersionId),
        pillar: r.pillar,
        scoreRule: r.scoreRule
      })));
    }

    if (bandDefinitions.length > 0) {
      await BandDefinition.insertMany(bandDefinitions.map(b => ({
        assessmentVersionId: remapVersionId(b.assessmentVersionId),
        pillar: b.pillar,
        bandName: b.bandName,
        minScore: b.minScore,
        maxScore: b.maxScore,
        interpretation: b.interpretation
      })));
    }

    res.status(201).json({ success: true, data: newAssessment });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// PUT activate assessment (activates latest version and sets status ACTIVE)
router.put('/:id/activate', async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id);
    if (!assessment) {
      return res.status(404).json({ success: false, error: 'Assessment not found' });
    }

    const latestVersion = await AssessmentVersion.findOne({
      assessmentId: assessment._id
    }).sort({ createdAt: -1 });

    if (!latestVersion) {
      return res.status(400).json({ success: false, error: 'No version available to activate' });
    }

    const questionCount = await Question.countDocuments({ assessmentVersionId: latestVersion._id });
    if (questionCount === 0) {
      return res.status(400).json({ success: false, error: 'Cannot activate version without questions' });
    }

    await AssessmentVersion.updateMany(
      { assessmentId: assessment._id, status: 'ACTIVE' },
      { status: 'ARCHIVED' }
    );

    latestVersion.status = 'ACTIVE';
    await latestVersion.save();

    assessment.status = 'ACTIVE';
    await assessment.save();

    res.json({ success: true, data: assessment });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// PUT deactivate assessment (sets status INACTIVE)
router.put('/:id/deactivate', async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id);
    if (!assessment) {
      return res.status(404).json({ success: false, error: 'Assessment not found' });
    }

    assessment.status = 'INACTIVE';
    await assessment.save();

    res.json({ success: true, data: assessment });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// GET assessment version with full details
router.get('/versions/:versionId', async (req, res) => {
  try {
    const version = await AssessmentVersion.findById(req.params.versionId)
      .populate('assessmentId');
    
    if (!version) {
      return res.status(404).json({ success: false, error: 'Version not found' });
    }
    
    const questions = await Question.find({ assessmentVersionId: version._id })
      .sort({ displayOrder: 1 });
    
    const answerScale = await AnswerScale.find({ assessmentVersionId: version._id })
      .sort({ displayOrder: 1 });
    
    const pillarRules = await PillarScoreRule.find({ assessmentVersionId: version._id });
    
    const bandDefinitions = await BandDefinition.find({ assessmentVersionId: version._id })
      .sort({ pillar: 1, minScore: 1 });
    
    res.json({
      success: true,
      data: {
        ...version.toObject(),
        questions,
        answerScale,
        pillarRules,
        bandDefinitions
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create assessment version
router.post('/:id/versions', async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id);
    if (!assessment) {
      return res.status(404).json({ success: false, error: 'Assessment not found' });
    }
    
    const version = new AssessmentVersion({
      ...req.body,
      assessmentId: assessment._id
    });
    await version.save();
    
    res.status(201).json({ success: true, data: version });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// PUT activate version
router.put('/versions/:versionId/activate', async (req, res) => {
  try {
    const version = await AssessmentVersion.findById(req.params.versionId);
    if (!version) {
      return res.status(404).json({ success: false, error: 'Version not found' });
    }
    
    // Check if there are questions
    const questionCount = await Question.countDocuments({ assessmentVersionId: version._id });
    if (questionCount === 0) {
      return res.status(400).json({ success: false, error: 'Cannot activate version without questions' });
    }
    
    // Archive current active version
    await AssessmentVersion.updateMany(
      { assessmentId: version.assessmentId, status: 'ACTIVE' },
      { status: 'ARCHIVED' }
    );
    
    // Activate this version
    version.status = 'ACTIVE';
    await version.save();

    // Update assessment status
    await Assessment.findByIdAndUpdate(version.assessmentId, { status: 'ACTIVE' });
    
    res.json({ success: true, data: version });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST add questions to version (supports both single and batch)
router.post('/versions/:versionId/questions', async (req, res) => {
  try {
    const version = await AssessmentVersion.findById(req.params.versionId);
    if (!version) {
      return res.status(404).json({ success: false, error: 'Version not found' });
    }
    
    if (version.status === 'ACTIVE') {
      return res.status(400).json({ success: false, error: 'Cannot modify an active version' });
    }
    
    // Support both single question and batch
    const { questions, questionText, pillar, isReversedScored, displayOrder } = req.body;
    
    if (questions && Array.isArray(questions)) {
      // Batch insert
      const questionsWithVersion = questions.map(q => ({
        ...q,
        assessmentVersionId: version._id
      }));
      const result = await Question.insertMany(questionsWithVersion);
      res.status(201).json({ success: true, data: result });
    } else if (questionText) {
      // Single question insert - auto-generate questionNumber
      const existingCount = await Question.countDocuments({ assessmentVersionId: version._id });
      const question = new Question({
        assessmentVersionId: version._id,
        questionNumber: existingCount + 1,
        questionText,
        pillar: pillar || 'ALIGNMENT',
        isReverseScored: isReversedScored || false,
        displayOrder: displayOrder || existingCount + 1
      });
      await question.save();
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
    const question = await Question.findById(req.params.questionId);
    if (!question) {
      return res.status(404).json({ success: false, error: 'Question not found' });
    }
    
    const version = await AssessmentVersion.findById(req.params.versionId);
    if (version && version.status === 'ACTIVE') {
      return res.status(400).json({ success: false, error: 'Cannot modify an active version' });
    }
    
    const { questionText, pillar, isReversedScored, isReverseScored, displayOrder } = req.body;
    if (questionText) question.questionText = questionText;
    if (pillar) question.pillar = pillar;
    if (typeof isReversedScored === 'boolean') question.isReverseScored = isReversedScored;
    if (typeof isReverseScored === 'boolean') question.isReverseScored = isReverseScored;
    if (displayOrder) question.displayOrder = displayOrder;
    
    await question.save();
    res.json({ success: true, data: question });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// PUT update version
router.put('/versions/:versionId', async (req, res) => {
  try {
    const version = await AssessmentVersion.findById(req.params.versionId);
    if (!version) {
      return res.status(404).json({ success: false, error: 'Version not found' });
    }
    
    const { durationMinutes, timeLimitMinutes, status } = req.body;
    if (durationMinutes || timeLimitMinutes) version.timeLimitMinutes = timeLimitMinutes || durationMinutes;
    if (status) version.status = status;
    
    await version.save();
    res.json({ success: true, data: version });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// POST add answer scale to version
router.post('/versions/:versionId/answer-scale', async (req, res) => {
  try {
    const version = await AssessmentVersion.findById(req.params.versionId);
    if (!version) {
      return res.status(404).json({ success: false, error: 'Version not found' });
    }
    
    if (version.status === 'ACTIVE') {
      return res.status(400).json({ success: false, error: 'Cannot modify an active version' });
    }
    
    const { answerScale } = req.body;
    const scaleWithVersion = answerScale.map(s => ({
      ...s,
      assessmentVersionId: version._id
    }));
    
    const result = await AnswerScale.insertMany(scaleWithVersion);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// POST add band definitions to version
router.post('/versions/:versionId/bands', async (req, res) => {
  try {
    const version = await AssessmentVersion.findById(req.params.versionId);
    if (!version) {
      return res.status(404).json({ success: false, error: 'Version not found' });
    }
    
    if (version.status === 'ACTIVE') {
      return res.status(400).json({ success: false, error: 'Cannot modify an active version' });
    }
    
    const { bands } = req.body;
    const bandsWithVersion = bands.map(b => ({
      ...b,
      assessmentVersionId: version._id
    }));
    
    const result = await BandDefinition.insertMany(bandsWithVersion);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// GET assessment for candidate (via access code)
router.get('/take/:accessCode', async (req, res) => {
  try {
    const assignment = await AssessmentAssignment.findOne({ 
      accessCode: req.params.accessCode.toUpperCase() 
    })
      .populate({
        path: 'assessmentVersionId',
        populate: { path: 'assessmentId' }
      })
      .populate({
        path: 'workshopCandidateId',
        populate: { path: 'candidateId' }
      });
    
    if (!assignment) {
      return res.status(404).json({ success: false, error: 'Invalid access code' });
    }
    
    // Check if expired
    if (new Date() > assignment.accessEnd) {
      return res.status(400).json({ success: false, error: 'Assessment access has expired' });
    }
    
    // Check if already submitted
    if (assignment.status === 'SUBMITTED') {
      return res.status(400).json({ success: false, error: 'Assessment already submitted' });
    }
    
    // Get questions
    const questions = await Question.find({ 
      assessmentVersionId: assignment.assessmentVersionId._id 
    }).sort({ displayOrder: 1 });
    
    // Get answer scale
    const answerScale = await AnswerScale.find({ 
      assessmentVersionId: assignment.assessmentVersionId._id 
    }).sort({ displayOrder: 1 });
    
    // Get existing responses if any
    const responses = await AssessmentResponse.find({ assignmentId: assignment._id });
    
    res.json({
      success: true,
      data: {
        assignment: {
          _id: assignment._id,
          status: assignment.status,
          timeLimit: assignment.assessmentVersionId.timeLimitMinutes,
          instructions: assignment.assessmentVersionId.instructions,
          startedAt: assignment.startedAt
        },
        candidate: {
          name: assignment.workshopCandidateId.candidateId.name
        },
        assessment: {
          name: assignment.assessmentVersionId.assessmentId.name,
          pillars: assignment.assessmentVersionId.assessmentId.pillars
        },
        questions,
        answerScale,
        responses
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST start assessment
router.post('/take/:accessCode/start', async (req, res) => {
  try {
    const assignment = await AssessmentAssignment.findOne({ 
      accessCode: req.params.accessCode.toUpperCase() 
    });
    
    if (!assignment) {
      return res.status(404).json({ success: false, error: 'Invalid access code' });
    }
    
    if (assignment.status !== 'ASSIGNED') {
      return res.status(400).json({ success: false, error: 'Assessment already started or completed' });
    }
    
    assignment.status = 'STARTED';
    assignment.startedAt = new Date();
    assignment.metadata = req.body.metadata || {};
    await assignment.save();
    
    res.json({ success: true, data: assignment });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST save response
router.post('/take/:accessCode/respond', async (req, res) => {
  try {
    const { questionId, selectedValue } = req.body;
    
    const assignment = await AssessmentAssignment.findOne({ 
      accessCode: req.params.accessCode.toUpperCase() 
    });
    
    if (!assignment || assignment.status === 'SUBMITTED') {
      return res.status(400).json({ success: false, error: 'Cannot save response' });
    }
    
    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({ success: false, error: 'Question not found' });
    }
    
    // Get answer scale for adjusted score
    const scale = await AnswerScale.findOne({
      assessmentVersionId: assignment.assessmentVersionId,
      value: selectedValue
    });
    
    const adjustedScore = question.isReverseScored ? scale.reversedValue : selectedValue;
    
    // Upsert response
    await AssessmentResponse.findOneAndUpdate(
      { assignmentId: assignment._id, questionId },
      { selectedValue, adjustedScore, answeredAt: new Date() },
      { upsert: true, new: true }
    );
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST submit assessment
router.post('/take/:accessCode/submit', async (req, res) => {
  try {
    const assignment = await AssessmentAssignment.findOne({ 
      accessCode: req.params.accessCode.toUpperCase() 
    }).populate('assessmentVersionId');
    
    if (!assignment || assignment.status === 'SUBMITTED') {
      return res.status(400).json({ success: false, error: 'Cannot submit' });
    }
    
    // Calculate results
    const responses = await AssessmentResponse.find({ assignmentId: assignment._id })
      .populate('questionId');
    
    const pillarScores = {};
    responses.forEach(r => {
      const pillar = r.questionId.pillar;
      if (!pillarScores[pillar]) {
        pillarScores[pillar] = { total: 0, count: 0 };
      }
      pillarScores[pillar].total += r.adjustedScore;
      pillarScores[pillar].count += 1;
    });
    
    // Get band definitions and create results
    const results = [];
    for (const [pillar, scores] of Object.entries(pillarScores)) {
      const band = await BandDefinition.findOne({
        assessmentVersionId: assignment.assessmentVersionId._id,
        pillar,
        minScore: { $lte: scores.total },
        maxScore: { $gte: scores.total }
      });
      
      const pillarRule = await PillarScoreRule.findOne({
        assessmentVersionId: assignment.assessmentVersionId._id,
        pillar
      });
      
      results.push({
        assignmentId: assignment._id,
        pillar,
        rawScore: scores.total,
        maxPossibleScore: pillarRule?.maxScore || 18,
        bandName: band?.bandName || 'PARTICIPATIVE',
        interpretationText: band?.interpretationText,
        recommendedActions: band?.recommendedActions || []
      });
    }
    
    await AssessmentResult.insertMany(results);
    
    // Update assignment
    assignment.status = 'SUBMITTED';
    assignment.submittedAt = new Date();
    assignment.timeSpentSeconds = Math.floor((new Date() - assignment.startedAt) / 1000);
    await assignment.save();
    
    res.json({ success: true, data: { assignment, results } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
