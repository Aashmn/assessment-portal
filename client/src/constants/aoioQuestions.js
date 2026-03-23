// AOIO Assessment Questions and Mock Data
// Each question is mapped to a pillar (A=Alignment, O=Openness, I=Initiative, OW=Ownership)
// Questions with isReversed=true use reverse scoring (3 - score)

export const ASSESSMENT_METADATA = {
  title: "AOIO Behavioral Assessment",
  totalQuestions: 24,
  timeLimitMinutes: 30,
  maxScorePerPillar: 18,
  maxTotalScore: 72
};

export const MOCK_ACCESS_KEYS = [
  "AOIO-2024-DEMO",
  "TEST-KEY-123",
  "DEMO-ACCESS-2024",
  "MVP-SHOWCASE-KEY"
];

// Likert scale 0-3 for proper scoring
const LIKERT_OPTIONS = [
  { value: 0, label: "Never" },
  { value: 1, label: "Rarely" },
  { value: 2, label: "Sometimes" },
  { value: 3, label: "Always" }
];

// Scoring bands per pillar (max 18 per pillar = 6 questions × 3)
export const PILLAR_BANDS = {
  hostile: { min: 0, max: 5, label: 'Hostile', color: '#dc2626', bgColor: '#fef2f2' },
  passive: { min: 6, max: 10, label: 'Passive', color: '#f59e0b', bgColor: '#fffbeb' },
  participative: { min: 11, max: 15, label: 'Participative', color: '#3b82f6', bgColor: '#eff6ff' },
  collaborative: { min: 16, max: 18, label: 'Collaborative', color: '#22c55e', bgColor: '#f0fdf4' }
};

// Interpretations for each pillar and band
export const INTERPRETATIONS = {
  alignment: {
    hostile: 'You may be struggling to connect your work with organizational goals. Consider seeking clarity on how your role contributes to the bigger picture.',
    passive: 'You show some alignment but could benefit from more actively connecting your work to strategic objectives.',
    participative: 'You are a good individual contributor and generally complete your targets. You are fairly aligned with organizational goals but could explore being more effective.',
    collaborative: 'Great! You are well aligned with organizational goals and actively contribute to achieving them. You help others understand and align with the vision.'
  },
  openness: {
    hostile: 'You may have barriers to receiving feedback and considering others\' viewpoints. This can limit growth and damage relationships.',
    passive: 'You may be selectively open to feedback or ideas, particularly when they align with your existing views.',
    participative: 'You display openness to ideas and opinions when asked. You may get defensive if feedback doesn\'t align with your personal objectives.',
    collaborative: 'Excellent openness to feedback, new ideas, and diverse perspectives. You create an environment where others feel comfortable sharing.'
  },
  initiative: {
    hostile: 'You may need to address this area for growth. Reflect on opportunities where you could have taken initiative but did not.',
    passive: 'You take initiatives in certain areas or at certain times. Be conscious of this pattern and explore reasons for inconsistency.',
    participative: 'You are good at your work and contribute to the organization but lack the drive to go beyond your immediate responsibilities.',
    collaborative: 'Great! You consistently take initiative, identify opportunities, and drive positive change. You inspire others to take action.'
  },
  ownership: {
    hostile: 'Your growth may be affected if immediate attention is not focused on developing your ownership skills.',
    passive: 'You demonstrate ownership in tasks at hand but may struggle to drive ownership through to completion.',
    participative: 'Ownership reflects readiness to take up challenges. You show potential but could take more claim of work around you.',
    collaborative: 'Great! You take claim of work around you and deliver. You can speak to management and take up more tasks with full ownership.'
  }
};

// Recommended actions for each pillar and band
export const RECOMMENDED_ACTIONS = {
  alignment: {
    hostile: ['Seek feedback from trusted colleagues on how to better align with organizational goals', 'Schedule regular check-ins with your manager to understand strategic priorities'],
    passive: ['Find opportunities to utilize your talents beyond your immediate scope', 'Work on being more effective', 'Identify steps needed to reach the next level'],
    participative: ['Contribute to cross-functional projects', 'Share your understanding of organizational goals with team members'],
    collaborative: ['Mentor others in understanding organizational alignment', 'Lead by example in communicating vision and goals']
  },
  openness: {
    hostile: ['Start by actively listening without interrupting', 'Ask for specific feedback and thank people for sharing'],
    passive: ['Build transparency into processes at your level', 'Learn to accept different opinions and views'],
    participative: ['Empower your team members while displaying trust', 'Seek feedback proactively, not just when required'],
    collaborative: ['Continue modeling openness for your team', 'Help others develop their openness skills']
  },
  initiative: {
    hostile: ['Identify one small area where you can take initiative this week', 'Volunteer for a new project or task force'],
    passive: ['Be the first to volunteer for tough projects', 'Deal with problems immediately; take action and be decisive'],
    participative: ['Take on additional responsibilities', 'Propose new ideas or improvements to existing processes'],
    collaborative: ['Lead initiatives that benefit the broader organization', 'Mentor others to develop initiative-taking abilities']
  },
  ownership: {
    hostile: ['Start with small tasks and commit to seeing them through', 'Take responsibility for outcomes, both positive and negative'],
    passive: ['Study your pattern and understand where you get deviated', 'Make a plan to follow through with projects'],
    participative: ['Take claim of work around you and deliver', 'Speak to management and take up more tasks'],
    collaborative: ['Drive ownership culture in your team', 'Take on challenging projects that stretch your capabilities']
  }
};

