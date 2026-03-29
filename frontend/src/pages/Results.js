import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiDownload, FiPrinter } from 'react-icons/fi';
import Sidebar from '../components/Sidebar';
import { dashboardAPI } from '../services/api';
import { 
  pageVariants, 
  scaleIn, 
  staggerContainer
} from '../animations/variants';

const Results = () => {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      const response = await dashboardAPI.getResults();
      // Map backend response to frontend format
      const data = response.data;
      setResults({
        aptitudeScore: data.aptitude_score || 0,
        interviewScore: data.interview_score || 0,
        atsScore: data.ats_score || 0,
        overallScore: data.overall_score || 0,
        status: data.status?.toLowerCase() || 'pending',
        feedback: data.breakdown ? 
          `Score Breakdown: Aptitude (${data.breakdown.aptitude_weight}), Interview (${data.breakdown.interview_weight}), ATS (${data.breakdown.ats_weight})` 
          : null
      });
    } catch (error) {
      console.error('Failed to fetch results:', error);
      // Set default values on error
      setResults({
        aptitudeScore: 0,
        interviewScore: 0,
        atsScore: 0,
        overallScore: 0,
        status: 'pending',
        feedback: 'Unable to load results. Please complete all assessments.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const CircularProgress = ({ score, label, color }) => {
    const radius = 70;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;

    return (
      <motion.div 
        className="flex flex-col items-center"
        initial={{ opacity: 0, scale: 0.5, rotateY: -90 }}
        animate={{ opacity: 1, scale: 1, rotateY: 0 }}
        transition={{ duration: 0.6, type: 'spring' }}
        whileHover={{ 
          scale: 1.1, 
          rotateY: 10,
          transition: { duration: 0.3 }
        }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div className="relative w-48 h-48">
          <svg className="transform -rotate-90 w-48 h-48">
            <circle
              cx="96"
              cy="96"
              r={radius}
              stroke="currentColor"
              strokeWidth="12"
              fill="transparent"
              className="text-gray-200"
            />
            <motion.circle
              cx="96"
              cy="96"
              r={radius}
              stroke="currentColor"
              strokeWidth="12"
              fill="transparent"
              strokeDasharray={circumference}
              className={color}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1.5, ease: 'easeOut', delay: 0.3 }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.span 
              className="text-4xl font-bold text-gray-800"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5, type: 'spring' }}
            >
              {score}%
            </motion.span>
          </div>
        </div>
        <motion.p 
          className="mt-4 text-lg font-semibold text-gray-700"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          {label}
        </motion.p>
      </motion.div>
    );
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
        <Sidebar />
        <div className="ml-64 flex-1 p-8 flex items-center justify-center">
          <motion.div
            className="relative"
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          >
            <div className="w-20 h-20 border-4 border-blue-500 border-t-transparent rounded-full"></div>
            <motion.div
              className="absolute inset-0 w-20 h-20 border-4 border-purple-500 border-b-transparent rounded-full"
              animate={{ rotate: -360 }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
            />
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
      <Sidebar />
      <motion.div 
        className="ml-64 flex-1 p-8"
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        style={{ perspective: '1000px' }}
      >
        <motion.div 
          className="mb-8 flex items-center justify-between"
          initial={{ opacity: 0, y: -30, rotateX: -15 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-3">
              Performance Report
            </h1>
            <p className="text-gray-600 text-lg">Your comprehensive assessment results</p>
          </div>
          <div className="flex space-x-4">
            <motion.button 
              onClick={handlePrint} 
              className="flex items-center space-x-2 bg-white hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-xl font-semibold shadow-lg border-2 border-gray-200"
              whileHover={{ 
                scale: 1.05, 
                rotateZ: -2,
                boxShadow: '0 10px 30px -5px rgba(0, 0, 0, 0.2)'
              }}
              whileTap={{ scale: 0.95 }}
            >
              <FiPrinter />
              <span>Print</span>
            </motion.button>
            <motion.button 
              className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white px-6 py-3 rounded-xl font-semibold shadow-xl relative overflow-hidden"
              whileHover={{ 
                scale: 1.05, 
                rotateZ: 2,
                boxShadow: '0 15px 40px -10px rgba(99, 102, 241, 0.5)'
              }}
              whileTap={{ scale: 0.95 }}
            >
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0"
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              />
              <FiDownload className="relative z-10" />
              <span className="relative z-10">Download PDF</span>
            </motion.button>
          </div>
        </motion.div>

        <motion.div 
          className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-8 mb-6 border border-gray-100"
          variants={scaleIn}
          initial="initial"
          animate="animate"
          whileHover={{ 
            scale: 1.02, 
            rotateY: 2,
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            transition: { duration: 0.3 }
          }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-8 text-center">
            Score Breakdown
          </h2>
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            <CircularProgress
              score={results?.aptitudeScore || 0}
              label="Aptitude Test"
              color="text-blue-500"
            />
            <CircularProgress
              score={results?.interviewScore || 0}
              label="Interview"
              color="text-green-500"
            />
            <CircularProgress
              score={results?.atsScore || 0}
              label="ATS Score"
              color="text-purple-500"
            />
          </motion.div>
        </motion.div>

        <motion.div 
          className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-8 mb-6 border border-gray-100"
          initial={{ opacity: 0, y: 30, rotateX: -10 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          whileHover={{ 
            scale: 1.02, 
            rotateY: -2,
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            transition: { duration: 0.3 }
          }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-6">
            Overall Performance
          </h2>
          <div className="flex items-center justify-center mb-6">
            <motion.div 
              className="text-center"
              initial={{ scale: 0, rotateY: -180 }}
              animate={{ scale: 1, rotateY: 0 }}
              transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
            >
              <p className="text-gray-600 mb-2 text-lg">Overall Score</p>
              <motion.p 
                className="text-7xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent"
                animate={{ 
                  scale: [1, 1.05, 1]
                }}
                transition={{ 
                  duration: 2, 
                  repeat: Infinity, 
                  ease: 'easeInOut' 
                }}
              >
                {results?.overallScore || 0}%
              </motion.p>
            </motion.div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-6 overflow-hidden shadow-inner">
            <motion.div
              className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 h-6 rounded-full relative overflow-hidden"
              initial={{ width: 0 }}
              animate={{ width: `${results?.overallScore || 0}%` }}
              transition={{ duration: 1.5, delay: 0.7, ease: 'easeOut' }}
            >
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              />
            </motion.div>
          </div>
        </motion.div>

        <motion.div 
          className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-gray-100"
          initial={{ opacity: 0, y: 30, rotateX: -10 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          whileHover={{ 
            scale: 1.02,
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            transition: { duration: 0.3 }
          }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          <h2 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-6">
            Selection Status
          </h2>
          <div className="flex items-center justify-center">
            <motion.div 
              className={`px-12 py-6 rounded-2xl text-2xl font-bold shadow-xl ${
                results?.status === 'selected' || results?.status === 'Selected'
                  ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 border-2 border-green-300'
                  : results?.status === 'not selected' || results?.status === 'Not Selected'
                  ? 'bg-gradient-to-r from-red-100 to-pink-100 text-red-700 border-2 border-red-300'
                  : 'bg-gradient-to-r from-yellow-100 to-orange-100 text-yellow-700 border-2 border-yellow-300'
              }`}
              initial={{ scale: 0, rotateZ: -10 }}
              animate={{ scale: 1, rotateZ: 0 }}
              transition={{ delay: 0.7, type: 'spring', stiffness: 200 }}
              whileHover={{ 
                scale: 1.05, 
                rotateZ: 2,
                boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.3)'
              }}
            >
              {(results?.status === 'selected' || results?.status === 'Selected') && (
                <motion.span
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  🎉 Congratulations! You are Selected
                </motion.span>
              )}
              {(results?.status === 'not selected' || results?.status === 'Not Selected') && '❌ Not Selected This Time'}
              {(results?.status === 'pending' || (!results?.status)) && (
                <motion.span
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  ⏳ Results Under Review
                </motion.span>
              )}
            </motion.div>
          </div>
          {results?.feedback && (
            <motion.div 
              className="mt-6 bg-gradient-to-r from-blue-50 to-cyan-50 border-l-4 border-blue-500 p-6 rounded-xl shadow-lg"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.9 }}
              whileHover={{ x: 5 }}
            >
              <h3 className="font-bold text-gray-800 mb-2 text-lg">Feedback</h3>
              <p className="text-gray-700">{results.feedback}</p>
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Results;
