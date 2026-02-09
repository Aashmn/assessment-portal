import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';
import { MOCK_ACCESS_KEYS } from '../constants/aoioQuestions';
import { Lock, ChevronDown, ChevronUp } from 'lucide-react';

export default function AccessGateScreen() {
  const [keyInput, setKeyInput] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState('');
  const [showHelp, setShowHelp] = useState(false);
  const { startAssessment } = useAssessment();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsValidating(true);

    setTimeout(() => {
      if (MOCK_ACCESS_KEYS.includes(keyInput.trim())) {
        startAssessment(keyInput.trim());
        navigate('/admin/assessments/aoio/instructions');
      } else {
        setError('Invalid or expired access key. Please check and try again.');
      }
      setIsValidating(false);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <Lock className="w-8 h-8 text-blue-600" />
            </div>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 text-center mb-2">
            AOIO Assessment
          </h1>
          <p className="text-gray-600 text-center mb-8">
            Enter your access key to begin the assessment
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="accessKey" className="block text-sm font-medium text-gray-700 mb-2">
                Access Key
              </label>
              <input
                id="accessKey"
                type="text"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="XXXX-XXXX-XXXX"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                disabled={isValidating}
                required
              />
              {error && (
                <p className="mt-2 text-sm text-red-600 flex items-start gap-2">
                  <span className="inline-block w-1 h-1 bg-red-600 rounded-full mt-1.5"></span>
                  {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isValidating || !keyInput.trim()}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
            >
              {isValidating ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Validating...
                </>
              ) : (
                'Continue'
              )}
            </button>
          </form>

          <div className="mt-6">
            <button
              onClick={() => setShowHelp(!showHelp)}
              className="w-full flex items-center justify-between text-sm text-gray-600 hover:text-gray-900 transition-colors py-2"
            >
              <span className="font-medium">How to obtain an access key?</span>
              {showHelp ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showHelp && (
              <div className="mt-3 p-4 bg-gray-50 rounded-lg text-sm text-gray-700 space-y-2">
                <p>Access keys are provided by your organization or assessment administrator.</p>
                <p className="font-medium mt-3">For demo purposes, you can use:</p>
                <ul className="list-disc list-inside space-y-1 text-blue-600">
                  <li>AOIO-2024-DEMO</li>
                  <li>TEST-KEY-123</li>
                  <li>DEMO-ACCESS-2024</li>
                </ul>
              </div>
            )}
          </div>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          This assessment will take approximately 40 minutes to complete
        </p>
      </div>
    </div>
  );
}
