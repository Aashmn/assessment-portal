// SEAL Assessment Portal - Phase 1 Mock Data
// This file contains all mock data for the application

// Import M3M real client data
import { 
  m3mClient, 
  m3mCandidates, 
  m3mAoioScores, 
  m3mWorkshop,
  aoioQuestions as m3mAoioQuestions,
  aoioScoringCriteria,
  getBandFromScore,
  getBandLabel,
  getBandColor,
  getInterpretation,
  getRecommendedActions
} from './m3mData';

// Re-export M3M helpers
export { 
  aoioScoringCriteria, 
  getBandFromScore, 
  getBandLabel, 
  getBandColor, 
  getInterpretation, 
  getRecommendedActions,
  m3mAoioQuestions as aoioQuestionsData
};

// ============================================
// INDUSTRY OPTIONS
// ============================================
export const INDUSTRIES = [
  'Technology',
  'Financial Services',
  'Healthcare',
  'Manufacturing',
  'Retail',
  'Consulting',
  'Education',
  'Government',
  'Real Estate',
  'Other'
];

export const ORGANIZATION_SIZES = [
  '1-50',
  '51-200',
  '201-500',
  '501-1000',
  '1000+'
];

export const TIMEZONES = [
  'Asia/Kolkata',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Australia/Sydney'
];

// ============================================
// ASSESSMENT TYPES
// ============================================
export const assessmentTypes = [
  {
    id: 'aoio',
    name: 'AOIO',
    fullName: 'Alignment, Openness, Initiative, Ownership',
    description: 'Measures behavioral alignment across four key pillars',
    duration: 25,
    questionCount: 40,
    status: 'active'
  },
  {
    id: 'leadership',
    name: 'Leadership',
    fullName: 'Leadership Competency Assessment',
    description: 'Evaluates leadership potential and competencies',
    duration: 30,
    questionCount: 50,
    status: 'active'
  }
];

// ============================================
// CLIENTS
// ============================================
export const clientsData = [
  // M3M India - Real Client (Priority)
  m3mClient,
  {
    id: 'client-001',
    companyName: 'TechCorp Solutions',
    primaryContactName: 'Rajesh Kumar',
    primaryContactEmail: 'rajesh.kumar@techcorp.com',
    primaryContactPhone: '+91 98765 43210',
    industry: 'Technology',
    organizationSize: '201-500',
    country: 'India',
    timezone: 'Asia/Kolkata',
    defaultReportDelayDays: 0,
    status: 'active',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-06-20T14:30:00Z'
  },
  {
    id: 'client-002',
    companyName: 'FinanceFirst Bank',
    primaryContactName: 'Priya Sharma',
    primaryContactEmail: 'priya.sharma@financefirst.com',
    primaryContactPhone: '+91 87654 32109',
    industry: 'Financial Services',
    organizationSize: '1000+',
    country: 'India',
    timezone: 'Asia/Kolkata',
    defaultReportDelayDays: 3,
    status: 'active',
    createdAt: '2024-02-10T09:00:00Z',
    updatedAt: '2024-07-15T11:20:00Z'
  },
  {
    id: 'client-003',
    companyName: 'HealthPlus Hospitals',
    primaryContactName: 'Dr. Anita Desai',
    primaryContactEmail: 'anita.desai@healthplus.org',
    primaryContactPhone: '+91 76543 21098',
    industry: 'Healthcare',
    organizationSize: '501-1000',
    country: 'India',
    timezone: 'Asia/Kolkata',
    defaultReportDelayDays: 7,
    status: 'active',
    createdAt: '2024-03-05T08:00:00Z',
    updatedAt: '2024-08-10T16:45:00Z'
  },
  {
    id: 'client-004',
    companyName: 'GlobalConsult Partners',
    primaryContactName: 'Amit Patel',
    primaryContactEmail: 'amit.patel@globalconsult.com',
    primaryContactPhone: '+91 65432 10987',
    industry: 'Consulting',
    organizationSize: '51-200',
    country: 'India',
    timezone: 'Asia/Kolkata',
    defaultReportDelayDays: 0,
    status: 'archived',
    createdAt: '2023-11-20T12:00:00Z',
    updatedAt: '2024-04-01T10:00:00Z'
  }
];

