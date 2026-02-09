export const clientsData = [
  {
    id: 'CLT001',
    name: 'TechCorp Solutions',
    primaryContact: 'Sarah Johnson',
    email: 'sarah.johnson@techcorp.com',
    phone: '+1 (555) 123-4567',
    status: 'active',
    createdAt: '2024-01-15',
    lastActivity: '2 hours ago',
    activeCandidatesCount: 24,
    assessmentsEnabled: ['Leadership', 'AOIO'],
    industry: 'Technology',
    size: 'Enterprise'
  },
  {
    id: 'CLT002',
    name: 'Global Finance Group',
    primaryContact: 'Michael Chen',
    email: 'michael.chen@globalfinance.com',
    phone: '+1 (555) 234-5678',
    status: 'active',
    createdAt: '2024-02-20',
    lastActivity: '1 day ago',
    activeCandidatesCount: 18,
    assessmentsEnabled: ['Leadership', 'AOIO', 'Redirects'],
    industry: 'Finance',
    size: 'Enterprise'
  },
  {
    id: 'CLT003',
    name: 'HealthPlus Medical',
    primaryContact: 'Dr. Emily Roberts',
    email: 'emily.roberts@healthplus.com',
    phone: '+1 (555) 345-6789',
    status: 'active',
    createdAt: '2024-03-10',
    lastActivity: '3 days ago',
    activeCandidatesCount: 12,
    assessmentsEnabled: ['AOIO'],
    industry: 'Healthcare',
    size: 'Mid-Market'
  },
  {
    id: 'CLT004',
    name: 'RetailMax Inc',
    primaryContact: 'James Wilson',
    email: 'james.wilson@retailmax.com',
    phone: '+1 (555) 456-7890',
    status: 'inactive',
    createdAt: '2023-11-05',
    lastActivity: '2 weeks ago',
    activeCandidatesCount: 8,
    assessmentsEnabled: ['Leadership'],
    industry: 'Retail',
    size: 'Mid-Market'
  },
  {
    id: 'CLT005',
    name: 'EduLearn Academy',
    primaryContact: 'Lisa Anderson',
    email: 'lisa.anderson@edulearn.com',
    phone: '+1 (555) 567-8901',
    status: 'active',
    createdAt: '2024-04-01',
    lastActivity: '5 hours ago',
    activeCandidatesCount: 35,
    assessmentsEnabled: ['Leadership', 'AOIO'],
    industry: 'Education',
    size: 'Mid-Market'
  }
];

export const candidatesData = [
  {
    id: 'CAND001',
    clientId: 'CLT001',
    name: 'John Smith',
    email: 'john.smith@techcorp.com',
    employeeId: 'EMP-2024-001',
    department: 'Engineering',
    role: 'Senior Manager',
    status: 'completed',
    lastEmailSent: '2024-01-20',
    invitedAt: '2024-01-20',
    startedAt: '2024-01-21',
    completedAt: '2024-01-22'
  },
  {
    id: 'CAND002',
    clientId: 'CLT001',
    name: 'Emma Davis',
    email: 'emma.davis@techcorp.com',
    employeeId: 'EMP-2024-002',
    department: 'Product',
    role: 'Product Manager',
    status: 'in_progress',
    lastEmailSent: '2024-01-25',
    invitedAt: '2024-01-25',
    startedAt: '2024-01-26',
    completedAt: null
  },
  {
    id: 'CAND003',
    clientId: 'CLT001',
    name: 'Robert Martinez',
    email: 'robert.martinez@techcorp.com',
    employeeId: 'EMP-2024-003',
    department: 'Sales',
    role: 'Sales Director',
    status: 'invited',
    lastEmailSent: '2024-01-28',
    invitedAt: '2024-01-28',
    startedAt: null,
    completedAt: null
  },
  {
    id: 'CAND004',
    clientId: 'CLT001',
    name: 'Sophia Lee',
    email: 'sophia.lee@techcorp.com',
    employeeId: 'EMP-2024-004',
    department: 'Engineering',
    role: 'Team Lead',
    status: 'not_invited',
    lastEmailSent: null,
    invitedAt: null,
    startedAt: null,
    completedAt: null
  },
  {
    id: 'CAND005',
    clientId: 'CLT002',
    name: 'David Kim',
    email: 'david.kim@globalfinance.com',
    employeeId: 'GF-2024-101',
    department: 'Operations',
    role: 'VP Operations',
    status: 'completed',
    lastEmailSent: '2024-02-22',
    invitedAt: '2024-02-22',
    startedAt: '2024-02-23',
    completedAt: '2024-02-24'
  },
  {
    id: 'CAND006',
    clientId: 'CLT002',
    name: 'Jennifer Wang',
    email: 'jennifer.wang@globalfinance.com',
    employeeId: 'GF-2024-102',
    department: 'Finance',
    role: 'Finance Manager',
    status: 'in_progress',
    lastEmailSent: '2024-02-25',
    invitedAt: '2024-02-25',
    startedAt: '2024-02-26',
    completedAt: null
  }
];

