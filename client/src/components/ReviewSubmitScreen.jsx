import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';
import { AlertCircle, CheckCircle, Edit, Clock } from 'lucide-react';

export default function ReviewSubmitScreen() {
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    questions,
    responses,
    getAnsweredCount,
    getUnansweredCount,
    goToQuestion,
    submitAssessment,
    startTime,
    metadata
  } = useAssessment();
  const navigate = useNavigate();

  const answeredCount = getAnsweredCount();
  const unansweredCount = getUnansweredCount();
  const timeElapsed = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0;
  const minutes = Math.floor(timeElapsed / 60);
  const seconds = timeElapsed % 60;

  const handleEditQuestion = (index) => {
    navigate('/admin/assessments/aoio/quiz');
    goToQuestion(index);
  };

  const handleSubmit = async () => {
    if (!confirmSubmit) return;

    setIsSubmitting(true);
    setTimeout(() => {
      submitAssessment();
      navigate('/admin/assessments/aoio/complete');
    }, 1500);
  };

  const getAnswerLabel = (question, answerValue) => {
    const option = question.options.find(opt => opt.value === answerValue);
    return option ? option.label : 'N/A';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-3">
              Review Your Answers
            </h1>
            <p className="text-lg text-gray-600">
              Please review your responses before final submission
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-blue-50 rounded-xl p-5 border border-blue-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-blue-900">Total Questions</span>
                <CheckCircle className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-3xl font-bold text-blue-900">{metadata.totalQuestions}</div>
            </div>

            <div className="bg-green-50 rounded-xl p-5 border border-green-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-green-900">Answered</span>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div className="text-3xl font-bold text-green-900">{answeredCount}</div>
            </div>

            <div className={`rounded-xl p-5 border ${
              unansweredCount > 0 ? 'bg-amber-50 border-amber-100' : 'bg-gray-50 border-gray-100'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-sm font-medium ${
                  unansweredCount > 0 ? 'text-amber-900' : 'text-gray-900'
                }`}>
                  Unanswered
                </span>
                {unansweredCount > 0 ? (
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                ) : (
                  <CheckCircle className="w-5 h-5 text-gray-600" />
                )}
              </div>
              <div className={`text-3xl font-bold ${
                unansweredCount > 0 ? 'text-amber-900' : 'text-gray-900'
              }`}>
                {unansweredCount}
              </div>
            </div>
          </div>

          {unansweredCount > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-8 flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-amber-900 mb-1">Incomplete Assessment</h3>
                <p className="text-sm text-amber-800">
                  You have {unansweredCount} unanswered question{unansweredCount !== 1 ? 's' : ''}.
                  While you can still submit, we recommend answering all questions for the most accurate results.
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
            <Clock className="w-4 h-4" />
            <span>
              Time taken: {minutes} minute{minutes !== 1 ? 's' : ''} {seconds} second{seconds !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="border-t border-gray-200 pt-6 mb-8">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Your Responses</h3>
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              {questions.map((question, index) => {
                const answer = responses[question.id];
                const isAnswered = answer !== undefined;

                return (
                  <div
                    key={question.id}
                    className={`p-4 rounded-xl border-2 ${
                      isAnswered
                        ? 'bg-white border-gray-200'
                        : 'bg-amber-50 border-amber-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="inline-block px-2 py-1 bg-gray-100 text-gray-700 text-xs font-semibold rounded">
                            Q{index + 1}
                          </span>
                          <span className="text-xs text-gray-500">{question.category}</span>
                        </div>
                        <p className="font-medium text-gray-900 mb-2">{question.text}</p>
                        {isAnswered ? (
                          <p className="text-sm text-blue-600 font-medium">
                            {getAnswerLabel(question, answer)}
                          </p>
                        ) : (
                          <p className="text-sm text-amber-600 font-medium">Not answered</p>
                        )}
                      </div>
                      <button
                        onClick={() => handleEditQuestion(index)}
                        className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                        Edit
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-5 mb-6">
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={confirmSubmit}
                onChange={(e) => setConfirmSubmit(e.target.checked)}
                className="mt-1 w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700 leading-relaxed group-hover:text-gray-900">
                I confirm that I have reviewed my answers and completed this assessment honestly
                to the best of my ability. I understand that my responses will be used for
                assessment purposes.
              </span>
            </label>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => navigate('/admin/assessments/aoio/quiz')}
              className="flex-1 px-6 py-4 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors"
            >
              Back to Questions
            </button>
            <button
              onClick={handleSubmit}
              disabled={!confirmSubmit || isSubmitting}
              className="flex-1 px-6 py-4 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-colors text-lg flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Submitting...
                </>
              ) : (
                'Submit Assessment'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