// ============================================
// CANDIDATES
// ============================================
export const candidatesData = [
  // TechCorp candidates
  {
    id: 'cand-001',
    clientId: 'client-001',
    fullName: 'Arjun Mehta',
    email: 'arjun.mehta@techcorp.com',
    employeeId: 'TC-2024-001',
    department: 'Engineering',
    designation: 'Senior Software Engineer',
    phone: '+91 98765 11111',
    managerName: 'Vikram Singh',
    location: 'Bangalore',
    grade: 'L5',
    status: 'active',
    createdAt: '2024-03-01T10:00:00Z'
  },
  {
    id: 'cand-002',
    clientId: 'client-001',
    fullName: 'Sneha Reddy',
    email: 'sneha.reddy@techcorp.com',
    employeeId: 'TC-2024-002',
    department: 'Product',
    designation: 'Product Manager',
    phone: '+91 98765 22222',
    managerName: 'Rajesh Kumar',
    location: 'Bangalore',
    grade: 'L6',
    status: 'active',
    createdAt: '2024-03-01T10:00:00Z'
  },
  {
    id: 'cand-003',
    clientId: 'client-001',
    fullName: 'Karthik Iyer',
    email: 'karthik.iyer@techcorp.com',
    employeeId: 'TC-2024-003',
    department: 'Engineering',
    designation: 'Tech Lead',
    phone: '+91 98765 33333',
    managerName: 'Vikram Singh',
    location: 'Mumbai',
    grade: 'L6',
    status: 'active',
    createdAt: '2024-03-15T10:00:00Z'
  },
  {
    id: 'cand-004',
    clientId: 'client-001',
    fullName: 'Meera Nair',
    email: 'meera.nair@techcorp.com',
    employeeId: 'TC-2024-004',
    department: 'Design',
    designation: 'UX Designer',
    phone: '+91 98765 44444',
    managerName: 'Sneha Reddy',
    location: 'Bangalore',
    grade: 'L4',
    status: 'active',
    createdAt: '2024-04-01T10:00:00Z'
  },
  // FinanceFirst candidates
  {
    id: 'cand-005',
    clientId: 'client-002',
    fullName: 'Rahul Gupta',
    email: 'rahul.gupta@financefirst.com',
    employeeId: 'FF-2024-001',
    department: 'Risk Management',
    designation: 'Risk Analyst',
    phone: '+91 87654 11111',
    managerName: 'Priya Sharma',
    location: 'Mumbai',
    grade: 'Band B',
    status: 'active',
    createdAt: '2024-04-10T10:00:00Z'
  },
  {
    id: 'cand-006',
    clientId: 'client-002',
    fullName: 'Divya Joshi',
    email: 'divya.joshi@financefirst.com',
    employeeId: 'FF-2024-002',
    department: 'Operations',
    designation: 'Operations Manager',
    phone: '+91 87654 22222',
    managerName: 'Priya Sharma',
    location: 'Delhi',
    grade: 'Band A',
    status: 'active',
    createdAt: '2024-04-10T10:00:00Z'
  },
  // HealthPlus candidates
  {
    id: 'cand-007',
    clientId: 'client-003',
    fullName: 'Dr. Suresh Menon',
    email: 'suresh.menon@healthplus.org',
    employeeId: 'HP-2024-001',
    department: 'Medical',
    designation: 'Senior Consultant',
    phone: '+91 76543 11111',
    managerName: 'Dr. Anita Desai',
    location: 'Chennai',
    grade: 'Senior',
    status: 'active',
    createdAt: '2024-05-01T10:00:00Z'
  },
  {
    id: 'cand-008',
    clientId: 'client-003',
    fullName: 'Lakshmi Venkatesh',
    email: 'lakshmi.v@healthplus.org',
    employeeId: 'HP-2024-002',
    department: 'Nursing',
    designation: 'Head Nurse',
    phone: '+91 76543 22222',
    managerName: 'Dr. Anita Desai',
    location: 'Chennai',
    grade: 'Mid',
    status: 'active',
    createdAt: '2024-05-01T10:00:00Z'
  },
  // M3M India - Real Candidates (40 total)
  ...m3mCandidates
];

