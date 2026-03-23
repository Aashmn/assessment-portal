import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  QUESTIONS, 
  ASSESSMENT_METADATA, 
  getBandFromScore, 
  getBandInfo,
  INTERPRETATIONS,
  RECOMMENDED_ACTIONS 
} from '../constants/aoioQuestions';

const AssessmentContext = createContext();

const STORAGE_KEY = 'aoio_assessment_progress';
const SCORES_STORAGE_KEY = 'aoio_assessment_scores';
const TIME_LIMIT_MS = ASSESSMENT_METADATA.timeLimitMinutes * 60 * 1000;

export function AssessmentProvider({ children }) {
  const [stage, setStage] = useState('gate');
  const [accessKey, setAccessKey] = useState('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState({});
  const [startTime, setStartTime] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(TIME_LIMIT_MS);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [hasAutoSubmitted, setHasAutoSubmitted] = useState(false);
  
  // Score state
  const [scores, setScores] = useState(null);

  // Load saved progress from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.stage && data.stage !== 'complete') {
          setStage(data.stage || 'gate');
          setAccessKey(data.accessKey || '');
          setCurrentQuestionIndex(data.currentQuestionIndex || 0);
          setResponses(data.responses || {});
          setStartTime(data.startTime || null);
          setTimeRemaining(data.timeRemaining || TIME_LIMIT_MS);
          setIsTimerActive(data.isTimerActive || false);
        }
      } catch (error) {
        console.error('Failed to load saved progress:', error);
      }
    }
  }, []);

  // Save progress to localStorage
  useEffect(() => {
    if (stage !== 'gate' && stage !== 'complete') {
      const data = {
        stage,
        accessKey,
        currentQuestionIndex,
        responses,
        startTime,
        timeRemaining,
        isTimerActive
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  }, [stage, accessKey, currentQuestionIndex, responses, startTime, timeRemaining, isTimerActive]);

  // Timer countdown
  useEffect(() => {
    if (!isTimerActive || timeRemaining <= 0) return;

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        const newTime = prev - 1000;
        if (newTime <= 0) {
          setIsTimerActive(false);
          if (!hasAutoSubmitted) {
            setHasAutoSubmitted(true);
            handleAutoSubmit();
          }
          return 0;
        }
        return newTime;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isTimerActive, timeRemaining, hasAutoSubmitted]);

  // Calculate scores with reverse Likert logic
  const calculateScores = useCallback(() => {
    const pillarScores = {
      alignment: { total: 0, count: 0, questions: [] },
      openness: { total: 0, count: 0, questions: [] },
      initiative: { total: 0, count: 0, questions: [] },
      ownership: { total: 0, count: 0, questions: [] }
    };

    // Process each question
    QUESTIONS.forEach((question) => {
      const rawAnswer = responses[question.id];
      if (rawAnswer !== undefined) {
        // Apply reverse scoring if needed: reversed = 3 - original
        const adjustedScore = question.isReversed ? (3 - rawAnswer) : rawAnswer;
        
        pillarScores[question.pillar].total += adjustedScore;
        pillarScores[question.pillar].count += 1;
        pillarScores[question.pillar].questions.push({
          id: question.id,
          text: question.text,
          rawAnswer,
          adjustedScore,
          isReversed: question.isReversed
        });
      }
    });

    // Calculate results for each pillar
    const pillarResults = {};
    let overallTotal = 0;
    let overallMax = 0;

    Object.keys(pillarScores).forEach((pillar) => {
      const { total, count } = pillarScores[pillar];
      const maxPossible = 18; // 6 questions × 3 max score
      const band = getBandFromScore(total);
      const bandInfo = getBandInfo(total);
      
      pillarResults[pillar] = {
        score: total,
        maxScore: maxPossible,
        questionsAnswered: count,
        percentage: Math.round((total / maxPossible) * 100),
        band,
        bandLabel: bandInfo.label,
        bandColor: bandInfo.color,
        bandBgColor: bandInfo.bgColor,
        interpretation: INTERPRETATIONS[pillar][band],
        recommendations: RECOMMENDED_ACTIONS[pillar][band]
      };

      overallTotal += total;
      overallMax += maxPossible;
    });

    // Calculate overall score
    const overallBand = getBandFromScore(Math.round(overallTotal / 4)); // Average per pillar
    const overallBandInfo = getBandInfo(Math.round(overallTotal / 4));

    const calculatedScores = {
      pillars: pillarResults,
      overall: {
        score: overallTotal,
        maxScore: overallMax,
        percentage: Math.round((overallTotal / overallMax) * 100),
        band: overallBand,
        bandLabel: overallBandInfo.label,
        bandColor: overallBandInfo.color
      },
      completedAt: new Date().toISOString(),
      timeSpentMs: startTime ? Date.now() - startTime : 0
    };

    setScores(calculatedScores);
    localStorage.setItem(SCORES_STORAGE_KEY, JSON.stringify(calculatedScores));
    
    return calculatedScores;
  }, [responses, startTime]);

  const handleAutoSubmit = useCallback(() => {
    calculateScores();
    setStage('complete');
    setIsTimerActive(false);
  }, [calculateScores]);

  const startAssessment = useCallback((key) => {
    setAccessKey(key);
    setStage('instructions');
  }, []);

  const beginQuiz = useCallback(() => {
    setStartTime(Date.now());
    setIsTimerActive(true);
    setStage('quiz');
  }, []);

  const saveResponse = useCallback((questionId, answer) => {
    setResponses((prev) => ({
      ...prev,
      [questionId]: answer
    }));
  }, []);

  const goToQuestion = useCallback((index) => {
    if (index >= 0 && index < QUESTIONS.length) {
      setCurrentQuestionIndex(index);
    }
  }, []);

  const nextQuestion = useCallback(() => {
    if (currentQuestionIndex < QUESTIONS.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  }, [currentQuestionIndex]);

  const previousQuestion = useCallback(() => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  }, [currentQuestionIndex]);

  const goToReview = useCallback(() => {
    setIsTimerActive(false);
    setStage('review');
  }, []);

  const submitAssessment = useCallback(() => {
    setIsTimerActive(false);
    calculateScores();
    setStage('complete');
    localStorage.removeItem(STORAGE_KEY);
  }, [calculateScores]);

  const saveAndExit = useCallback(() => {
    setIsTimerActive(false);
    return true;
  }, []);

  const resumeAssessment = useCallback(() => {
    setIsTimerActive(true);
  }, []);

  const resetAssessment = useCallback(() => {
    setStage('gate');
    setAccessKey('');
    setCurrentQuestionIndex(0);
    setResponses({});
    setStartTime(null);
    setTimeRemaining(TIME_LIMIT_MS);
    setIsTimerActive(false);
    setHasAutoSubmitted(false);
    setScores(null);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(SCORES_STORAGE_KEY);
  }, []);

  const getAnsweredCount = useCallback(() => {
    return Object.keys(responses).length;
  }, [responses]);

  const getUnansweredCount = useCallback(() => {
    return QUESTIONS.length - Object.keys(responses).length;
  }, [responses]);

  const isQuestionAnswered = useCallback((questionId) => {
    return responses.hasOwnProperty(questionId);
  }, [responses]);

  const getCurrentQuestion = useCallback(() => {
    return QUESTIONS[currentQuestionIndex];
  }, [currentQuestionIndex]);

  const value = {
    stage,
    accessKey,
    currentQuestionIndex,
    responses,
    startTime,
    timeRemaining,
    isTimerActive,
    scores,
    questions: QUESTIONS,
    metadata: ASSESSMENT_METADATA,
    startAssessment,
    beginQuiz,
    saveResponse,
    goToQuestion,
    nextQuestion,
    previousQuestion,
    goToReview,
    submitAssessment,
    saveAndExit,
    resumeAssessment,
    resetAssessment,
    calculateScores,
    getAnsweredCount,
    getUnansweredCount,
    isQuestionAnswered,
    getCurrentQuestion
  };

  return (
    <AssessmentContext.Provider value={value}>
      {children}
    </AssessmentContext.Provider>
  );
}

export function useAssessment() {
  const context = useContext(AssessmentContext);
  if (!context) {
    throw new Error('useAssessment must be used within AssessmentProvider');
  }
  return context;
}