// Helper function to get band from score
export const getBandFromScore = (score) => {
  if (score <= 5) return 'hostile';
  if (score <= 10) return 'passive';
  if (score <= 15) return 'participative';
  return 'collaborative';
};

// Helper function to get band info
export const getBandInfo = (score) => {
  const bandKey = getBandFromScore(score);
  return PILLAR_BANDS[bandKey];
};

// 24 AOIO Questions with pillar mapping and reverse scoring
// Order: A-O-I-OW pattern (questions 1,5,9,13,17,21 = Alignment, etc.)
export const QUESTIONS = [
  {
    id: "q1",
    type: "likert",
    text: "I understand how my team's performance/goals align with the organization's vision and mission.",
    pillar: "alignment",
    isReversed: false,
    options: LIKERT_OPTIONS
  },
  {
    id: "q2",
    type: "likert",
    text: "I appreciate the feedback of my team members on my behaviour and way of working.",
    pillar: "openness",
    isReversed: false,
    options: LIKERT_OPTIONS
  },
  {
    id: "q3",
    type: "likert",
    text: "I am always prepared with alternative methods and plans to achieve the team's goal in case of unexpected situations.",
    pillar: "initiative",
    isReversed: false,
    options: LIKERT_OPTIONS
  },
  {
    id: "q4",
    type: "likert",
    text: "When I take up a project, I am confident I will carry it out successfully.",
    pillar: "ownership",
    isReversed: false,
    options: LIKERT_OPTIONS
  },
  {
    id: "q5",
    type: "likert",
    text: "I ensure my team members receive constructive feedback regularly for their work.",
    pillar: "alignment",
    isReversed: false,
    options: LIKERT_OPTIONS
  },
  {
    id: "q6",
    type: "likert",
    text: "When someone shares inputs about my behaviour, I have a tendency to ignore the conversation.",
    pillar: "openness",
    isReversed: true,
    options: LIKERT_OPTIONS
  },
  {
    id: "q7",
    type: "likert",
    text: "Where others see problems, I see opportunities.",
    pillar: "initiative",
    isReversed: false,
    options: LIKERT_OPTIONS
  },
  {
    id: "q8",
    type: "likert",
    text: "I always try to take calculated risks.",
    pillar: "ownership",
    isReversed: false,
    options: LIKERT_OPTIONS
  },
  {
    id: "q9",
    type: "likert",
    text: "Sometimes I find it difficult to map my team's targets to the management's strategies.",
    pillar: "alignment",
    isReversed: true,
    options: LIKERT_OPTIONS
  },
  {
    id: "q10",
    type: "likert",
    text: "I feel hesitant in trying new ideas/methods suggested by others.",
    pillar: "openness",
    isReversed: true,
    options: LIKERT_OPTIONS
  },
  {
    id: "q11",
    type: "likert",
    text: "I frequently find myself looking for new opportunities to grow as a person.",
    pillar: "initiative",
    isReversed: false,
    options: LIKERT_OPTIONS
  },
  {
    id: "q12",
    type: "likert",
    text: "No matter what we do, the outcome doesn't depend on us.",
    pillar: "ownership",
    isReversed: true,
    options: LIKERT_OPTIONS
  },
  {
    id: "q13",
    type: "likert",
    text: "I tend to be the best in my area of competency.",
    pillar: "alignment",
    isReversed: false,
    options: LIKERT_OPTIONS
  },
  {
    id: "q14",
    type: "likert",
    text: "I value cooperation over competition.",
    pillar: "openness",
    isReversed: false,
    options: LIKERT_OPTIONS
  },
  {
    id: "q15",
    type: "likert",
    text: "I take up easier projects to be able to deliver outstanding results.",
    pillar: "initiative",
    isReversed: true,
    options: LIKERT_OPTIONS
  },
  {
    id: "q16",
    type: "likert",
    text: "I have a tendency to postpone difficult tasks until later.",
    pillar: "ownership",
    isReversed: true,
    options: LIKERT_OPTIONS
  },
  {
    id: "q17",
    type: "likert",
    text: "I rarely appreciate my subordinates to ensure that they don't become overconfident.",
    pillar: "alignment",
    isReversed: true,
    options: LIKERT_OPTIONS
  },
  {
    id: "q18",
    type: "likert",
    text: "I pay attention to others' opinions about me and accept valid advice.",
    pillar: "openness",
    isReversed: false,
    options: LIKERT_OPTIONS
  },
  {
    id: "q19",
    type: "likert",
    text: "For me, what counts is action.",
    pillar: "initiative",
    isReversed: false,
    options: LIKERT_OPTIONS
  },
  {
    id: "q20",
    type: "likert",
    text: "While working on a project, I display energy and enthusiasm to ensure my team is focused towards project success.",
    pillar: "ownership",
    isReversed: false,
    options: LIKERT_OPTIONS
  },
  {
    id: "q21",
    type: "likert",
    text: "I rarely share my dissatisfaction with my subordinates and colleagues if a task has not been done as per my expectation.",
    pillar: "alignment",
    isReversed: true,
    options: LIKERT_OPTIONS
  },
  {
    id: "q22",
    type: "likert",
    text: "I always try to learn from my failures.",
    pillar: "openness",
    isReversed: false,
    options: LIKERT_OPTIONS
  },
  {
    id: "q23",
    type: "likert",
    text: "I wait for others to lead the way.",
    pillar: "initiative",
    isReversed: true,
    options: LIKERT_OPTIONS
  },
  {
    id: "q24",
    type: "likert",
    text: "When a new project comes in, I automatically take charge.",
    pillar: "ownership",
    isReversed: false,
    options: LIKERT_OPTIONS
  }
];
