import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssessment } from '../context/AssessmentContext';
import { CheckCircle, Calendar, Clock, ArrowRight, Target, Users, Lightbulb, Shield, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PILLAR_ICONS = {
  alignment: Target,
  openness: Users,
  initiative: Lightbulb,
  ownership: Shield
};

const PILLAR_LABELS = {
  alignment: 'Alignment',
  openness: 'Openness',
  initiative: 'Initiative',
  ownership: 'Ownership'
};

export default function CompletionScreen() {
  const { metadata, resetAssessment, startTime, scores } = useAssessment();
  const navigate = useNavigate();
  const [expandedPillar, setExpandedPillar] = useState(null);

  const completionTime = new Date().toLocaleString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const timeElapsed = startTime ? Math.floor((Date.now() - startTime) / 1000) : 0;
  const minutes = Math.floor(timeElapsed / 60);
  const seconds = timeElapsed % 60;

  useEffect(() => {
    return () => {
      resetAssessment();
    };
  }, [resetAssessment]);

  const handleReturn = () => {
    resetAssessment();
    navigate('/admin');
  };

  const togglePillar = (pillar) => {
    setExpandedPillar(expandedPillar === pillar ? null : pillar);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 py-8 px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto"
      >
        <div className="bg-white rounded-3xl shadow-2xl p-6 md:p-10">
          {/* Header */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="flex justify-center mb-4"
          >
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 text-center mb-2">
              Assessment Complete!
            </h1>
            <p className="text-lg text-gray-600 text-center mb-6">
              {metadata.title}
            </p>
          </motion.div>

          {/* Overall Score */}
          {scores && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mb-8"
            >
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-white text-center">
                <div className="text-sm font-medium opacity-90 mb-2">Your Overall Score</div>
                <div className="flex items-center justify-center gap-4">
                  <div className="text-5xl md:text-6xl font-bold">
                    {scores.overall.score}
                  </div>
                  <div className="text-left">
                    <div className="text-2xl opacity-80">/ {scores.overall.maxScore}</div>
                    <div className="text-lg font-semibold">{scores.overall.percentage}%</div>
                  </div>
                </div>
                <div 
                  className="inline-block mt-3 px-4 py-1.5 rounded-full text-sm font-bold"
                  style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
                >
                  {scores.overall.bandLabel}
                </div>
              </div>
            </motion.div>
          )}

          {/* Pillar Scores */}
          {scores && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mb-8"
            >
              <h3 className="text-xl font-bold text-gray-900 mb-4">Your Pillar Scores</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(scores.pillars).map(([pillar, data], index) => {
                  const Icon = PILLAR_ICONS[pillar];
                  const isExpanded = expandedPillar === pillar;
                  
                  return (
                    <motion.div
                      key={pillar}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + index * 0.1 }}
                      className="border-2 rounded-xl overflow-hidden"
                      style={{ borderColor: data.bandColor + '40' }}
                    >
                      <div 
                        className="p-4 cursor-pointer"
                        style={{ backgroundColor: data.bandBgColor }}
                        onClick={() => togglePillar(pillar)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div 
                              className="w-10 h-10 rounded-lg flex items-center justify-center"
                              style={{ backgroundColor: data.bandColor }}
                            >
                              <Icon className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <div className="font-bold text-gray-900">{PILLAR_LABELS[pillar]}</div>
                              <div 
                                className="text-sm font-medium"
                                style={{ color: data.bandColor }}
                              >
                                {data.bandLabel}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <div className="text-2xl font-bold text-gray-900">{data.score}</div>
                              <div className="text-xs text-gray-500">/ {data.maxScore}</div>
                            </div>
                            {isExpanded ? (
                              <ChevronUp className="w-5 h-5 text-gray-400" />
                            ) : (
                              <ChevronDown className="w-5 h-5 text-gray-400" />
                            )}
                          </div>
                        </div>
                        
                        {/* Progress bar */}
                        <div className="mt-3 h-2 bg-white rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${data.percentage}%` }}
                            transition={{ delay: 0.8 + index * 0.1, duration: 0.5 }}
                            className="h-full rounded-full"
                            style={{ backgroundColor: data.bandColor }}
                          />
                        </div>
                      </div>
                      
                      {/* Expanded content */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="bg-white border-t"
                            style={{ borderColor: data.bandColor + '40' }}
                          >
                            <div className="p-4 space-y-4">
                              <div>
                                <h4 className="font-semibold text-gray-900 mb-2">Interpretation</h4>
                                <p className="text-sm text-gray-600">{data.interpretation}</p>
                              </div>
                              {data.recommendations && data.recommendations.length > 0 && (
                                <div>
                                  <h4 className="font-semibold text-gray-900 mb-2">Recommendations</h4>
                                  <ul className="space-y-2">
                                    {data.recommendations.map((rec, i) => (
                                      <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                                        <span className="text-blue-600 mt-1">•</span>
                                        <span>{rec}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Time and completion info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6"
          >
            <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl border border-blue-100">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-xs font-medium text-blue-900">Completed On</div>
                <div className="text-sm text-gray-700">{completionTime}</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-xl border border-purple-100">
              <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-xs font-medium text-purple-900">Time Taken</div>
                <div className="text-sm text-gray-700">
                  {minutes} min {seconds} sec
                </div>
              </div>
            </div>
          </motion.div>

          {/* Return button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0 }}
          >
            <button
              onClick={handleReturn}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-4 px-6 rounded-xl transition-all duration-200 text-lg flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
            >
              Return to Dashboard
              <ArrowRight className="w-5 h-5" />
            </button>
          </motion.div>

          <p className="text-center text-xs text-gray-500 mt-4">
            Your assessment data has been saved securely
          </p>
        </div>
      </motion.div>
    </div>
  );
}
