// Test Management Mock Data
// Defines test configurations, questions, and scoring rules

import { aoioQuestions } from './m3mData';

// ============================================
// TEST STATUS LIFECYCLE
// ============================================
export const TEST_STATUSES = {
  DRAFT: 'draft',
  COMPLETED: 'completed',
  ACTIVE: 'active',
  INACTIVE: 'inactive'
};

export const STATUS_CONFIG = {
  draft: {
    label: 'Draft',
    color: '#f59e0b',
    bgColor: '#fef3c7',
    description: 'Being built',
    canEdit: true,
    canActivate: false,
    canDeactivate: false
  },
  completed: {
    label: 'Completed',
    color: '#3b82f6',
    bgColor: '#dbeafe',
    description: 'Configured & validated',
    canEdit: true,
    canActivate: true,
    canDeactivate: false
  },
  active: {
    label: 'Active',
    color: '#22c55e',
    bgColor: '#dcfce7',
    description: 'Live & assignable',
    canEdit: false,
    canActivate: false,
    canDeactivate: true
  },
  inactive: {
    label: 'Inactive',
    color: '#6b7280',
    bgColor: '#f3f4f6',
    description: 'Retired',
    canEdit: false,
    canActivate: true,
    canDeactivate: false
  }
};

// ============================================
// PILLAR OPTIONS
// ============================================
export const PILLARS = [
  { id: 'alignment', name: 'Alignment', code: 'A' },
  { id: 'openness', name: 'Openness', code: 'O' },
  { id: 'initiative', name: 'Initiative', code: 'I' },
  { id: 'ownership', name: 'Ownership', code: 'OW' }
];

// ============================================
// LIKERT SCALE OPTIONS
// ============================================
export const LIKERT_SCALE = [
  { value: 0, label: 'Never', reversedScore: 3 },
  { value: 1, label: 'Rarely', reversedScore: 2 },
  { value: 2, label: 'Sometimes', reversedScore: 1 },
  { value: 3, label: 'Always', reversedScore: 0 }
];

// ============================================
// BEHAVIORAL BANDS
// ============================================
export const BEHAVIORAL_BANDS = {
  hostile: {
    id: 'hostile',
    label: 'Hostile',
    minScore: 0,
    maxScore: 5,
    color: '#dc2626',
    bgColor: '#fef2f2'
  },
  passive: {
    id: 'passive',
    label: 'Passive',
    minScore: 6,
    maxScore: 10,
    color: '#f59e0b',
    bgColor: '#fffbeb'
  },
  participative: {
    id: 'participative',
    label: 'Participative',
    minScore: 11,
    maxScore: 15,
    color: '#3b82f6',
    bgColor: '#eff6ff'
  },
  collaborative: {
    id: 'collaborative',
    label: 'Collaborative',
    minScore: 16,
    maxScore: 18,
    color: '#22c55e',
    bgColor: '#f0fdf4'
  }
};

