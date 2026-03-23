import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';
import ProgressHeader from './ProgressHeader';
import QuestionCard from './QuestionCard';
import QuestionNavigator from './QuestionNavigator';
import { ChevronLeft, ChevronRight, Save, Menu, X } from 'lucide-react';

export default function AssessmentWizard() {
  const [showNavigator, setShowNavigator] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const {
    currentQuestionIndex,
    getCurrentQuestion,
    nextQuestion,
    previousQuestion,
    goToReview,
    saveAndExit,
    responses,
    questions
  } = useAssessment();
  const navigate = useNavigate();

  const currentQuestion = getCurrentQuestion();
  const isFirstQuestion = currentQuestionIndex === 0;
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const isCurrentAnswered = responses.hasOwnProperty(currentQuestion.id);

  const handleSaveAndExit = () => {
    setShowExitModal(true);
  };

  const confirmExit = () => {
    saveAndExit();
    navigate('/admin');
  };

  const handleFinish = () => {
    goToReview();
    navigate('/admin/assessments/aoio/review');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <ProgressHeader />

      <div className="flex-1 flex overflow-hidden">
        <div className={`${
          showNavigator ? 'block' : 'hidden'
        } lg:block w-full lg:w-80 flex-shrink-0 p-4 overflow-y-auto border-r border-gray-200 bg-gray-50`}>
          <div className="lg:hidden flex justify-end mb-4">
            <button
              onClick={() => setShowNavigator(false)}
              className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <QuestionNavigator />
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto p-4 md:p-8">
            <div className="lg:hidden mb-4">
              <button
                onClick={() => setShowNavigator(true)}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Menu className="w-5 h-5" />
                <span>View All Questions</span>
              </button>
            </div>

            <QuestionCard question={currentQuestion} />

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
              <button
                onClick={handleSaveAndExit}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Save className="w-5 h-5" />
                Save & Exit
              </button>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  onClick={previousQuestion}
                  disabled={isFirstQuestion}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                  Back
                </button>

                {isLastQuestion ? (
                  <button
                    onClick={handleFinish}
                    className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors"
                  >
                    Review Answers
                    <ChevronRight className="w-5 h-5" />
                  </button>
                ) : (
                  <button
                    onClick={nextQuestion}
                    disabled={!isCurrentAnswered}
                    className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
                  >
                    Next
                    <ChevronRight className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>

            {!isCurrentAnswered && (
              <p className="text-center text-sm text-amber-600 mt-4">
                Please answer the current question to proceed to the next one
              </p>
            )}
          </div>
        </div>
      </div>

      {showExitModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-3">Save and Exit?</h3>
            <p className="text-gray-600 mb-6">
              Your progress will be saved and you can resume this assessment later. The timer will
              be paused.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowExitModal(false)}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
              >
                Continue Assessment
              </button>
              <button
                onClick={confirmExit}
                className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
              >
                Exit Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
