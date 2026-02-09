/**
 * Seed script to migrate M3M data from Excel to MongoDB
 * Run with: node server/seeds/seedM3M.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/database');
const {
  Client,
  Candidate,
  Workshop,
  WorkshopCandidate,
  Assessment,
  AssessmentVersion,
  Question,
  AnswerScale,
  PillarScoreRule,
  BandDefinition,
  AssessmentAssignment,
  AssessmentResult,
  Report,
  ActivityLog
} = require('../models');

// M3M Data extracted from Excel
const m3mClientData = {
  name: 'M3M India',
  industry: 'Real Estate',
  companySize: '1000+',
  primaryContactName: 'HR Department',
  primaryContactEmail: 'hr@m3mindia.com',
  primaryContactPhone: '+91 124 4752000',
  timezone: 'Asia/Kolkata',
  country: 'India',
  status: 'active',
  defaultReportDelayDays: 0
};

const m3mCandidates = [
  { name: 'Aditya Pratap Singh', email: 'aditya.singh@m3mindia.com', designation: 'Senior Manager', department: 'Human Resource - Recruitment' },
  { name: 'Ajay Kumar', email: 'ajay.kumar2@m3mindia.com', designation: 'Senior Manager', department: 'Marketing - Marcom' },
  { name: 'Ankit Singh', email: 'ankit.singh1@m3mindia.com', designation: 'Assistant Manager - SFDC', department: 'Information Technology - SFDC' },
  { name: 'Ankit Tomar', email: 'Ankit.tomar@m3mindia.com', designation: 'Assistant Manager', department: 'Center of Excellence - DMS' },
  { name: 'Arnav Kamal', email: 'arnav.kamal@m3mindia.com', designation: 'Manager', department: 'Sales - Leasing' },
  { name: 'Ashish Arora', email: 'ashish.arora@m3mindia.com', designation: 'Senior General Manager', department: 'Contracts & Procurement' },
  { name: 'Ashish Verma', email: 'ashish.verma@m3mindia.com', designation: 'Manager', department: 'Contracts & Procurement - Contracts' },
  { name: 'Ashok Yadav', email: 'ashok.yadav1@m3mindia.com', designation: 'Senior Manager', department: 'Center of Excellence' },
  { name: 'Atul Chaturvedi', email: 'Atul.Chaturvedi@m3mindia.com', designation: 'Senior Executive', department: 'Admin & Security - Admin' },
  { name: 'Deepak Kumar', email: 'deepak1412.dd@gmail.com', designation: 'Assistant Manager', department: 'Admin & Security - Security' },
  { name: 'Deepak Kumar Sharma', email: 'Deepak.sharma2@m3mindia.com', designation: 'Deputy General Manager', department: 'Human Resource - Compensation & Benefits' },
  { name: 'Deeraj Kumar Jaggi', email: 'Deeraj.jaggi@m3mindia.com', designation: 'Manager', department: 'Finance & Legal - Accounts' },
  { name: 'Eseal Mangrati', email: 'eseal.mangrati@m3mindia.com', designation: 'Deputy Manager', department: 'Marketing - Telesales' },
  { name: 'Geet Ramrakhani', email: 'geet.ramrakhani@m3mindia.com', designation: 'Assistant Manager', department: 'Marketing - Marcom' },
  { name: 'Ipsa Babbar', email: 'ipsa.babbar@m3mindia.com', designation: 'Assistant Manager', department: 'Human Resource' },
  { name: 'Jai Manocha', email: 'jai.manocha@m3mindia.com', designation: 'Assistant Manager', department: 'Marketing - Marcom' },
  { name: 'Joy C Jose', email: 'joy.jose1@m3mindia.com', designation: 'Manager', department: 'Marketing - Digital' },
  { name: 'Madhvi Kumari', email: 'madhvi.kumari@m3mindia.com', designation: 'Assistant Manager', department: 'Marketing - Digital' },
  { name: 'Manish', email: 'manish@m3mindia.com', designation: 'Senior Executive', department: 'Marketing - MIS' },
  { name: 'Meher Aniket Kawade', email: 'Meher.Kawade@m3mindia.com', designation: 'Senior General Manager', department: 'Sales - Leasing' },
  { name: 'Navindra Kumar Rai', email: 'navindra.rai1@m3mindia.com', designation: 'General Manager', department: 'Finance & Legal - Legal' },
  { name: 'Nishant Sharma', email: 'nishant.sharma2@m3mindia.com', designation: 'Assistant Manager', department: 'Marketing - Residential Sourcing' },
  { name: 'Nitin Singh', email: 'nitin.singh1@m3mindia.com', designation: 'DGM', department: 'Marketing' },
  { name: 'Pawan Kumar Agnihotri', email: 'pawan.agnihotri@m3mindia.com', designation: 'Senior Executive', department: 'Marketing' },
  { name: 'Pooja Modwell', email: 'pooja.modwell@m3mindia.com', designation: 'Assistant General Manager', department: 'Marketing - Brand Management' },
  { name: 'Pooja Sharma', email: 'pooja.sharma@m3mindia.co', designation: 'Senior Executive', department: 'Finance & Legal - Accounts' },
  { name: 'Prachi Rani', email: 'prachi.rani@m3mindia.com', designation: 'Senior Executive', department: 'Marketing' },
  { name: 'Prashant Kumar Saxena', email: 'prashant.saxena1@m3mindia.com', designation: 'Assistant Manager', department: 'Information Technology - Hardware' },
  { name: 'Prashant Yadav', email: 'Prashant.yadav@m3mindia.com', designation: 'Manager', department: 'Corporate Affairs - Liaison' },
  { name: 'Praveen Kumar Thakur', email: 'praveen.thakur@m3mindia.com', designation: 'General Manager', department: 'Finance & Legal - Accounts' },
  { name: 'Raman Gaur', email: 'Raman.gaur@m3mindia.com', designation: 'Deputy Manager', department: 'Admin & Security - Admin' },
  { name: 'Ravi Kumar', email: 'ranoutt@gmail.com', designation: 'Assistant Manager', department: 'Admin & Security - Security' },
  { name: 'Ravindra Singh Bhati', email: 'ravindra.bhati@m3mindia.com', designation: 'Senior Executive', department: 'Information Technology' },
  { name: 'Sandeep Srivastava', email: 'sandeep.srivastava2@m3mindia.com', designation: 'Senior Vice President', department: 'Corporate Strategy - Business Development' },
  { name: 'Satish Singh', email: 'Satish.singh@m3mindia.com', designation: 'Senior Manager', department: 'Admin & Security - Admin' },
  { name: 'Satyendra Kumar', email: 'Satyendra.kumar1@m3mindia.com', designation: 'Manager - SAP', department: 'Finance & Legal - SAP' },
  { name: 'Sourav Kumar Anand', email: 'sourav.anand1@m3mindia.com', designation: 'Manager', department: 'Corporate Strategy - Business Development' },
  { name: 'Sunil Kumar', email: 'Sunil.kumar7@m3mindia.com', designation: 'Security Officer', department: 'Admin & Security - Security' },
  { name: 'Varinder Kaur', email: 'varinder.kaur@m3mindia.com', designation: 'Assistant General Manager', department: 'Sales - Leasing' },
  { name: 'Virender Yadav', email: 'virender.yadav@m3mindia.com', designation: 'Assistant General Manager', department: 'Corporate Affairs - Liaison' }
];

// Scores from Excel (email -> scores)
const candidateScores = {
  'ankit.singh1@m3mindia.com': { alignment: 15, openness: 18, initiative: 12, ownership: 14 },
  'ankit.tomar@m3mindia.com': { alignment: 14, openness: 15, initiative: 18, ownership: 14 },
  'arnav.kamal@m3mindia.com': { alignment: 14, openness: 16, initiative: 16, ownership: 13 },
  'ashish.arora@m3mindia.com': { alignment: 11, openness: 17, initiative: 17, ownership: 13 },
  'ashish.verma@m3mindia.com': { alignment: 13, openness: 13, initiative: 15, ownership: 10 },
  'atul.chaturvedi@m3mindia.com': { alignment: 13, openness: 12, initiative: 17, ownership: 12 },
  'deepak.sharma2@m3mindia.com': { alignment: 16, openness: 18, initiative: 17, ownership: 12 },
  'deeraj.jaggi@m3mindia.com': { alignment: 11, openness: 14, initiative: 13, ownership: 9 },
  'eseal.mangrati@m3mindia.com': { alignment: 15, openness: 18, initiative: 15, ownership: 12 },
  'geet.ramrakhani@m3mindia.com': { alignment: 15, openness: 18, initiative: 14, ownership: 12 },
  'ipsa.babbar@m3mindia.com': { alignment: 15, openness: 15, initiative: 14, ownership: 11 },
  'jai.manocha@m3mindia.com': { alignment: 13, openness: 13, initiative: 14, ownership: 12 },
  'manish@m3mindia.com': { alignment: 10, openness: 13, initiative: 13, ownership: 12 },
  'meher.kawade@m3mindia.com': { alignment: 14, openness: 10, initiative: 12, ownership: 14 },
  'navindra.rai1@m3mindia.com': { alignment: 14, openness: 16, initiative: 13, ownership: 10 },
  'nishant.sharma2@m3mindia.com': { alignment: 13, openness: 15, initiative: 14, ownership: 12 },
  'nitin.singh1@m3mindia.com': { alignment: 10, openness: 14, initiative: 15, ownership: 14 },
  'pawan.agnihotri@m3mindia.com': { alignment: 12, openness: 13, initiative: 11, ownership: 7 },
  'pooja.modwell@m3mindia.com': { alignment: 15, openness: 16, initiative: 14, ownership: 13 },
  'pooja.sharma@m3mindia.co': { alignment: 11, openness: 15, initiative: 14, ownership: 11 },
  'prachi.rani@m3mindia.com': { alignment: 18, openness: 18, initiative: 12, ownership: 12 },
  'prashant.saxena1@m3mindia.com': { alignment: 11, openness: 14, initiative: 12, ownership: 13 },
  'praveen.thakur@m3mindia.com': { alignment: 11, openness: 16, initiative: 15, ownership: 10 },
  'raman.gaur@m3mindia.com': { alignment: 17, openness: 17, initiative: 17, ownership: 14 },
  'ravindra.bhati@m3mindia.com': { alignment: 11, openness: 12, initiative: 12, ownership: 11 },
  'sandeep.srivastava2@m3mindia.com': { alignment: 16, openness: 18, initiative: 13, ownership: 12 },
  'satish.singh@m3mindia.com': { alignment: 13, openness: 13, initiative: 14, ownership: 11 },
  'satyendra.kumar1@m3mindia.com': { alignment: 13, openness: 18, initiative: 18, ownership: 14 },
  'sourav.anand1@m3mindia.com': { alignment: 14, openness: 16, initiative: 12, ownership: 13 },
  'sunil.kumar7@m3mindia.com': { alignment: 17, openness: 18, initiative: 18, ownership: 13 },
  'varinder.kaur@m3mindia.com': { alignment: 13, openness: 16, initiative: 17, ownership: 12 },
  'virender.yadav@m3mindia.com': { alignment: 14, openness: 14, initiative: 16, ownership: 14 }
};

// AOIO Questions from Excel
const aoioQuestions = [
  { number: 1, text: "I understand how my team's performance/goals align with the organization's vision and mission.", pillar: 'ALIGNMENT', isReverseScored: false },
  { number: 5, text: 'I ensure my team members receive constructive feedback regularly for their work.', pillar: 'ALIGNMENT', isReverseScored: false },
  { number: 9, text: "Sometimes I find it difficult to map my team's targets to the management's strategies.", pillar: 'ALIGNMENT', isReverseScored: true },
  { number: 13, text: 'I tend to be the best in my area of competency.', pillar: 'ALIGNMENT', isReverseScored: false },
  { number: 17, text: "I rarely appreciate my subordinates to ensure that they don't become overconfident.", pillar: 'ALIGNMENT', isReverseScored: true },
  { number: 21, text: 'I rarely share my dissatisfaction with my subordinates and colleagues if a task has not been done as per my expectation.', pillar: 'ALIGNMENT', isReverseScored: true },
  { number: 2, text: 'I appreciate the feedback of my team members on my behaviour and way of working.', pillar: 'OPENNESS', isReverseScored: false },
  { number: 6, text: 'When someone shares inputs about my behaviour, I have a tendency to ignore the conversation.', pillar: 'OPENNESS', isReverseScored: true },
  { number: 10, text: 'I feel hesitant in trying new ideas/methods suggested by others.', pillar: 'OPENNESS', isReverseScored: true },
  { number: 14, text: 'I value cooperation over competition.', pillar: 'OPENNESS', isReverseScored: false },
  { number: 18, text: "I pay attention to other's opinion about me and accept valid advice.", pillar: 'OPENNESS', isReverseScored: false },
  { number: 22, text: 'I always try to learn from my failures.', pillar: 'OPENNESS', isReverseScored: false },
  { number: 3, text: "I am always prepared with alternative methods to execute and achieve the team's goal in case of unexpected situations.", pillar: 'INITIATIVE', isReverseScored: false },
  { number: 7, text: 'Where others see problems, I see opportunities.', pillar: 'INITIATIVE', isReverseScored: false },
  { number: 11, text: 'I frequently find myself looking for new opportunities to grow as a person.', pillar: 'INITIATIVE', isReverseScored: false },
  { number: 15, text: 'I take up easier projects to be able to deliver outstanding results.', pillar: 'INITIATIVE', isReverseScored: true },
  { number: 19, text: 'For me, what counts is action.', pillar: 'INITIATIVE', isReverseScored: false },
  { number: 23, text: 'I wait for others to lead the way.', pillar: 'INITIATIVE', isReverseScored: true },
  { number: 4, text: 'When I take up a project I am confident, I will carry it out successfully.', pillar: 'OWNERSHIP', isReverseScored: false },
  { number: 8, text: 'I always try to take calculated risks.', pillar: 'OWNERSHIP', isReverseScored: false },
  { number: 12, text: "No matter what we do, the outcome doesn't depend on us.", pillar: 'OWNERSHIP', isReverseScored: true },
  { number: 16, text: 'I have a tendency to postpone difficult tasks until later.', pillar: 'OWNERSHIP', isReverseScored: true },
  { number: 20, text: 'While working on a project, I display energy and enthusiasm to ensure my team is focused towards project success.', pillar: 'OWNERSHIP', isReverseScored: false },
  { number: 24, text: 'When a new project comes in, I automatically take charge.', pillar: 'OWNERSHIP', isReverseScored: false }
];

// Band definitions from Score Interpretation Sheet
const bandDefinitions = {
  ALIGNMENT: [
    { bandName: 'HOSTILE', minScore: 0, maxScore: 5, interpretation: 'Lot of complaints, cribs, nothing works here. Ignore others, be rude, deliberately insult others.', color: '#dc2626' },
    { bandName: 'PASSIVE', minScore: 6, maxScore: 10, interpretation: 'Do only as much to keep your job secured. Go with majority. Agree in public and crib in private.', color: '#f59e0b' },
    { bandName: 'PARTICIPATIVE', minScore: 11, maxScore: 15, interpretation: 'Good individual contributor. Generally complete targets and fairly aligned with goals.', color: '#3b82f6' },
    { bandName: 'COLLABORATIVE', minScore: 16, maxScore: 18, interpretation: 'Well aligned with organizational goals. Actively contribute to achieving them.', color: '#22c55e' }
  ],
  OPENNESS: [
    { bandName: 'HOSTILE', minScore: 0, maxScore: 5, interpretation: 'Significant barriers to receiving feedback. Can limit growth and damage relationships.', color: '#dc2626' },
    { bandName: 'PASSIVE', minScore: 6, maxScore: 10, interpretation: 'Selectively open to feedback or ideas when they align with existing views.', color: '#f59e0b' },
    { bandName: 'PARTICIPATIVE', minScore: 11, maxScore: 15, interpretation: 'Display openness when asked or when it serves purpose. May get defensive.', color: '#3b82f6' },
    { bandName: 'COLLABORATIVE', minScore: 16, maxScore: 18, interpretation: 'Excellent openness to feedback and new ideas. Create environment for sharing.', color: '#22c55e' }
  ],
  INITIATIVE: [
    { bandName: 'HOSTILE', minScore: 0, maxScore: 5, interpretation: 'May not grow in organization without addressing this area.', color: '#dc2626' },
    { bandName: 'PASSIVE', minScore: 6, maxScore: 10, interpretation: 'Taking initiatives in certain areas or at certain times only.', color: '#f59e0b' },
    { bandName: 'PARTICIPATIVE', minScore: 11, maxScore: 15, interpretation: 'Good at work and contribute but lack drive to go beyond immediate responsibilities.', color: '#3b82f6' },
    { bandName: 'COLLABORATIVE', minScore: 16, maxScore: 18, interpretation: 'Consistently take initiative, identify opportunities, and drive positive change.', color: '#22c55e' }
  ],
  OWNERSHIP: [
    { bandName: 'HOSTILE', minScore: 0, maxScore: 5, interpretation: 'Growth may be affected if immediate attention not focused on ownership skills.', color: '#dc2626' },
    { bandName: 'PASSIVE', minScore: 6, maxScore: 10, interpretation: 'Demonstrating ownership in tasks but unable to drive it till execution.', color: '#f59e0b' },
    { bandName: 'PARTICIPATIVE', minScore: 11, maxScore: 15, interpretation: 'Ready to take up challenges and come through with them.', color: '#3b82f6' },
    { bandName: 'COLLABORATIVE', minScore: 16, maxScore: 18, interpretation: 'Taking claim of work and delivering. Lead by example.', color: '#22c55e' }
  ]
};

// Helper function to get band from score
function getBandFromScore(score) {
  if (score <= 5) return 'HOSTILE';
  if (score <= 10) return 'PASSIVE';
  if (score <= 15) return 'PARTICIPATIVE';
  return 'COLLABORATIVE';
}

async function seedDatabase() {
  try {
    await connectDB();
    console.log('Connected to MongoDB');
    
    // Clear existing data (optional - be careful in production!)
    console.log('Clearing existing data...');
    await Promise.all([
      Client.deleteMany({}),
      Candidate.deleteMany({}),
      Workshop.deleteMany({}),
      WorkshopCandidate.deleteMany({}),
      Assessment.deleteMany({}),
      AssessmentVersion.deleteMany({}),
      Question.deleteMany({}),
      AnswerScale.deleteMany({}),
      PillarScoreRule.deleteMany({}),
      BandDefinition.deleteMany({}),
      AssessmentAssignment.deleteMany({}),
      AssessmentResult.deleteMany({}),
      Report.deleteMany({}),
      ActivityLog.deleteMany({})
    ]);
    
    // 1. Create Client
    console.log('Creating M3M client...');
    const client = await Client.create(m3mClientData);
    console.log(`Created client: ${client.name} (${client._id})`);
    
    // 2. Create Candidates
    console.log('Creating candidates...');
    const candidateDocs = m3mCandidates.map((c, idx) => ({
      ...c,
      clientId: client._id,
      employeeId: `M3M-${String(idx + 1).padStart(3, '0')}`,
      location: 'Gurugram',
      status: 'active'
    }));
    const candidates = await Candidate.insertMany(candidateDocs);
    console.log(`Created ${candidates.length} candidates`);
    
    // 3. Create Assessment (AOIO)
    console.log('Creating AOIO assessment...');
    const assessment = await Assessment.create({
      name: 'AOIO Behavioral Assessment',
      code: 'AOIO',
      description: 'Alignment, Openness, Initiative, Ownership behavioral assessment',
      type: 'INTERNAL',
      pillars: ['ALIGNMENT', 'OPENNESS', 'INITIATIVE', 'OWNERSHIP']
    });
    console.log(`Created assessment: ${assessment.name}`);
    
    // 4. Create Assessment Version
    console.log('Creating assessment version...');
    const version = await AssessmentVersion.create({
      assessmentId: assessment._id,
      versionNumber: 'v1.0',
      instructions: 'This assessment measures your behavioral alignment across four key pillars: Alignment, Openness, Initiative, and Ownership. Answer honestly based on how you typically behave, not how you think you should behave. Each question has 4 options: Never (0), Rarely (1), Sometimes (2), Always (3).',
      timeLimitMinutes: 25,
      allowCopyPaste: false,
      allowPrint: false,
      allowRightClick: false,
      allowTabSwitch: false,
      tabSwitchWarningLimit: 3,
      questionsPerPage: 1,
      allowSkip: true,
      allowReview: true,
      randomizeQuestions: false,
      randomizeOptions: false,
      status: 'ACTIVE'
    });
    console.log(`Created version: ${version.versionNumber}`);
    
    // 5. Create Questions
    console.log('Creating questions...');
    const questionDocs = aoioQuestions.map((q, idx) => ({
      assessmentVersionId: version._id,
      questionNumber: q.number,
      questionText: q.text,
      pillar: q.pillar,
      isReverseScored: q.isReverseScored,
      displayOrder: idx + 1,
      category: q.pillar.charAt(0)
    }));
    await Question.insertMany(questionDocs);
    console.log(`Created ${questionDocs.length} questions`);
    
    // 6. Create Answer Scale
    console.log('Creating answer scale...');
    const answerScaleDocs = [
      { assessmentVersionId: version._id, label: 'Never', value: 0, reversedValue: 3, displayOrder: 1 },
      { assessmentVersionId: version._id, label: 'Rarely', value: 1, reversedValue: 2, displayOrder: 2 },
      { assessmentVersionId: version._id, label: 'Sometimes', value: 2, reversedValue: 1, displayOrder: 3 },
      { assessmentVersionId: version._id, label: 'Always', value: 3, reversedValue: 0, displayOrder: 4 }
    ];
    await AnswerScale.insertMany(answerScaleDocs);
    console.log('Created answer scale');
    
    // 7. Create Pillar Score Rules
    console.log('Creating pillar score rules...');
    const pillarRuleDocs = ['ALIGNMENT', 'OPENNESS', 'INITIATIVE', 'OWNERSHIP'].map(pillar => ({
      assessmentVersionId: version._id,
      pillar,
      minScore: 0,
      maxScore: 18,
      questionCount: 6
    }));
    await PillarScoreRule.insertMany(pillarRuleDocs);
    console.log('Created pillar score rules');
    
    // 8. Create Band Definitions
    console.log('Creating band definitions...');
    const bandDocs = [];
    for (const [pillar, bands] of Object.entries(bandDefinitions)) {
      for (const band of bands) {
        bandDocs.push({
          assessmentVersionId: version._id,
          pillar,
          ...band
        });
      }
    }
    await BandDefinition.insertMany(bandDocs);
    console.log(`Created ${bandDocs.length} band definitions`);
    
    // 9. Create Workshop
    console.log('Creating workshop...');
    const workshop = await Workshop.create({
      clientId: client._id,
      name: 'M3M AOIO Behavioral Assessment 2024',
      description: 'Comprehensive AOIO behavioral assessment for M3M India employees',
      startDatetime: new Date('2024-06-01'),
      endDatetime: new Date('2024-07-31'),
      reportReleaseRule: 'IMMEDIATE',
      reportDelayDays: 0,
      status: 'ACTIVE',
      assessmentVersions: [version._id]
    });
    console.log(`Created workshop: ${workshop.name}`);
    
    // 10. Create Workshop Candidates and Assignments
    console.log('Creating workshop candidates and assignments...');
    for (const candidate of candidates) {
      const emailLower = candidate.email.toLowerCase();
      const hasScore = candidateScores[emailLower];
      
      const workshopCandidate = await WorkshopCandidate.create({
        workshopId: workshop._id,
        candidateId: candidate._id,
        invitedAt: new Date('2024-06-05'),
        status: hasScore ? 'COMPLETED' : 'INVITED'
      });
      
      const assignment = await AssessmentAssignment.create({
        workshopCandidateId: workshopCandidate._id,
        assessmentVersionId: version._id,
        accessStart: workshop.startDatetime,
        accessEnd: workshop.endDatetime,
        status: hasScore ? 'SUBMITTED' : 'ASSIGNED',
        startedAt: hasScore ? new Date('2024-06-10T09:00:00Z') : null,
        submittedAt: hasScore ? new Date('2024-06-10T09:25:00Z') : null,
        timeSpentSeconds: hasScore ? 1500 : 0
      });
      
      // If has score, create results and report
      if (hasScore) {
        const scores = candidateScores[emailLower];
        
        // Create results for each pillar
        const resultDocs = Object.entries(scores).map(([pillar, score]) => ({
          assignmentId: assignment._id,
          pillar: pillar.toUpperCase(),
          rawScore: score,
          maxPossibleScore: 18,
          bandName: getBandFromScore(score)
        }));
        await AssessmentResult.insertMany(resultDocs);
        
        // Create report
        const totalScore = scores.alignment + scores.openness + scores.initiative + scores.ownership;
        await Report.create({
          assignmentId: assignment._id,
          reportType: 'INDIVIDUAL',
          sections: {
            executiveSummary: `${candidate.name} demonstrates ${getBandFromScore(Math.round(totalScore / 4)).toLowerCase()} behavioral alignment. Total Score: ${totalScore}/72.`,
            strengths: Object.entries(scores).filter(([, s]) => s >= 16).map(([p]) => `Strong ${p} skills`),
            watchOuts: Object.entries(scores).filter(([, s]) => s <= 10).map(([p]) => `${p} needs improvement`),
            recommendations: ['Continue developing leadership skills', 'Seek feedback regularly'],
            pillarDetails: Object.entries(scores).map(([pillar, score]) => ({
              pillar: pillar.toUpperCase(),
              score,
              maxScore: 18,
              band: getBandFromScore(score)
            }))
          },
          status: 'RELEASED',
          releasedAt: new Date('2024-06-10T09:30:00Z')
        });
      }
    }
    console.log('Created workshop candidates, assignments, results, and reports');

    // 11. Create Activity Logs
    console.log('Creating activity logs...');
    await ActivityLog.insertMany([
      {
        clientId: client._id,
        type: 'client_created',
        description: `Client created: ${client.name}`,
        timestamp: new Date('2024-05-20T10:00:00Z')
      },
      {
        clientId: client._id,
        workshopId: workshop._id,
        type: 'workshop_created',
        description: `Workshop created: ${workshop.name}`,
        timestamp: new Date('2024-05-25T10:00:00Z')
      },
      {
        clientId: client._id,
        workshopId: workshop._id,
        type: 'invitations_sent',
        description: `Invitations sent to ${candidates.length} candidates`,
        timestamp: new Date('2024-06-05T09:00:00Z')
      }
    ]);
    console.log('Created activity logs');
    
    // Summary
    console.log('\n=== SEED COMPLETE ===');
    console.log(`Client: ${client.name}`);
    console.log(`Candidates: ${candidates.length}`);
    console.log(`Assessment: ${assessment.name}`);
    console.log(`Questions: ${aoioQuestions.length}`);
    console.log(`Workshop: ${workshop.name}`);
    console.log(`Completed assessments: ${Object.keys(candidateScores).length}`);
    
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seedDatabase();