// ============================================
// WORKSHOPS
// ============================================
export const workshopsData = [
  {
    id: 'workshop-001',
    clientId: 'client-001',
    name: 'Q1 Leadership Development Program',
    description: 'Quarterly leadership assessment for senior engineers and managers',
    startDate: '2024-07-01T00:00:00Z',
    endDate: '2024-07-31T23:59:59Z',
    assessmentTypes: ['aoio', 'leadership'],
    reportReleaseRule: 'delayed',
    reportDelayDays: 3,
    status: 'active',
    createdAt: '2024-06-15T10:00:00Z',
    updatedAt: '2024-06-20T14:30:00Z'
  },
  {
    id: 'workshop-002',
    clientId: 'client-001',
    name: 'New Manager Onboarding - July Batch',
    description: 'Assessment for newly promoted managers',
    startDate: '2024-07-15T00:00:00Z',
    endDate: '2024-08-15T23:59:59Z',
    assessmentTypes: ['aoio'],
    reportReleaseRule: 'immediate',
    reportDelayDays: 0,
    status: 'active',
    createdAt: '2024-07-01T10:00:00Z',
    updatedAt: '2024-07-10T11:00:00Z'
  },
  {
    id: 'workshop-003',
    clientId: 'client-002',
    name: 'Risk Team Behavioral Assessment',
    description: 'Annual behavioral assessment for the risk management team',
    startDate: '2024-08-01T00:00:00Z',
    endDate: '2024-08-31T23:59:59Z',
    assessmentTypes: ['aoio'],
    reportReleaseRule: 'manual',
    reportDelayDays: 0,
    status: 'draft',
    createdAt: '2024-07-20T10:00:00Z',
    updatedAt: '2024-07-20T10:00:00Z'
  },
  {
    id: 'workshop-004',
    clientId: 'client-003',
    name: 'Medical Staff Leadership Review',
    description: 'Leadership assessment for senior medical staff',
    startDate: '2024-06-01T00:00:00Z',
    endDate: '2024-06-30T23:59:59Z',
    assessmentTypes: ['leadership'],
    reportReleaseRule: 'delayed',
    reportDelayDays: 7,
    status: 'closed',
    createdAt: '2024-05-15T10:00:00Z',
    updatedAt: '2024-07-01T10:00:00Z'
  },
  // M3M India Workshop
  m3mWorkshop
];