export const invitationsData = [
  {
    id: 'INV001',
    clientId: 'CLT001',
    candidateId: 'CAND001',
    assessmentType: 'AOIO',
    code: 'AOIO-TCS-001',
    link: 'https://seal-assessments.com/assess/AOIO-TCS-001',
    emailStatus: 'completed',
    sentAt: '2024-01-20T10:00:00Z',
    deliveredAt: '2024-01-20T10:01:00Z',
    openedAt: '2024-01-21T09:15:00Z',
    startedAt: '2024-01-21T09:30:00Z',
    completedAt: '2024-01-22T14:45:00Z',
    expiryDate: '2024-02-20',
    attempts: 1,
    status: 'completed'
  },
  {
    id: 'INV002',
    clientId: 'CLT001',
    candidateId: 'CAND002',
    assessmentType: 'Leadership',
    code: 'LEAD-TCS-002',
    link: 'https://seal-assessments.com/assess/LEAD-TCS-002',
    emailStatus: 'started',
    sentAt: '2024-01-25T14:00:00Z',
    deliveredAt: '2024-01-25T14:01:00Z',
    openedAt: '2024-01-26T08:30:00Z',
    startedAt: '2024-01-26T08:45:00Z',
    completedAt: null,
    expiryDate: '2024-02-25',
    attempts: 1,
    status: 'started'
  },
  {
    id: 'INV003',
    clientId: 'CLT001',
    candidateId: 'CAND003',
    assessmentType: 'AOIO',
    code: 'AOIO-TCS-003',
    link: 'https://seal-assessments.com/assess/AOIO-TCS-003',
    emailStatus: 'opened',
    sentAt: '2024-01-28T09:00:00Z',
    deliveredAt: '2024-01-28T09:01:00Z',
    openedAt: '2024-01-28T15:20:00Z',
    startedAt: null,
    completedAt: null,
    expiryDate: '2024-02-28',
    attempts: 1,
    status: 'opened'
  },
  {
    id: 'INV004',
    clientId: 'CLT002',
    candidateId: 'CAND005',
    assessmentType: 'Leadership',
    code: 'LEAD-GFG-001',
    link: 'https://seal-assessments.com/assess/LEAD-GFG-001',
    emailStatus: 'completed',
    sentAt: '2024-02-22T11:00:00Z',
    deliveredAt: '2024-02-22T11:01:00Z',
    openedAt: '2024-02-23T10:00:00Z',
    startedAt: '2024-02-23T10:15:00Z',
    completedAt: '2024-02-24T16:30:00Z',
    expiryDate: '2024-03-22',
    attempts: 1,
    status: 'completed'
  }
];