// ============================================
// MOCK TESTS DATA
// ============================================
export const testsData = [
  {
    id: 'test-aoio-v1',
    name: 'AOIO Assessment',
    type: 'AOIO',
    description: 'Alignment, Openness, Initiative, Ownership - Measures behavioral alignment across four key organizational pillars.',
    status: 'active',
    version: '1.0',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-06-01T14:30:00Z',
    createdBy: 'admin',
    
    // Basic Settings
    settings: {
      timeLimit: { hours: 0, minutes: 25 },
      userAccessDuration: 7, // days
      questionsPerPage: 1,
      allowSkip: true,
      allowReview: true,
      randomizeQuestions: false,
      randomizeOptions: false,
      
      // Security Rules (SEAL requirement)
      disableCopy: true,
      disablePaste: true,
      disableRightClick: true,
      disablePrint: true
    },
    
    // Questions
    questions: aoioQuestions.map((q, idx) => ({
      ...q,
      order: idx + 1,
      isDeleted: false
    })),
    questionCount: 24,
    
    // Scoring Configuration
    scoring: {
      likertScale: LIKERT_SCALE,
      maxScorePerQuestion: 3,
      pillars: PILLARS.map(p => ({
        ...p,
        questionCount: 6,
        maxScore: 18
      })),
      bands: BEHAVIORAL_BANDS,
      
      // Interpretations per pillar per band
      interpretations: {
        alignment: {
          hostile: 'Lot of complaints, cribs, nothing works here, I told you so, nothing will work. Ignore others, be rude, deliberately insult others.',
          passive: 'Do only as much to keep your job secured. Go with majority. Agree in public and crib in private. CYA (Save yourself) trait.',
          participative: 'Your score suggests that you are a good individual \'contributor\'. You generally complete your targets and are fairly aligned with the Organizational Goals. But you lack the urge to explore an opportunity of being more effective and to reach the next level.',
          collaborative: 'Great! You are well aligned with organizational goals and actively contribute to achieving them. You help others understand and align with the vision.'
        },
        openness: {
          hostile: 'You may have significant barriers to receiving feedback and considering others\' viewpoints. This can limit growth and damage relationships.',
          passive: 'You may be selectively open to feedback or ideas, particularly when they align with your existing views.',
          participative: 'You display openness of ideas, viewpoints and opinions when asked to do so, or when it serves your purpose. You may get defensive and unwilling to share information and ideas if they are not aligned with your personal objectives.',
          collaborative: 'Excellent openness to feedback, new ideas, and diverse perspectives. You create an environment where others feel comfortable sharing.'
        },
        initiative: {
          hostile: 'You may not grow in your organization if you do not address this area. Reflect and make a note of the opportunities that you could have taken initiative but did not.',
          passive: 'You may seem to be taking initiatives in either certain \'areas\' or at certain \'times\'. Be conscious of this and explore the reasons for the same.',
          participative: 'You are good at your work and contribute to the organization but lack the drive to go beyond your immediate responsibilities.',
          collaborative: 'Great! You consistently take initiative, identify opportunities, and drive positive change. You inspire others to take action.'
        },
        ownership: {
          hostile: 'Your growth in the organization may be affected immensely if immediate attention is not focused towards developing your ownership skills.',
          passive: 'You may be demonstrating ownership in tasks at hand but unable to drive the sense of ownership till the execution of the tasks.',
          participative: 'Ownership reflects that you are ready to take up challenges and come through with them. It is one of the most important skill that makes a successful leader.',
          collaborative: 'Great! You are taking claim of work around you and delivering. You can speak to the management and take up more tasks and own them.'
        }
      },
      
      // Recommended actions per pillar per band
      recommendations: {
        alignment: {
          hostile: ['Seek feedback from trusted colleagues', 'Schedule regular check-ins with your manager', 'Reflect on how your work contributes to the bigger picture'],
          passive: ['Find opportunities to utilize your talents beyond immediate scope', 'Work towards being more effective', 'Identify steps to reach the next level'],
          participative: ['Contribute to cross-functional projects', 'Share your understanding of organizational goals', 'Take initiative in aligning team activities'],
          collaborative: ['Mentor others in understanding organizational alignment', 'Lead by example', 'Continue to reinforce alignment behaviors']
        },
        openness: {
          hostile: ['Start by actively listening without interrupting', 'Ask for specific feedback', 'Practice considering alternative viewpoints'],
          passive: ['Build transparency into processes', 'Learn to accept different opinions', 'Inculcate habits that help you build relationships'],
          participative: ['Empower team members while displaying trust', 'Seek feedback proactively', 'Create safe spaces for others to share ideas'],
          collaborative: ['Continue modeling openness', 'Help others develop openness skills', 'Leverage openness to drive innovation']
        },
        initiative: {
          hostile: ['Identify one small area to take initiative this week', 'Volunteer for a new project', 'Share your ideas in team meetings'],
          passive: ['Be the first to volunteer for tough projects', 'Deal with problems immediately', 'Look beyond your key deliverables'],
          participative: ['Identify opportunities for additional responsibilities', 'Propose new ideas or improvements', 'Take calculated risks'],
          collaborative: ['Lead initiatives that benefit the organization', 'Mentor others to develop initiative', 'Continue identifying opportunities']
        },
        ownership: {
          hostile: ['Start with small tasks and commit to seeing them through', 'Take responsibility for outcomes', 'Avoid blaming others'],
          passive: ['Study your pattern and understand deviations', 'Make a plan to follow through', 'Set targets for yourself'],
          participative: ['Take claim of work around you and deliver', 'Speak to management about more tasks', 'Lead by example'],
          collaborative: ['Drive ownership culture in your team', 'Take on challenging projects', 'Help others develop ownership mindset']
        }
      },
      
      escapeVelocity: {
        enabled: true,
        threshold: 60, // percentage
        description: 'Minimum overall score percentage to be considered for leadership roles'
      }
    },
    
    // Validation status
    isValidated: true,
    validationErrors: []
  },
  {
    id: 'test-leadership-v1',
    name: 'Leadership Competency Assessment',
    type: 'Leadership',
    description: 'Evaluates leadership potential and competencies across strategic thinking, team management, and decision making.',
    status: 'active',
    version: '1.0',
    createdAt: '2024-02-01T10:00:00Z',
    updatedAt: '2024-05-15T09:00:00Z',
    createdBy: 'admin',
    
    settings: {
      timeLimit: { hours: 0, minutes: 30 },
      userAccessDuration: 7,
      questionsPerPage: 1,
      allowSkip: true,
      allowReview: true,
      randomizeQuestions: false,
      randomizeOptions: false,
      disableCopy: true,
      disablePaste: true,
      disableRightClick: true,
      disablePrint: true
    },
    
    questions: [
      { id: 'lead-q1', number: 1, text: 'I set clear goals and expectations for my team.', pillar: 'strategic', isReversed: false, order: 1, isDeleted: false },
      { id: 'lead-q2', number: 2, text: 'I encourage team members to share their ideas freely.', pillar: 'collaboration', isReversed: false, order: 2, isDeleted: false },
      { id: 'lead-q3', number: 3, text: 'I make decisions quickly even with incomplete information.', pillar: 'decision', isReversed: false, order: 3, isDeleted: false },
      { id: 'lead-q4', number: 4, text: 'I provide regular feedback to help team members grow.', pillar: 'development', isReversed: false, order: 4, isDeleted: false },
      { id: 'lead-q5', number: 5, text: 'I struggle to delegate tasks effectively.', pillar: 'delegation', isReversed: true, order: 5, isDeleted: false }
    ],
    questionCount: 5,
    
    scoring: {
      likertScale: LIKERT_SCALE,
      maxScorePerQuestion: 3,
      pillars: [
        { id: 'strategic', name: 'Strategic Thinking', code: 'ST', questionCount: 1, maxScore: 3 },
        { id: 'collaboration', name: 'Collaboration', code: 'CO', questionCount: 1, maxScore: 3 },
        { id: 'decision', name: 'Decision Making', code: 'DM', questionCount: 1, maxScore: 3 },
        { id: 'development', name: 'Team Development', code: 'TD', questionCount: 1, maxScore: 3 },
        { id: 'delegation', name: 'Delegation', code: 'DE', questionCount: 1, maxScore: 3 }
      ],
      bands: BEHAVIORAL_BANDS,
      interpretations: {},
      recommendations: {},
      escapeVelocity: { enabled: false }
    },
    
    isValidated: true,
    validationErrors: []
  },
  {
    id: 'test-aoio-v2-draft',
    name: 'AOIO Assessment v2',
    type: 'AOIO',
    description: 'Updated version with enhanced questions and improved scoring algorithm.',
    status: 'draft',
    version: '2.0',
    createdAt: '2024-06-01T10:00:00Z',
    updatedAt: '2024-06-10T16:00:00Z',
    createdBy: 'admin',
    
    settings: {
      timeLimit: { hours: 0, minutes: 30 },
      userAccessDuration: 14,
      questionsPerPage: 1,
      allowSkip: false,
      allowReview: true,
      randomizeQuestions: true,
      randomizeOptions: false,
      disableCopy: true,
      disablePaste: true,
      disableRightClick: true,
      disablePrint: true
    },
    
    questions: [
      // ALIGNMENT (6 questions)
      { id: 'aoio-q1', number: 1, text: "I understand how my team's performance/goals align with the organization's vision and mission.", pillar: 'alignment', isReversed: false, order: 1, isDeleted: false },
      { id: 'aoio-q5', number: 2, text: "I ensure my team members receive constructive feedback regularly for their work.", pillar: 'alignment', isReversed: false, order: 2, isDeleted: false },
      { id: 'aoio-q9', number: 3, text: "Sometimes I find it difficult to map my team's targets to the management's strategies.", pillar: 'alignment', isReversed: true, order: 3, isDeleted: false },
      { id: 'aoio-q13', number: 4, text: "I tend to be the best in my area of competency.", pillar: 'alignment', isReversed: false, order: 4, isDeleted: false },
      { id: 'aoio-q17', number: 5, text: "I rarely appreciate my subordinates to ensure that they don't become overconfident.", pillar: 'alignment', isReversed: true, order: 5, isDeleted: false },
      { id: 'aoio-q21', number: 6, text: "I rarely share my dissatisfaction with my subordinates and colleagues if a task has not been done as per my expectation.", pillar: 'alignment', isReversed: true, order: 6, isDeleted: false },
      
      // OPENNESS (6 questions)
      { id: 'aoio-q2', number: 7, text: "I appreciate the feedback of my team members on my behaviour and way of working.", pillar: 'openness', isReversed: false, order: 7, isDeleted: false },
      { id: 'aoio-q6', number: 8, text: "When someone shares inputs about my behaviour, I have a tendency to ignore the conversation.", pillar: 'openness', isReversed: true, order: 8, isDeleted: false },
      { id: 'aoio-q10', number: 9, text: "I feel hesitant in trying new ideas/methods suggested by others.", pillar: 'openness', isReversed: true, order: 9, isDeleted: false },
      { id: 'aoio-q14', number: 10, text: "I value cooperation over competition.", pillar: 'openness', isReversed: false, order: 10, isDeleted: false },
      { id: 'aoio-q18', number: 11, text: "I pay attention to other's opinion about me and accept valid advice.", pillar: 'openness', isReversed: false, order: 11, isDeleted: false },
      { id: 'aoio-q22', number: 12, text: "I always try to learn from my failures.", pillar: 'openness', isReversed: false, order: 12, isDeleted: false },
      
      // INITIATIVE (6 questions)
      { id: 'aoio-q3', number: 13, text: "I am always prepared with alternative methods to execute and achieve the team's goal in case of unexpected situations.", pillar: 'initiative', isReversed: false, order: 13, isDeleted: false },
      { id: 'aoio-q7', number: 14, text: "Where others see problems, I see opportunities.", pillar: 'initiative', isReversed: false, order: 14, isDeleted: false },
      { id: 'aoio-q11', number: 15, text: "I frequently find myself looking for new opportunities to grow as a person.", pillar: 'initiative', isReversed: false, order: 15, isDeleted: false },
      { id: 'aoio-q15', number: 16, text: "I take up easier projects to be able to deliver outstanding results.", pillar: 'initiative', isReversed: true, order: 16, isDeleted: false },
      { id: 'aoio-q19', number: 17, text: "For me, what counts is action.", pillar: 'initiative', isReversed: false, order: 17, isDeleted: false },
      { id: 'aoio-q23', number: 18, text: "I wait for others to lead the way.", pillar: 'initiative', isReversed: true, order: 18, isDeleted: false },
      
      // OWNERSHIP (6 questions)
      { id: 'aoio-q4', number: 19, text: "When I take up a project I am confident, I will carry it out successfully.", pillar: 'ownership', isReversed: false, order: 19, isDeleted: false },
      { id: 'aoio-q8', number: 20, text: "I always try to take calculated risks.", pillar: 'ownership', isReversed: false, order: 20, isDeleted: false },
      { id: 'aoio-q12', number: 21, text: "No matter what we do, the outcome doesn't depend on us.", pillar: 'ownership', isReversed: true, order: 21, isDeleted: false },
      { id: 'aoio-q16', number: 22, text: "I have a tendency to postpone difficult tasks until later.", pillar: 'ownership', isReversed: true, order: 22, isDeleted: false },
      { id: 'aoio-q20', number: 23, text: "While working on a project, I display energy and enthusiasm to ensure my team is focused towards project success.", pillar: 'ownership', isReversed: false, order: 23, isDeleted: false },
      { id: 'aoio-q24', number: 24, text: "When a new project comes in, I automatically take charge.", pillar: 'ownership', isReversed: false, order: 24, isDeleted: false }
    ],
    questionCount: 24,
    
    scoring: {
      likertScale: LIKERT_SCALE,
      maxScorePerQuestion: 3,
      pillars: PILLARS.map(p => ({ ...p, questionCount: 6, maxScore: 18 })),
      bands: BEHAVIORAL_BANDS,
      interpretations: {},
      recommendations: {},
      escapeVelocity: { enabled: true, threshold: 60 }
    },
    
    isValidated: false,
    validationErrors: []
  }
];