// ============================================
// INVITATIONS
// ============================================
export const invitationsData = [
  {
    id: 'inv-001',
    workshopId: 'workshop-001',
    candidateId: 'cand-001',
    assessmentTypeId: 'aoio',
    accessKey: 'AOIO-TC001-2024',
    accessLink: '/assessment/access?key=AOIO-TC001-2024',
    status: 'completed',
    sentAt: '2024-07-02T10:00:00Z',
    expiresAt: '2024-07-31T23:59:59Z',
    createdAt: '2024-07-01T10:00:00Z'
  },
  {
    id: 'inv-002',
    workshopId: 'workshop-001',
    candidateId: 'cand-001',
    assessmentTypeId: 'leadership',
    accessKey: 'LD-TC001-2024',
    accessLink: '/assessment/access?key=LD-TC001-2024',
    status: 'sent',
    sentAt: '2024-07-02T10:00:00Z',
    expiresAt: '2024-07-31T23:59:59Z',
    createdAt: '2024-07-01T10:00:00Z'
  },
  {
    id: 'inv-003',
    workshopId: 'workshop-001',
    candidateId: 'cand-002',
    assessmentTypeId: 'aoio',
    accessKey: 'AOIO-TC002-2024',
    accessLink: '/assessment/access?key=AOIO-TC002-2024',
    status: 'in_progress',
    sentAt: '2024-07-02T10:00:00Z',
    expiresAt: '2024-07-31T23:59:59Z',
    createdAt: '2024-07-01T10:00:00Z'
  },
  {
    id: 'inv-004',
    workshopId: 'workshop-001',
    candidateId: 'cand-003',
    assessmentTypeId: 'aoio',
    accessKey: 'AOIO-TC003-2024',
    accessLink: '/assessment/access?key=AOIO-TC003-2024',
    status: 'sent',
    sentAt: '2024-07-02T10:00:00Z',
    expiresAt: '2024-07-31T23:59:59Z',
    createdAt: '2024-07-01T10:00:00Z'
  },
  {
    id: 'inv-005',
    workshopId: 'workshop-002',
    candidateId: 'cand-004',
    assessmentTypeId: 'aoio',
    accessKey: 'AOIO-TC004-2024',
    accessLink: '/assessment/access?key=AOIO-TC004-2024',
    status: 'pending',
    sentAt: null,
    expiresAt: '2024-08-15T23:59:59Z',
    createdAt: '2024-07-10T10:00:00Z'
  },
  // M3M India Invitations - Generated from candidate data
  ...m3mCandidates.map((cand, idx) => ({
    id: `inv-m3m-${String(idx + 1).padStart(3, '0')}`,
    workshopId: 'workshop-m3m-001',
    candidateId: cand.id,
    assessmentTypeId: 'aoio',
    accessKey: `AOIO-M3M-${String(idx + 1).padStart(3, '0')}`,
    accessLink: `/assessment/access?key=AOIO-M3M-${String(idx + 1).padStart(3, '0')}`,
    status: m3mAoioScores[cand.id] ? 'completed' : 'pending',
    sentAt: m3mAoioScores[cand.id] ? '2024-06-05T10:00:00Z' : null,
    expiresAt: '2024-07-31T23:59:59Z',
    createdAt: '2024-06-01T10:00:00Z'
  }))
];

// ============================================
// ATTEMPTS
// ============================================
export const attemptsData = [
  {
    id: 'attempt-001',
    invitationId: 'inv-001',
    candidateId: 'cand-001',
    workshopId: 'workshop-001',
    assessmentTypeId: 'aoio',
    status: 'completed',
    startedAt: '2024-07-05T09:00:00Z',
    completedAt: '2024-07-05T09:22:00Z',
    timeSpentSeconds: 1320,
    rawScore: 78,
    pillarScores: {
      alignment: { score: 82, band: 'High' },
      openness: { score: 75, band: 'High' },
      initiative: { score: 80, band: 'High' },
      ownership: { score: 74, band: 'High' }
    },
    overallBand: 'High',
    responses: [
      { questionId: 'q1', response: 'Agree', score: 4, pillar: 'alignment' },
      { questionId: 'q2', response: 'Strongly Agree', score: 5, pillar: 'openness' },
      { questionId: 'q3', response: 'Neutral', score: 3, pillar: 'initiative' },
      { questionId: 'q4', response: 'Agree', score: 4, pillar: 'ownership' }
    ],
    metadata: {
      browser: 'Chrome 120',
      ip: '192.168.1.100',
      tabSwitchWarnings: 0
    }
  },
  {
    id: 'attempt-002',
    invitationId: 'inv-003',
    candidateId: 'cand-002',
    workshopId: 'workshop-001',
    assessmentTypeId: 'aoio',
    status: 'in_progress',
    startedAt: '2024-07-10T14:00:00Z',
    completedAt: null,
    timeSpentSeconds: 600,
    rawScore: null,
    pillarScores: null,
    overallBand: null,
    responses: [
      { questionId: 'q1', response: 'Agree', score: 4, pillar: 'alignment' },
      { questionId: 'q2', response: 'Agree', score: 4, pillar: 'openness' }
    ],
    metadata: {
      browser: 'Firefox 121',
      ip: '192.168.1.101',
      tabSwitchWarnings: 1
    }
  },
  // M3M India Attempts - Generated from score data
  ...Object.entries(m3mAoioScores).map(([candId, scores], idx) => ({
    id: `attempt-m3m-${String(idx + 1).padStart(3, '0')}`,
    invitationId: `inv-m3m-${String(m3mCandidates.findIndex(c => c.id === candId) + 1).padStart(3, '0')}`,
    candidateId: candId,
    workshopId: 'workshop-m3m-001',
    assessmentTypeId: 'aoio',
    status: 'completed',
    startedAt: '2024-06-10T09:00:00Z',
    completedAt: '2024-06-10T09:25:00Z',
    timeSpentSeconds: 1500,
    rawScore: scores.alignment + scores.openness + scores.initiative + scores.ownership,
    pillarScores: {
      alignment: { score: scores.alignment, band: getBandLabel(scores.alignment) },
      openness: { score: scores.openness, band: getBandLabel(scores.openness) },
      initiative: { score: scores.initiative, band: getBandLabel(scores.initiative) },
      ownership: { score: scores.ownership, band: getBandLabel(scores.ownership) }
    },
    overallBand: getBandLabel(Math.round((scores.alignment + scores.openness + scores.initiative + scores.ownership) / 4)),
    responses: [],
    metadata: {
      browser: 'Chrome 120',
      ip: '192.168.1.100',
      tabSwitchWarnings: 0
    }
  }))
];

