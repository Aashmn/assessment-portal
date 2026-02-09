/**
 * Seed script to add TechCorp and FinanceFirst clients
 * Run with: node server/seeds/seedAdditionalClients.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/database');
const { Client, Candidate, Workshop, ActivityLog } = require('../models');

// TechCorp Solutions
const techCorpClient = {
  name: 'TechCorp Solutions',
  industry: 'Technology',
  companySize: '201-500',
  primaryContactName: 'Rajesh Kumar',
  primaryContactEmail: 'rajesh.kumar@techcorp.com',
  primaryContactPhone: '+91 98765 43210',
  timezone: 'Asia/Kolkata',
  country: 'India',
  status: 'active',
  defaultReportDelayDays: 0
};

const techCorpCandidates = [
  { name: 'Arjun Mehta', email: 'arjun.mehta@techcorp.com', employeeId: 'TC-2024-001', department: 'Engineering', designation: 'Senior Software Engineer', phone: '+91 98765 11111', managerName: 'Vikram Singh', location: 'Bangalore', grade: 'L5' },
  { name: 'Sneha Reddy', email: 'sneha.reddy@techcorp.com', employeeId: 'TC-2024-002', department: 'Product', designation: 'Product Manager', phone: '+91 98765 22222', managerName: 'Rajesh Kumar', location: 'Bangalore', grade: 'L6' },
  { name: 'Karthik Iyer', email: 'karthik.iyer@techcorp.com', employeeId: 'TC-2024-003', department: 'Engineering', designation: 'Tech Lead', phone: '+91 98765 33333', managerName: 'Vikram Singh', location: 'Mumbai', grade: 'L6' },
  { name: 'Meera Nair', email: 'meera.nair@techcorp.com', employeeId: 'TC-2024-004', department: 'Design', designation: 'UX Designer', phone: '+91 98765 44444', managerName: 'Sneha Reddy', location: 'Bangalore', grade: 'L4' }
];

// FinanceFirst Bank
const financeFirstClient = {
  name: 'FinanceFirst Bank',
  industry: 'Financial Services',
  companySize: '1000+',
  primaryContactName: 'Priya Sharma',
  primaryContactEmail: 'priya.sharma@financefirst.com',
  primaryContactPhone: '+91 87654 32109',
  timezone: 'Asia/Kolkata',
  country: 'India',
  status: 'active',
  defaultReportDelayDays: 3
};

const financeFirstCandidates = [
  { name: 'Rahul Gupta', email: 'rahul.gupta@financefirst.com', employeeId: 'FF-2024-001', department: 'Risk Management', designation: 'Risk Analyst', phone: '+91 87654 11111', managerName: 'Priya Sharma', location: 'Mumbai', grade: 'Band B' },
  { name: 'Divya Joshi', email: 'divya.joshi@financefirst.com', employeeId: 'FF-2024-002', department: 'Operations', designation: 'Operations Manager', phone: '+91 87654 22222', managerName: 'Priya Sharma', location: 'Delhi', grade: 'Band A' }
];

async function seedAdditionalClients() {
  try {
    await connectDB();
    console.log('Connected to MongoDB');

    // 1. Create TechCorp
    console.log('\nCreating TechCorp Solutions...');
    const techCorp = await Client.create(techCorpClient);
    console.log(`Created client: ${techCorp.name} (${techCorp._id})`);

    const tcCandidates = techCorpCandidates.map(c => ({
      ...c,
      clientId: techCorp._id,
      status: 'active'
    }));
    await Candidate.insertMany(tcCandidates);
    console.log(`Created ${tcCandidates.length} TechCorp candidates`);

    // Create a workshop for TechCorp
    const tcWorkshop = await Workshop.create({
      clientId: techCorp._id,
      name: 'Q1 Leadership Development Program',
      description: 'Quarterly leadership assessment for senior engineers and managers',
      startDatetime: new Date('2024-07-01'),
      endDatetime: new Date('2024-07-31'),
      reportReleaseRule: 'AFTER_X_DAYS',
      reportDelayDays: 3,
      status: 'ACTIVE',
      assessmentVersions: []
    });
    console.log(`Created workshop: ${tcWorkshop.name}`);

    // 2. Create FinanceFirst
    console.log('\nCreating FinanceFirst Bank...');
    const financeFirst = await Client.create(financeFirstClient);
    console.log(`Created client: ${financeFirst.name} (${financeFirst._id})`);

    const ffCandidates = financeFirstCandidates.map(c => ({
      ...c,
      clientId: financeFirst._id,
      status: 'active'
    }));
    await Candidate.insertMany(ffCandidates);
    console.log(`Created ${ffCandidates.length} FinanceFirst candidates`);

    // Create a workshop for FinanceFirst
    const ffWorkshop = await Workshop.create({
      clientId: financeFirst._id,
      name: 'Risk Team Behavioral Assessment',
      description: 'Annual behavioral assessment for the risk management team',
      startDatetime: new Date('2024-08-01'),
      endDatetime: new Date('2024-08-31'),
      reportReleaseRule: 'MANUAL',
      reportDelayDays: 0,
      status: 'DRAFT',
      assessmentVersions: []
    });
    console.log(`Created workshop: ${ffWorkshop.name}`);

    // 3. Create Activity Logs
    console.log('\nCreating activity logs...');
    await ActivityLog.insertMany([
      {
        clientId: techCorp._id,
        type: 'client_created',
        description: `Client created: ${techCorp.name}`,
        timestamp: new Date()
      },
      {
        clientId: financeFirst._id,
        type: 'client_created',
        description: `Client created: ${financeFirst.name}`,
        timestamp: new Date()
      }
    ]);

    console.log('\n=== SEED COMPLETE ===');
    console.log(`TechCorp Solutions: ${tcCandidates.length} candidates, 1 workshop`);
    console.log(`FinanceFirst Bank: ${ffCandidates.length} candidates, 1 workshop`);

    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seedAdditionalClients();
