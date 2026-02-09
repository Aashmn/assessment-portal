const express = require('express');
const router = express.Router();
const { Client, Candidate, Workshop, WorkshopCandidate } = require('../models');

// GET all clients
router.get('/', async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    
    const query = {};
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { primaryContactEmail: { $regex: search, $options: 'i' } }
      ];
    }
    
    const clients = await Client.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    
    // Get stats for each client
    const clientsWithStats = await Promise.all(clients.map(async (client) => {
      const candidateCount = await Candidate.countDocuments({ clientId: client._id, status: 'active' });
      const workshopCount = await Workshop.countDocuments({ clientId: client._id });
      return {
        ...client.toObject(),
        candidateCount,
        workshopCount
      };
    }));
    
    const total = await Client.countDocuments(query);
    
    res.json({
      success: true,
      data: clientsWithStats,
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

// GET single client by ID
router.get('/:id', async (req, res) => {
  try {
    const client = await Client.findById(req.params.id);
    if (!client) {
      return res.status(404).json({ success: false, error: 'Client not found' });
    }
    
    // Get stats
    const candidateCount = await Candidate.countDocuments({ clientId: client._id, status: 'active' });
    const workshopCount = await Workshop.countDocuments({ clientId: client._id });
    const activeWorkshops = await Workshop.countDocuments({ clientId: client._id, status: 'ACTIVE' });
    
    res.json({
      success: true,
      data: {
        ...client.toObject(),
        candidateCount,
        workshopCount,
        activeWorkshops
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create new client
router.post('/', async (req, res) => {
  try {
    const client = new Client(req.body);
    await client.save();
    res.status(201).json({ success: true, data: client });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// PUT update client
router.put('/:id', async (req, res) => {
  try {
    const client = await Client.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!client) {
      return res.status(404).json({ success: false, error: 'Client not found' });
    }
    res.json({ success: true, data: client });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// DELETE client (permanent delete)
router.delete('/:id', async (req, res) => {
  try {
    const clientId = req.params.id;
    
    // Find the client first
    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(404).json({ success: false, error: 'Client not found' });
    }

    // Delete all related data
    // 1. Get all workshops for this client
    const Workshop = require('../models/Workshop');
    const WorkshopCandidate = require('../models/WorkshopCandidate');
    const AssessmentAssignment = require('../models/AssessmentAssignment');
    const Candidate = require('../models/Candidate');

    const workshops = await Workshop.find({ clientId });
    
    // 2. Delete workshop candidates and their assignments
    for (const workshop of workshops) {
      const workshopCandidates = await WorkshopCandidate.find({ workshopId: workshop._id });
      for (const wc of workshopCandidates) {
        await AssessmentAssignment.deleteMany({ workshopCandidateId: wc._id });
      }
      await WorkshopCandidate.deleteMany({ workshopId: workshop._id });
    }

    // 3. Delete all workshops
    await Workshop.deleteMany({ clientId });

    // 4. Delete all candidates belonging to this client
    await Candidate.deleteMany({ clientId });

    // 5. Finally delete the client
    await Client.findByIdAndDelete(clientId);

    res.json({ success: true, message: 'Client and all related data deleted successfully' });
  } catch (error) {
    console.error('Error deleting client:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET client candidates
router.get('/:id/candidates', async (req, res) => {
  try {
    const { status, search, page = 1, limit = 50 } = req.query;
    
    const query = { clientId: req.params.id };
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } }
      ];
    }
    
    const candidates = await Candidate.find(query)
      .sort({ name: 1 })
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

// GET client workshops
router.get('/:id/workshops', async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    
    const query = { clientId: req.params.id };
    if (status) query.status = status;
    
    const workshops = await Workshop.find(query)
      .populate('assessmentVersions')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    
    // Get participant counts
    const workshopsWithStats = await Promise.all(workshops.map(async (workshop) => {
      const participantCount = await WorkshopCandidate.countDocuments({ workshopId: workshop._id });
      const completedCount = await WorkshopCandidate.countDocuments({ 
        workshopId: workshop._id, 
        status: 'COMPLETED' 
      });
      return {
        ...workshop.toObject(),
        participantCount,
        completedCount
      };
    }));
    
    const total = await Workshop.countDocuments(query);
    
    res.json({
      success: true,
      data: workshopsWithStats,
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

module.exports = router;