// ============================================
// REPORTS
// ============================================
export const reportsData = [
  {
    id: 'report-001',
    attemptId: 'attempt-001',
    candidateId: 'cand-001',
    clientId: 'client-001',
    workshopId: 'workshop-001',
    assessmentType: 'AOIO',
    status: 'generated',
    generatedAt: '2024-07-05T09:25:00Z',
    releasedAt: '2024-07-08T09:25:00Z',
    templateVersion: '2.1',
    sections: {
      executiveSummary: 'Arjun demonstrates strong alignment with organizational values and shows consistent high performance across all behavioral pillars. His scores indicate a well-rounded professional with particular strengths in alignment and initiative.',
      strengths: [
        'Strong alignment with organizational goals and values',
        'Demonstrates high initiative in taking on new challenges',
        'Shows excellent ownership of responsibilities'
      ],
      watchOuts: [
        'Could improve openness to feedback from peers',
        'May benefit from more collaborative approaches'
      ],
      recommendations: [
        'Consider leadership development programs to leverage strengths',
        'Encourage participation in cross-functional projects',
        'Provide mentoring opportunities for junior team members'
      ]
    }
  },
  // M3M India Reports - Generated from completed attempts
  ...Object.entries(m3mAoioScores).map(([candId, scores], idx) => {
    const candidate = m3mCandidates.find(c => c.id === candId);
    const totalScore = scores.alignment + scores.openness + scores.initiative + scores.ownership;
    const avgScore = totalScore / 4;
    
    return {
      id: `report-m3m-${String(idx + 1).padStart(3, '0')}`,
      attemptId: `attempt-m3m-${String(idx + 1).padStart(3, '0')}`,
      candidateId: candId,
      clientId: 'client-m3m',
      workshopId: 'workshop-m3m-001',
      assessmentType: 'AOIO',
      status: 'released',
      generatedAt: '2024-06-10T09:30:00Z',
      releasedAt: '2024-06-10T09:30:00Z',
      templateVersion: '2.1',
      sections: {
        executiveSummary: `${candidate?.fullName || 'Candidate'} demonstrates ${getBandLabel(avgScore).toLowerCase()} behavioral alignment. Alignment: ${scores.alignment}/18 (${getBandLabel(scores.alignment)}), Openness: ${scores.openness}/18 (${getBandLabel(scores.openness)}), Initiative: ${scores.initiative}/18 (${getBandLabel(scores.initiative)}), Ownership: ${scores.ownership}/18 (${getBandLabel(scores.ownership)}).`,
        strengths: [
          scores.openness >= 16 ? 'Excellent openness to feedback and new ideas' : null,
          scores.initiative >= 16 ? 'Strong initiative-taking abilities' : null,
          scores.alignment >= 16 ? 'Well aligned with organizational goals' : null,
          scores.ownership >= 14 ? 'Good sense of ownership and accountability' : null
        ].filter(Boolean),
        watchOuts: [
          scores.alignment <= 12 ? 'May need to improve alignment with organizational goals' : null,
          scores.openness <= 12 ? 'Could benefit from being more open to feedback' : null,
          scores.initiative <= 12 ? 'Should work on taking more initiative' : null,
          scores.ownership <= 10 ? 'Needs to develop stronger ownership mentality' : null
        ].filter(Boolean),
        recommendations: [
          getRecommendedActions('alignment', scores.alignment)[0],
          getRecommendedActions('openness', scores.openness)[0],
          getRecommendedActions('initiative', scores.initiative)[0]
        ]
      },
      pillarScores: scores
    };
  })
];