// ============================================
// LOCALSTORAGE PERSISTENCE
// ============================================
const STORAGE_KEY = 'seal_tests_data';
const DATA_VERSION = '2.1'; // Increment this to force refresh localStorage

// Initialize localStorage with default data if not present or outdated
const initializeStorage = () => {
  const storedVersion = localStorage.getItem(STORAGE_KEY + '_version');
  if (storedVersion !== DATA_VERSION) {
    // Reset to new default data
    localStorage.setItem(STORAGE_KEY, JSON.stringify(testsData));
    localStorage.setItem(STORAGE_KEY + '_version', DATA_VERSION);
  }
};

// Get all tests from localStorage (or default data)
export const getAllTests = () => {
  initializeStorage();
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : testsData;
};

// Save all tests to localStorage
const saveAllTests = (tests) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tests));
};

// ============================================
// HELPER FUNCTIONS
// ============================================
export const getTestById = (testId) => {
  const tests = getAllTests();
  return tests.find(t => t.id === testId) || null;
};

export const getTestsByStatus = (status) => {
  const tests = getAllTests();
  return tests.filter(t => t.status === status);
};

export const getActiveTests = () => {
  const tests = getAllTests();
  return tests.filter(t => t.status === 'active');
};

// Update a specific test and persist to localStorage
export const updateTest = (testId, updates) => {
  const tests = getAllTests();
  const index = tests.findIndex(t => t.id === testId);
  if (index !== -1) {
    tests[index] = {
      ...tests[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    saveAllTests(tests);
    return tests[index];
  }
  return null;
};

// Update test status
export const updateTestStatus = (testId, newStatus) => {
  return updateTest(testId, { status: newStatus });
};

// Reset to default data (for testing)
export const resetTestsData = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(testsData));
  return testsData;
};

export const validateTest = (test) => {
  const errors = [];
  
  if (!test.name?.trim()) {
    errors.push('Test name is required');
  }
  
  if (!test.questions || test.questions.length === 0) {
    errors.push('At least one question is required');
  }
  
  if (!test.settings?.timeLimit) {
    errors.push('Time limit is required');
  }
  
  const activeQuestions = test.questions?.filter(q => !q.isDeleted) || [];
  if (activeQuestions.length < 5) {
    errors.push('Minimum 5 questions required');
  }
  
  // Check if all pillars have questions (for AOIO type)
  if (test.type === 'AOIO') {
    const pillarCounts = {};
    activeQuestions.forEach(q => {
      pillarCounts[q.pillar] = (pillarCounts[q.pillar] || 0) + 1;
    });
    
    PILLARS.forEach(p => {
      if (!pillarCounts[p.id] || pillarCounts[p.id] === 0) {
        errors.push(`No questions for pillar: ${p.name}`);
      }
    });
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

export const canTransitionTo = (currentStatus, targetStatus) => {
  const transitions = {
    draft: ['completed'],
    completed: ['active', 'draft'],
    active: ['inactive'],
    inactive: ['active']
  };
  
  return transitions[currentStatus]?.includes(targetStatus) || false;
};