export const attemptsData = [
  {
    id: 'ATT001',
    invitationId: 'INV001',
    clientId: 'CLT001',
    candidateId: 'CAND001',
    assessmentType: 'AOIO',
    assessmentVersion: 'v1.0',
    startedAt: '2024-01-21T09:30:00Z',
    completedAt: '2024-01-22T14:45:00Z',
    status: 'completed',
    overallScore: 85,
    overallBand: 'High',
    pillarScores: {
      alignment: { score: 88, band: 'High' },
      openness: { score: 82, band: 'High' },
      initiative: { score: 90, band: 'Very High' },
      ownership: { score: 80, band: 'High' }
    },
    responses: [
      { questionId: 1, response: 'Strongly Agree', score: 5, pillar: 'Alignment' },
      { questionId: 2, response: 'Agree', score: 4, pillar: 'Openness' },
      { questionId: 3, response: 'Strongly Agree', score: 5, pillar: 'Initiative' },
      { questionId: 4, response: 'Agree', score: 4, pillar: 'Ownership' }
    ]
  },
  {
    id: 'ATT002',
    invitationId: 'INV004',
    clientId: 'CLT002',
    candidateId: 'CAND005',
    assessmentType: 'Leadership',
    assessmentVersion: 'v2.3',
    startedAt: '2024-02-23T10:15:00Z',
    completedAt: '2024-02-24T16:30:00Z',
    status: 'completed',
    overallScore: 78,
    overallBand: 'Medium-High',
    pillarScores: {
      strategicThinking: { score: 82, band: 'High' },
      decisionMaking: { score: 75, band: 'Medium-High' },
      teamManagement: { score: 80, band: 'High' },
      communication: { score: 76, band: 'Medium-High' }
    },
    responses: []
  }
];

export const reportsData = [
  {
    id: 'REP001',
    attemptId: 'ATT001',
    clientId: 'CLT001',
    candidateId: 'CAND001',
    assessmentType: 'AOIO',
    templateVersion: 'v1.2',
    generatedAt: '2024-01-22T15:00:00Z',
    pdfUrl: '/reports/rep001.pdf',
    status: 'generated',
    sections: {
      executiveSummary: 'John demonstrates strong alignment with organizational goals and shows exceptional initiative in driving projects forward...',
      strengths: ['High initiative and proactive approach', 'Strong ownership mindset', 'Good team alignment'],
      watchOuts: ['May benefit from more structured planning', 'Consider balancing speed with thoroughness'],
      recommendations: [
        'Continue leveraging initiative in strategic projects',
        'Develop more formal project planning frameworks',
        'Consider mentoring others on ownership mindset'
      ]
    }
  },
  {
    id: 'REP002',
    attemptId: 'ATT002',
    clientId: 'CLT002',
    candidateId: 'CAND005',
    assessmentType: 'Leadership',
    templateVersion: 'v2.1',
    generatedAt: '2024-02-24T17:00:00Z',
    pdfUrl: '/reports/rep002.pdf',
    status: 'generated',
    sections: {
      executiveSummary: 'David shows strong strategic thinking capabilities and effective team management skills...',
      strengths: ['Strategic vision and planning', 'Effective team leadership', 'Clear communication style'],
      watchOuts: ['Decision-making under pressure could be strengthened', 'May benefit from more diverse stakeholder engagement'],
      recommendations: [
        'Practice decision-making in high-pressure scenarios',
        'Expand stakeholder communication strategies',
        'Continue developing strategic planning skills'
      ]
    }
  }
];

export const activityData = [
  {
    id: 'ACT001',
    clientId: 'CLT001',
    type: 'invitation_sent',
    description: 'Sent AOIO assessment invitation to John Smith',
    timestamp: '2024-01-20T10:00:00Z',
    metadata: { candidateName: 'John Smith', assessmentType: 'AOIO' }
  },
  {
    id: 'ACT002',
    clientId: 'CLT001',
    type: 'assessment_completed',
    description: 'John Smith completed AOIO assessment',
    timestamp: '2024-01-22T14:45:00Z',
    metadata: { candidateName: 'John Smith', assessmentType: 'AOIO', score: 85 }
  },
  {
    id: 'ACT003',
    clientId: 'CLT001',
    type: 'report_generated',
    description: 'Management report generated for John Smith',
    timestamp: '2024-01-22T15:00:00Z',
    metadata: { candidateName: 'John Smith', reportId: 'REP001' }
  },
  {
    id: 'ACT004',
    clientId: 'CLT001',
    type: 'candidate_added',
    description: 'Added new candidate: Sophia Lee',
    timestamp: '2024-01-28T08:00:00Z',
    metadata: { candidateName: 'Sophia Lee' }
  },
  {
    id: 'ACT005',
    clientId: 'CLT002',
    type: 'invitation_sent',
    description: 'Sent Leadership assessment invitation to David Kim',
    timestamp: '2024-02-22T11:00:00Z',
    metadata: { candidateName: 'David Kim', assessmentType: 'Leadership' }
  }
];