// ============================================
// ACTIVITY LOG
// ============================================
export const activityData = [
  {
    id: 'activity-001',
    clientId: 'client-001',
    type: 'workshop_created',
    description: 'Workshop "Q1 Leadership Development Program" was created',
    timestamp: '2024-06-15T10:00:00Z',
    userId: 'admin'
  },
  {
    id: 'activity-002',
    clientId: 'client-001',
    type: 'invitations_sent',
    description: '4 invitations sent for workshop "Q1 Leadership Development Program"',
    timestamp: '2024-07-02T10:00:00Z',
    userId: 'admin'
  },
  {
    id: 'activity-003',
    clientId: 'client-001',
    type: 'assessment_completed',
    description: 'Arjun Mehta completed AOIO assessment',
    timestamp: '2024-07-05T09:22:00Z',
    userId: 'cand-001'
  },
  {
    id: 'activity-004',
    clientId: 'client-001',
    type: 'report_generated',
    description: 'Report generated for Arjun Mehta - AOIO',
    timestamp: '2024-07-05T09:25:00Z',
    userId: 'system'
  },
  {
    id: 'activity-005',
    clientId: 'client-001',
    type: 'candidate_added',
    description: 'New candidate Meera Nair was added',
    timestamp: '2024-04-01T10:00:00Z',
    userId: 'admin'
  },
  // M3M India Activity
  {
    id: 'activity-m3m-001',
    clientId: 'client-m3m',
    type: 'client_created',
    description: 'M3M India was added as a new client',
    timestamp: '2024-01-10T10:00:00Z',
    userId: 'admin'
  },
  {
    id: 'activity-m3m-002',
    clientId: 'client-m3m',
    type: 'candidates_imported',
    description: '40 candidates were imported from Excel',
    timestamp: '2024-01-10T11:00:00Z',
    userId: 'admin'
  },
  {
    id: 'activity-m3m-003',
    clientId: 'client-m3m',
    type: 'workshop_created',
    description: 'Workshop "M3M AOIO Behavioral Assessment 2024" was created',
    timestamp: '2024-05-15T10:00:00Z',
    userId: 'admin'
  },
  {
    id: 'activity-m3m-004',
    clientId: 'client-m3m',
    type: 'invitations_sent',
    description: '40 invitations sent for AOIO assessment',
    timestamp: '2024-06-01T10:00:00Z',
    userId: 'admin'
  },
  {
    id: 'activity-m3m-005',
    clientId: 'client-m3m',
    type: 'assessments_completed',
    description: '32 candidates completed AOIO assessment',
    timestamp: '2024-06-15T17:00:00Z',
    userId: 'system'
  }
];

