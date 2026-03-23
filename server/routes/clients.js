const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

// GET all clients
router.get('/', async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const where = {};
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { primaryContactEmail: { contains: search, mode: 'insensitive' } }
      ];
    }
    
    const [clients, total] = await Promise.all([
      prisma.client.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
        include: {
          _count: {
            select: {
              candidates: { where: { status: 'active' } },
              workshops: true
            }
          }
        }
      }),
      prisma.client.count({ where })
    ]);
    
    const clientsWithStats = clients.map(client => ({
      ...client,
      candidateCount: client._count.candidates,
      workshopCount: client._count.workshops,
      _count: undefined
    }));
    
    res.json({
      success: true,
      data: clientsWithStats,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching clients:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single client by ID
router.get('/:id', async (req, res) => {
  try {
    const client = await prisma.client.findUnique({
      where: { id: req.params.id },
      include: {
        _count: {
          select: {
            candidates: { where: { status: 'active' } },
            workshops: true
          }
        }
      }
    });
    
    if (!client) {
      return res.status(404).json({ success: false, error: 'Client not found' });
    }
    
    const activeWorkshops = await prisma.workshop.count({
      where: { clientId: client.id, status: 'ACTIVE' }
    });
    
    res.json({
      success: true,
      data: {
        ...client,
        candidateCount: client._count.candidates,
        workshopCount: client._count.workshops,
        activeWorkshops,
        _count: undefined
      }
    });
  } catch (error) {
    console.error('Error fetching client:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create new client
router.post('/', async (req, res) => {
  try {
    const client = await prisma.client.create({
      data: {
        name: req.body.name,
        industry: req.body.industry,
        companySize: req.body.companySize,
        primaryContactName: req.body.primaryContactName,
        primaryContactEmail: req.body.primaryContactEmail,
        primaryContactPhone: req.body.primaryContactPhone,
        timezone: req.body.timezone || 'Asia/Kolkata',
        country: req.body.country || 'India',
        status: req.body.status || 'active',
        defaultReportDelayDays: req.body.defaultReportDelayDays || 0
      }
    });
    res.status(201).json({ success: true, data: client });
  } catch (error) {
    console.error('Error creating client:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// PUT update client
router.put('/:id', async (req, res) => {
  try {
    const client = await prisma.client.update({
      where: { id: req.params.id },
      data: {
        name: req.body.name,
        industry: req.body.industry,
        companySize: req.body.companySize,
        primaryContactName: req.body.primaryContactName,
        primaryContactEmail: req.body.primaryContactEmail,
        primaryContactPhone: req.body.primaryContactPhone,
        timezone: req.body.timezone,
        country: req.body.country,
        status: req.body.status,
        defaultReportDelayDays: req.body.defaultReportDelayDays
      }
    });
    res.json({ success: true, data: client });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Client not found' });
    }
    console.error('Error updating client:', error);
    res.status(400).json({ success: false, error: error.message });
  }
});

// DELETE client (cascade delete handled by Prisma schema)
router.delete('/:id', async (req, res) => {
  try {
    const clientId = req.params.id;
    
    // Check if client exists
    const client = await prisma.client.findUnique({
      where: { id: clientId }
    });
    
    if (!client) {
      return res.status(404).json({ success: false, error: 'Client not found' });
    }

    // Delete client (cascades to candidates and workshops due to onDelete: Cascade)
    await prisma.client.delete({
      where: { id: clientId }
    });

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
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const where = { clientId: req.params.id };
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
        orderBy: { name: 'asc' },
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
    console.error('Error fetching candidates:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET client workshops
router.get('/:id/workshops', async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const where = { clientId: req.params.id };
    if (status) where.status = status;
    
    const [workshops, total] = await Promise.all([
      prisma.workshop.findMany({
        where,
        include: {
          workshopAssessments: {
            include: {
              assessmentVersion: true
            }
          },
          _count: {
            select: {
              workshopCandidates: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit)
      }),
      prisma.workshop.count({ where })
    ]);
    
    // Get completed counts
    const workshopsWithStats = await Promise.all(workshops.map(async (workshop) => {
      const completedCount = await prisma.workshopCandidate.count({
        where: { workshopId: workshop.id, status: 'COMPLETED' }
      });
      
      return {
        ...workshop,
        participantCount: workshop._count.workshopCandidates,
        completedCount,
        assessmentVersions: workshop.workshopAssessments.map(wa => wa.assessmentVersion),
        workshopAssessments: undefined,
        _count: undefined
      };
    }));
    
    res.json({
      success: true,
      data: workshopsWithStats,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching workshops:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
