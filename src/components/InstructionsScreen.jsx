import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';
import { Clock, FileCheck, Lock, Navigation } from 'lucide-react';

export default function InstructionsScreen() {
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const { beginQuiz, metadata } = useAssessment();
  const navigate = useNavigate();

  const handleBegin = () => {
    if (agreedToTerms) {
      beginQuiz();
      navigate('/admin/assessments/aoio/quiz');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-3">
              {metadata.title}
            </h1>
            <p className="text-lg text-gray-600">
              Please read the following instructions carefully before beginning
            </p>
          </div>

          <div className="space-y-6 mb-8">
            <div className="flex gap-4 p-5 bg-blue-50 rounded-xl border border-blue-100">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <FileCheck className="w-5 h-5 text-white" />
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Assessment Overview</h3>
                <p className="text-gray-700 text-sm leading-relaxed">
                  This assessment contains <strong>{metadata.totalQuestions} behavioral questions</strong> designed
                  to understand your work style, motivation, communication preferences, problem-solving approach,
                  and team dynamics. There are no right or wrong answers.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-5 bg-amber-50 rounded-xl border border-amber-100">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-amber-600 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-white" />
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Time Commitment</h3>
                <p className="text-gray-700 text-sm leading-relaxed">
                  You have <strong>{metadata.timeLimitMinutes} minutes</strong> to complete all questions.
                  A timer will be displayed at the top of your screen. The assessment will automatically
                  submit when time expires. We recommend taking your time to provide thoughtful responses.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-5 bg-green-50 rounded-xl border border-green-100">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                  <Navigation className="w-5 h-5 text-white" />
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Navigation & Progress</h3>
                <ul className="text-gray-700 text-sm space-y-2">
                  <li className="flex items-start">
                    <span className="inline-block w-1.5 h-1.5 bg-green-600 rounded-full mt-2 mr-3"></span>
                    <span>You can navigate freely between questions using the sidebar or navigation buttons</span>
                  </li>
                  <li className="flex items-start">
                    <span className="inline-block w-1.5 h-1.5 bg-green-600 rounded-full mt-2 mr-3"></span>
                    <span>Your progress is automatically saved and you can exit and resume later</span>
                  </li>
                  <li className="flex items-start">
                    <span className="inline-block w-1.5 h-1.5 bg-green-600 rounded-full mt-2 mr-3"></span>
                    <span>You can review and change your answers before final submission</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="flex gap-4 p-5 bg-purple-50 rounded-xl border border-purple-100">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                  <Lock className="w-5 h-5 text-white" />
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Confidentiality</h3>
                <p className="text-gray-700 text-sm leading-relaxed">
                  Your responses are confidential and will be used solely for assessment purposes.
                  Please answer honestly to ensure the most accurate results.
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-6 mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">Important Tips</h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start">
                <span className="inline-block w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-3"></span>
                <span>Answer based on your typical behavior, not how you think you should behave</span>
              </li>
              <li className="flex items-start">
                <span className="inline-block w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-3"></span>
                <span>Take your time but try to answer instinctively without overthinking</span>
              </li>
              <li className="flex items-start">
                <span className="inline-block w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-3"></span>
                <span>Ensure you are in a quiet environment with minimal distractions</span>
              </li>
            </ul>
          </div>

          <div className="bg-gray-50 rounded-xl p-5 mb-6">
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="mt-1 w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700 leading-relaxed group-hover:text-gray-900">
                I have read and understood the instructions above. I confirm that I will complete
                this assessment honestly and to the best of my ability.
              </span>
            </label>
          </div>

          <button
            onClick={handleBegin}
            disabled={!agreedToTerms}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 text-lg"
          >
            Begin Assessment
          </button>

          <p className="text-center text-sm text-gray-500 mt-4">
            Once you begin, the {metadata.timeLimitMinutes}-minute timer will start
          </p>
        </div>
      </div>
    </div>
  );
}