// ============================================
// TESTS (Test Management)
// ============================================
export const testsData = [
  {
    id: 'test-001',
    name: 'AOIO Assessment',
    type: 'AOIO',
    version: '2.1',
    status: 'active',
    description: 'Alignment, Openness, Initiative, Ownership behavioral assessment',
    timeLimit: 25,
    questionCount: 40,
    questionsPerPage: 1,
    allowSkip: true,
    allowReview: true,
    randomizeQuestions: false,
    randomizeOptions: false,
    instructions: 'This assessment measures your behavioral alignment across four key pillars. Answer honestly based on how you typically behave, not how you think you should behave.',
    pillars: ['Alignment', 'Openness', 'Initiative', 'Ownership'],
    bandThresholds: {
      'Very High': { min: 85, max: 100 },
      'High': { min: 70, max: 84 },
      'Medium-High': { min: 55, max: 69 },
      'Medium': { min: 40, max: 54 },
      'Low': { min: 0, max: 39 }
    },
    createdAt: '2024-01-01T10:00:00Z',
    updatedAt: '2024-06-15T14:30:00Z'
  },
  {
    id: 'test-002',
    name: 'Leadership Competency Assessment',
    type: 'Leadership',
    version: '1.5',
    status: 'active',
    description: 'Comprehensive leadership potential and competency evaluation',
    timeLimit: 30,
    questionCount: 50,
    questionsPerPage: 1,
    allowSkip: true,
    allowReview: true,
    randomizeQuestions: true,
    randomizeOptions: false,
    instructions: 'This assessment evaluates your leadership competencies across multiple dimensions. Consider your experiences in leadership roles when answering.',
    pillars: ['Strategic Thinking', 'Decision Making', 'Team Management', 'Communication'],
    bandThresholds: {
      'Exceptional': { min: 90, max: 100 },
      'Strong': { min: 75, max: 89 },
      'Developing': { min: 55, max: 74 },
      'Emerging': { min: 35, max: 54 },
      'Foundational': { min: 0, max: 34 }
    },
    createdAt: '2024-02-01T10:00:00Z',
    updatedAt: '2024-05-20T11:00:00Z'
  },
  {
    id: 'test-003',
    name: 'AOIO Assessment (Draft)',
    type: 'AOIO',
    version: '3.0-draft',
    status: 'draft',
    description: 'Updated AOIO with new question set',
    timeLimit: 30,
    questionCount: 45,
    questionsPerPage: 1,
    allowSkip: true,
    allowReview: true,
    randomizeQuestions: true,
    randomizeOptions: true,
    instructions: 'Draft version - not for production use',
    pillars: ['Alignment', 'Openness', 'Initiative', 'Ownership'],
    bandThresholds: {
      'Very High': { min: 85, max: 100 },
      'High': { min: 70, max: 84 },
      'Medium-High': { min: 55, max: 69 },
      'Medium': { min: 40, max: 54 },
      'Low': { min: 0, max: 39 }
    },
    createdAt: '2024-07-01T10:00:00Z',
    updatedAt: '2024-07-15T16:00:00Z'
  }
];

// ============================================
// DASHBOARD STATS (Computed)
// ============================================
export const getDashboardStats = () => {
  const activeWorkshops = workshopsData.filter(w => w.status === 'active').length;
  const pendingInvitations = invitationsData.filter(i => i.status === 'pending').length;
  const inProgressAssessments = attemptsData.filter(a => a.status === 'in_progress').length;
  const completedAttempts = attemptsData.filter(a => a.status === 'completed').length;
  const pendingReports = reportsData.filter(r => r.status === 'generated' && !r.releasedAt).length;
  const totalCandidates = candidatesData.filter(c => c.status === 'active').length;
  const totalClients = clientsData.filter(c => c.status === 'active').length;

  return {
    activeWorkshops,
    pendingInvitations,
    inProgressAssessments,
    completedAttempts,
    pendingReports,
    totalCandidates,
    totalClients
  };
};

// ============================================
// HELPER FUNCTIONS
// ============================================
export const getClientById = (clientId) => clientsData.find(c => c.id === clientId);
export const getCandidatesByClient = (clientId) => candidatesData.filter(c => c.clientId === clientId);
export const getWorkshopsByClient = (clientId) => workshopsData.filter(w => w.clientId === clientId);
export const getInvitationsByWorkshop = (workshopId) => invitationsData.filter(i => i.workshopId === workshopId);
export const getAttemptsByWorkshop = (workshopId) => attemptsData.filter(a => a.workshopId === workshopId);
export const getActivityByClient = (clientId) => activityData.filter(a => a.clientId === clientId);
export const getCandidateById = (candidateId) => candidatesData.find(c => c.id === candidateId);
export const getWorkshopById = (workshopId) => workshopsData.find(w => w.id === workshopId);
export const getAssessmentTypeById = (typeId) => assessmentTypes.find(t => t.id === typeId);
