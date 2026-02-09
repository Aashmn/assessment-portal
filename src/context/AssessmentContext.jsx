import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { QUESTIONS, ASSESSMENT_METADATA } from '../constants/aoioQuestions';

const AssessmentContext = createContext();

const STORAGE_KEY = 'aoio_assessment_progress';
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

  const handleAutoSubmit = useCallback(() => {
    setStage('complete');
    setIsTimerActive(false);
  }, []);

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
    setStage('complete');
    localStorage.removeItem(STORAGE_KEY);
  }, []);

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
    localStorage.removeItem(STORAGE_KEY);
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
