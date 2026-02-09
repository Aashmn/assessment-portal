// AOIO Assessment Questions and Mock Data

export const ASSESSMENT_METADATA = {
  title: "AOIO Behavioral Assessment",
  totalQuestions: 24,
  timeLimitMinutes: 30
};

export const MOCK_ACCESS_KEYS = [
  "AOIO-2024-DEMO",
  "TEST-KEY-123",
  "DEMO-ACCESS-2024",
  "MVP-SHOWCASE-KEY"
];

const LIKERT_OPTIONS = [
  { value: 1, label: "Strongly Disagree" },
  { value: 2, label: "Disagree" },
  { value: 3, label: "Neutral" },
  { value: 4, label: "Agree" },
  { value: 5, label: "Strongly Agree" }
];

export const QUESTIONS = [
  {
    id: "q1",
    type: "likert",
    text: "I understand how my team's performance/goals align with the organization's vision and mission.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q2",
    type: "likert",
    text: "I appreciate the feedback of my team members on my behaviour and way of working.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q3",
    type: "likert",
    text: "I am always prepared with alternative methods and plans to achieve the team's goal in case of unexpected situations.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q4",
    type: "likert",
    text: "When I take up a project, I am confident I will carry it out successfully.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q5",
    type: "likert",
    text: "I ensure my team members receive constructive feedback regularly for their work.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q6",
    type: "likert",
    text: "When someone shares inputs about my behaviour, I have a tendency to ignore the conversation.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q7",
    type: "likert",
    text: "Where others see problems, I see opportunities.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q8",
    type: "likert",
    text: "I always try to take calculated risks.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q9",
    type: "likert",
    text: "Sometimes I find it difficult to map my team's targets to the management's strategies.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q10",
    type: "likert",
    text: "I feel hesitant in trying new ideas/methods suggested by others.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q11",
    type: "likert",
    text: "I frequently find myself looking for new opportunities to grow as a person.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q12",
    type: "likert",
    text: "No matter what we do, the outcome doesn't depend on us.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q13",
    type: "likert",
    text: "I tend to be the best in my area of competency.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q14",
    type: "likert",
    text: "I value cooperation over competition.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q15",
    type: "likert",
    text: "I take up easier projects to be able to deliver outstanding results.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q16",
    type: "likert",
    text: "I have a tendency to postpone difficult tasks until later.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q17",
    type: "likert",
    text: "I rarely appreciate my subordinates to ensure that they don't become overconfident.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q18",
    type: "likert",
    text: "I pay attention to others' opinions about me and accept valid advice.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q19",
    type: "likert",
    text: "For me, what counts is action.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q20",
    type: "likert",
    text: "While working on a project, I display energy and enthusiasm to ensure my team is focused towards project success.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q21",
    type: "likert",
    text: "I rarely share my dissatisfaction with my subordinates and colleagues if a task has not been done as per my expectation.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q22",
    type: "likert",
    text: "I always try to learn from my failures.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q23",
    type: "likert",
    text: "I wait for others to lead the way.",
    options: LIKERT_OPTIONS
  },
  {
    id: "q24",
    type: "likert",
    text: "When a new project comes in, I automatically take charge.",
    options: LIKERT_OPTIONS
  }
];
