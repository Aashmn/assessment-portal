import { useEffect, useState } from 'react';
import { useAssessment } from '../context/AssessmentContext';
import { Clock, AlertCircle } from 'lucide-react';

export default function ProgressHeader() {
  const { timeRemaining, currentQuestionIndex, metadata, getAnsweredCount } = useAssessment();
  const [showWarning, setShowWarning] = useState(false);

  const minutes = Math.floor(timeRemaining / 60000);
  const seconds = Math.floor((timeRemaining % 60000) / 1000);
  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  const progressPercentage = ((currentQuestionIndex + 1) / metadata.totalQuestions) * 100;
  const answeredCount = getAnsweredCount();

  const isLowTime = timeRemaining <= 300000;
  const isCriticalTime = timeRemaining <= 60000;

  useEffect(() => {
    if (timeRemaining <= 30000 && timeRemaining > 0 && !showWarning) {
      setShowWarning(true);
      setTimeout(() => setShowWarning(false), 5000);
    }
  }, [timeRemaining, showWarning]);

  let timerColor = 'text-gray-700';
  let timerBgColor = 'bg-gray-100';
  if (isCriticalTime) {
    timerColor = 'text-red-700';
    timerBgColor = 'bg-red-100';
  } else if (isLowTime) {
    timerColor = 'text-amber-700';
    timerBgColor = 'bg-amber-100';
  }

  return (
    <div className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{metadata.title}</h1>
            <p className="text-sm text-gray-600 mt-1">
              Question {currentQuestionIndex + 1} of {metadata.totalQuestions} • {answeredCount} answered
            </p>
          </div>

          <div className={`flex items-center gap-3 px-4 py-2 rounded-lg ${timerBgColor}`}>
            <Clock className={`w-5 h-5 ${timerColor}`} />
            <div>
              <div className={`text-2xl font-bold font-mono ${timerColor}`}>
                {formattedTime}
              </div>
              <div className="text-xs text-gray-600">Time Remaining</div>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
            <span>Progress</span>
            <span>{Math.round(progressPercentage)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className="bg-blue-600 h-full transition-all duration-300 ease-out"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {showWarning && (
        <div className="bg-red-50 border-t border-red-100 px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center gap-3 max-w-7xl mx-auto">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <p className="text-sm font-medium text-red-900">
              Warning: Less than 30 seconds remaining! The assessment will auto-submit when time expires.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
