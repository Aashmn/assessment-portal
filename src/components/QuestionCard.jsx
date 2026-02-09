import { useAssessment } from '../context/AssessmentContext';

export default function QuestionCard({ question }) {
  const { responses, saveResponse } = useAssessment();
  const currentAnswer = responses[question.id];

  const handleAnswerChange = (value) => {
    saveResponse(question.id, value);
  };

  const renderLikertScale = () => {
    return (
      <div className="space-y-3">
        {question.options.map((option) => (
          <label
            key={option.value}
            className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all group hover:border-blue-300 hover:bg-blue-50 ${
              currentAnswer === option.value
                ? 'border-blue-600 bg-blue-50'
                : 'border-gray-200 bg-white'
            }`}
          >
            <input
              type="radio"
              name={question.id}
              value={option.value}
              checked={currentAnswer === option.value}
              onChange={() => handleAnswerChange(option.value)}
              className="w-5 h-5 text-blue-600 focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex-1">
              <span className={`font-medium ${
                currentAnswer === option.value ? 'text-blue-900' : 'text-gray-900'
              }`}>
                {option.label}
              </span>
            </div>
            <div className={`text-sm font-medium ${
              currentAnswer === option.value ? 'text-blue-600' : 'text-gray-400'
            }`}>
              {option.value}
            </div>
          </label>
        ))}
      </div>
    );
  };

  const renderMultipleChoice = () => {
    return (
      <div className="space-y-3">
        {question.options.map((option) => (
          <label
            key={option.value}
            className={`flex items-start gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all group hover:border-blue-300 hover:bg-blue-50 ${
              currentAnswer === option.value
                ? 'border-blue-600 bg-blue-50'
                : 'border-gray-200 bg-white'
            }`}
          >
            <input
              type="radio"
              name={question.id}
              value={option.value}
              checked={currentAnswer === option.value}
              onChange={() => handleAnswerChange(option.value)}
              className="w-5 h-5 text-blue-600 focus:ring-2 focus:ring-blue-500 mt-0.5"
            />
            <div className="flex-1">
              <span className={`${
                currentAnswer === option.value ? 'text-blue-900 font-medium' : 'text-gray-900'
              }`}>
                {option.label}
              </span>
            </div>
          </label>
        ))}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-900 leading-relaxed">
          {question.text}
        </h2>
      </div>

      <div className="mt-6">
        {question.type === 'likert' ? renderLikertScale() : renderMultipleChoice()}
      </div>

      {currentAnswer && (
        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-800 font-medium">
            Answer saved. You can change your response at any time before submitting.
          </p>
        </div>
      )}
    </div>
  );
}
