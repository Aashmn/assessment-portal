import { useAssessment } from '../context/AssessmentContext';
import { Check } from 'lucide-react';

export default function QuestionNavigator() {
  const { questions, currentQuestionIndex, goToQuestion, isQuestionAnswered } = useAssessment();

  const groupedQuestions = questions.reduce((acc, question, index) => {
    if (!acc[question.category]) {
      acc[question.category] = [];
    }
    acc[question.category].push({ ...question, index });
    return acc;
  }, {});

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 h-full overflow-y-auto">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Questions</h3>

      <div className="space-y-6">
        {Object.entries(groupedQuestions).map(([category, categoryQuestions]) => (
          <div key={category}>
            <h4 className="text-sm font-semibold text-gray-700 mb-3">{category}</h4>
            <div className="space-y-2">
              {categoryQuestions.map(({ id, index }) => {
                const isAnswered = isQuestionAnswered(id);
                const isCurrent = index === currentQuestionIndex;

                return (
                  <button
                    key={id}
                    onClick={() => goToQuestion(index)}
                    className={`w-full flex items-center justify-between p-3 rounded-lg text-sm font-medium transition-all ${
                      isCurrent
                        ? 'bg-blue-600 text-white shadow-md'
                        : isAnswered
                        ? 'bg-green-50 text-green-900 border border-green-200 hover:bg-green-100'
                        : 'bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <span>Question {index + 1}</span>
                    {isAnswered && (
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                        isCurrent ? 'bg-white bg-opacity-25' : 'bg-green-600'
                      }`}>
                        <Check className={`w-3 h-3 ${isCurrent ? 'text-white' : 'text-white'}`} />
                      </div>
                    )}
                    {!isAnswered && !isCurrent && (
                      <div className="w-5 h-5 rounded-full border-2 border-gray-300"></div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-blue-600"></div>
            <span className="text-gray-600">Current question</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-green-50 border border-green-200 flex items-center justify-center">
              <Check className="w-3 h-3 text-green-600" />
            </div>
            <span className="text-gray-600">Answered</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-gray-50 border border-gray-200"></div>
            <span className="text-gray-600">Not answered</span>
          </div>
        </div>
      </div>
    </div>
  );
}
