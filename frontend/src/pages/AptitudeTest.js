import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import Confetti from 'react-confetti';
import { FiClock, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import Sidebar from '../components/Sidebar';
import { pageVariants } from '../animations/variants';
import { aptitudeAPI } from '../services/api';

const AptitudeTest = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(300); // Default 5 minutes
  const [totalTime, setTotalTime] = useState(300); // Track total time for progress bar
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      console.log('🔍 Fetching aptitude questions...');
      
      // Check if user is logged in
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('❌ No authentication token found');
        alert('Please log in to access the aptitude test');
        window.location.href = '/login';
        return;
      }
      
      const response = await aptitudeAPI.getQuestions('medium', 10);
      console.log('📦 API Response:', response);
      console.log('📊 Questions data:', response.data);
      
      if (!response.data || !response.data.questions) {
        console.error('❌ Invalid response format:', response.data);
        setLoading(false);
        return;
      }
      
      if (response.data.questions.length === 0) {
        console.warn('⚠️ No questions returned from API');
        setLoading(false);
        return;
      }
      
      const questionsData = response.data.questions.map(q => ({
        id: q.question_id,
        question: q.question,
        options: [q.options.a, q.options.b, q.options.c, q.options.d],
        correctAnswer: q.options[q.correct_answer?.toLowerCase()] || null,
        difficulty: q.difficulty
      }));
      
      console.log(`✅ Processed ${questionsData.length} questions`);
      setQuestions(questionsData);
      
      // Adjust timer based on number of questions (30 seconds per question)
      const timeForQuestions = questionsData.length * 30;
      setTimeLeft(timeForQuestions);
      setTotalTime(timeForQuestions);
      
      setLoading(false);
    } catch (error) {
      console.error('❌ Failed to fetch questions:', error);
      console.error('Error details:', error.response?.data);
      
      // Handle authentication errors
      if (error.response?.status === 401 || error.response?.status === 422) {
        alert('Your session has expired. Please log in again.');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return;
      }
      
      setLoading(false);
    }
  };

  const handleAnswerSelect = (questionId, answer) => {
    setAnswers({ ...answers, [questionId]: answer });
  };

  const handleSubmit = useCallback(async () => {
    if (Object.keys(answers).length === 0) {
      alert('Please answer at least one question before submitting.');
      return;
    }

    try {
      // Submit to backend
      const response = await aptitudeAPI.submitTest(answers);
      
      const scorePercentage = Math.round((response.data.score / response.data.total_questions) * 100);
      
      setResult({
        score: scorePercentage,
        correct: response.data.score,
        total: response.data.total_questions
      });
      setSubmitted(true);
      
      if (scorePercentage >= 70) {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 5000);
      }
    } catch (error) {
      console.error('Failed to submit test:', error);
      alert('Failed to submit test. Please try again.');
    }
  }, [answers]);

  useEffect(() => {
    if (timeLeft > 0 && !submitted) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !submitted) {
      handleSubmit();
    }
  }, [timeLeft, submitted, handleSubmit]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className="ml-64 flex-1 p-8 flex items-center justify-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary"></div>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className="ml-64 flex-1 p-8 flex items-center justify-center">
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <p className="text-xl text-gray-600">No questions available. Please contact administrator.</p>
            <button
              onClick={() => window.location.href = '/dashboard'}
              className="mt-4 btn-primary"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (submitted && result) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
        {showConfetti && <Confetti recycle={false} numberOfPieces={500} />}
        
        {/* Background Effects */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute inset-0" style={{
            backgroundImage: `
              linear-gradient(rgba(139, 92, 246, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(139, 92, 246, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
          }} />
        </div>
        
        <Sidebar />
        
        <motion.div
          className="flex-1 lg:ml-64 p-4 sm:p-6 lg:p-8 flex items-center justify-center relative z-10"
          variants={pageVariants}
          initial="initial"
          animate="animate"
        >
          <motion.div
            className="bg-white/10 backdrop-blur-2xl rounded-3xl shadow-2xl p-8 sm:p-12 max-w-2xl w-full text-center border border-white/20"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, type: 'spring' }}
            style={{
              boxShadow: '0 30px 60px -15px rgba(139, 92, 246, 0.5)',
            }}
          >
            {/* Success Icon */}
            <motion.div
              className="mb-6"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.6, type: 'spring' }}
            >
              <div className="w-24 h-24 sm:w-32 sm:h-32 mx-auto bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center shadow-2xl">
                <span className="text-5xl sm:text-6xl">🎉</span>
              </div>
            </motion.div>
            
            {/* Title */}
            <motion.h2
              className="text-2xl sm:text-3xl lg:text-4xl font-black text-white mb-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              style={{
                textShadow: '0 0 20px rgba(139, 92, 246, 0.5)',
              }}
            >
              Test Completed!
            </motion.h2>
            
            {/* Description */}
            <motion.p
              className="text-base sm:text-lg text-gray-300 mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              Your aptitude test has been submitted successfully.
            </motion.p>
            
            {/* Score Card */}
            <motion.div
              className="bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 text-white rounded-2xl p-6 sm:p-8 mb-6 relative overflow-hidden"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.7, type: 'spring' }}
              whileHover={{ scale: 1.02 }}
              style={{
                boxShadow: '0 20px 40px -10px rgba(139, 92, 246, 0.6)',
              }}
            >
              {/* Animated Background */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                initial={{ x: '-100%' }}
                animate={{ x: '200%' }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  repeatDelay: 1,
                  ease: 'linear',
                }}
              />
              
              <div className="relative z-10">
                <p className="text-base sm:text-lg mb-2 font-semibold">Your Score</p>
                <motion.p
                  className="text-5xl sm:text-6xl lg:text-7xl font-black"
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1, duration: 0.5 }}
                  style={{
                    textShadow: '0 0 30px rgba(255, 255, 255, 0.5)',
                  }}
                >
                  {result.score}%
                </motion.p>
                <p className="text-sm sm:text-base mt-2 opacity-90">
                  {result.correct} out of {result.total} correct answers
                </p>
              </div>
            </motion.div>
            
            {/* Back Button */}
            <motion.button
              onClick={() => window.location.href = '/dashboard'}
              className="w-full sm:w-auto bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-3 rounded-xl font-bold shadow-2xl"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 }}
              style={{
                boxShadow: '0 20px 40px -10px rgba(59, 130, 246, 0.6)',
              }}
            >
              Back to Dashboard
            </motion.button>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  const question = questions[currentQuestion];

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Animated 3D Grid Background */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(rgba(139, 92, 246, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(139, 92, 246, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
          transform: `perspective(500px) rotateX(60deg) translateZ(-100px)`,
        }} />
      </div>

      {/* Floating Particles */}
      {[...Array(25)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: Math.random() * 4 + 2 + 'px',
            height: Math.random() * 4 + 2 + 'px',
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            background: `radial-gradient(circle, ${
              ['#8b5cf6', '#ec4899', '#06b6d4', '#10b981'][Math.floor(Math.random() * 4)]
            }, transparent)`,
          }}
          animate={{
            y: [0, -40, 0],
            opacity: [0.2, 1, 0.2],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: 4 + Math.random() * 2,
            repeat: Infinity,
            delay: Math.random() * 2,
          }}
        />
      ))}

      {/* Gradient Orbs */}
      <motion.div
        className="absolute top-20 right-20 w-96 h-96 rounded-full mix-blend-screen filter blur-3xl opacity-30 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, #8b5cf6, #ec4899)',
        }}
        animate={{
          scale: [1, 1.3, 1],
          rotate: [0, 180, 360],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
        }}
      />
      <motion.div
        className="absolute bottom-20 left-20 w-96 h-96 rounded-full mix-blend-screen filter blur-3xl opacity-30 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, #06b6d4, #10b981)',
        }}
        animate={{
          scale: [1, 1.4, 1],
          rotate: [360, 180, 0],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
        }}
      />
      
      <Sidebar />
      
      {/* Main Content */}
      <div className="flex-1 lg:ml-64 p-4 sm:p-6 lg:p-8 relative z-10">
        <div className="max-w-5xl mx-auto">
          {/* Header Card */}
          <motion.div
            className="bg-white/10 backdrop-blur-2xl rounded-3xl shadow-2xl p-6 sm:p-8 mb-6 border border-white/20 relative overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              boxShadow: '0 30px 60px -15px rgba(139, 92, 246, 0.5)',
            }}
          >
            {/* Background Glow */}
            <motion.div
              className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full opacity-20 blur-3xl pointer-events-none"
              animate={{
                scale: [1, 1.3, 1],
                rotate: [0, 180, 360],
              }}
              transition={{
                duration: 15,
                repeat: Infinity,
              }}
            />
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
              <motion.h1 
                className="text-2xl sm:text-3xl lg:text-4xl font-black text-white"
                style={{
                  textShadow: '0 0 20px rgba(139, 92, 246, 0.5)',
                }}
              >
                Aptitude Test
              </motion.h1>
              <motion.div
                className={`flex items-center space-x-2 sm:space-x-3 font-black text-xl sm:text-2xl px-4 sm:px-6 py-2 sm:py-3 rounded-xl backdrop-blur-sm border-2 ${
                  timeLeft <= 60
                    ? 'bg-red-500/30 text-red-300 border-red-400'
                    : timeLeft <= 120
                    ? 'bg-yellow-500/30 text-yellow-300 border-yellow-400'
                    : 'bg-green-500/30 text-green-300 border-green-400'
                }`}
                animate={timeLeft <= 60 ? { scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 1, repeat: timeLeft <= 60 ? Infinity : 0 }}
                style={{
                  boxShadow: timeLeft <= 60 
                    ? '0 10px 30px -10px rgba(239, 68, 68, 0.6)'
                    : '0 10px 30px -10px rgba(34, 197, 94, 0.4)',
                }}
              >
                <FiClock className="text-lg sm:text-xl" />
                <span>{formatTime(timeLeft)}</span>
              </motion.div>
            </div>
            
            {/* Progress Bar */}
            <div className="mt-6 relative z-10">
              <div className="flex justify-between text-xs sm:text-sm text-gray-300 mb-3 font-medium">
                <span>Time Progress</span>
                <span>{Math.round((timeLeft / totalTime) * 100)}% remaining</span>
              </div>
              <div className="w-full bg-white/10 backdrop-blur-sm rounded-full h-2 sm:h-3 overflow-hidden border border-white/20">
                <motion.div
                  className={`h-full rounded-full ${
                    timeLeft <= 60
                      ? 'bg-gradient-to-r from-red-500 to-pink-500'
                      : timeLeft <= 120
                      ? 'bg-gradient-to-r from-yellow-500 to-orange-500'
                      : 'bg-gradient-to-r from-green-500 to-emerald-500'
                  }`}
                  initial={{ width: '100%' }}
                  animate={{ width: `${(timeLeft / totalTime) * 100}%` }}
                  transition={{ duration: 0.5 }}
                  style={{
                    boxShadow: '0 0 20px rgba(139, 92, 246, 0.6)',
                  }}
                />
              </div>
            </div>
          </motion.div>

          {/* Question Card */}
          <motion.div 
            className="bg-white/10 backdrop-blur-2xl rounded-3xl shadow-2xl p-6 sm:p-8 lg:p-10 mb-6 border border-white/20 relative overflow-hidden"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            style={{
              boxShadow: '0 30px 60px -15px rgba(139, 92, 246, 0.5)',
            }}
          >
            {/* Background Animation */}
            <motion.div
              className="absolute inset-0 opacity-5 pointer-events-none"
              style={{
                backgroundImage: `radial-gradient(circle, #8b5cf6 1px, transparent 1px)`,
                backgroundSize: '20px 20px',
              }}
              animate={{
                backgroundPosition: ['0px 0px', '20px 20px'],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'linear',
              }}
            />
            
            {/* Question Header */}
            <div className="mb-6 sm:mb-8 relative z-10">
              <motion.span 
                className="text-xs sm:text-sm text-purple-400 font-semibold"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                Question {currentQuestion + 1} of {questions.length}
              </motion.span>
              <motion.h2 
                className="text-lg sm:text-xl lg:text-2xl font-black text-white mt-3 leading-tight"
                key={currentQuestion}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                style={{
                  textShadow: '0 0 20px rgba(139, 92, 246, 0.3)',
                }}
              >
                {question?.question}
              </motion.h2>
            </div>

            {/* Options */}
            <div className="space-y-3 sm:space-y-4 relative z-10">
              {question?.options?.map((option, index) => (
                <motion.label
                  key={index}
                  className={`block p-4 sm:p-5 border-2 rounded-xl sm:rounded-2xl cursor-pointer transition-all font-medium relative overflow-hidden group ${
                    answers[question.id] === option
                      ? 'border-purple-400 bg-purple-500/30 text-white shadow-lg'
                      : 'border-white/20 bg-white/5 hover:border-purple-400/50 hover:bg-white/10 text-gray-300'
                  }`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.02, x: 5 }}
                  whileTap={{ scale: 0.98 }}
                  style={{
                    boxShadow: answers[question.id] === option 
                      ? '0 10px 30px -10px rgba(139, 92, 246, 0.6)'
                      : 'none',
                  }}
                >
                  {answers[question.id] === option && (
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 pointer-events-none"
                      initial={{ x: '-100%' }}
                      animate={{ x: '100%' }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                    />
                  )}
                  <div className="flex items-center relative z-10">
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      value={option}
                      checked={answers[question.id] === option}
                      onChange={() => handleAnswerSelect(question.id, option)}
                      className="mr-3 sm:mr-4 w-4 h-4 sm:w-5 sm:h-5 accent-purple-500 flex-shrink-0"
                    />
                    <span className="text-sm sm:text-base break-words">{option}</span>
                  </div>
                </motion.label>
              ))}
            </div>
          </motion.div>

          {/* Navigation */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Previous Button */}
            <motion.button
              onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
              disabled={currentQuestion === 0}
              className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-white/10 hover:bg-white/20 text-white font-bold px-6 py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed backdrop-blur-sm border border-white/20 transition-all"
              whileHover={currentQuestion !== 0 ? { scale: 1.05, x: -5 } : {}}
              whileTap={currentQuestion !== 0 ? { scale: 0.95 } : {}}
            >
              <FiChevronLeft />
              <span>Previous</span>
            </motion.button>

            {/* Question Numbers */}
            <div className="flex flex-wrap justify-center gap-2 max-w-full overflow-x-auto px-2">
              {questions.map((_, index) => (
                <motion.button
                  key={index}
                  onClick={() => setCurrentQuestion(index)}
                  className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl font-bold transition-all flex-shrink-0 text-sm sm:text-base ${
                    index === currentQuestion
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                      : answers[questions[index]?.id]
                      ? 'bg-green-500/30 text-green-300 border-2 border-green-400'
                      : 'bg-white/10 text-gray-300 border-2 border-white/20'
                  }`}
                  whileHover={{ scale: 1.1, y: -3 }}
                  whileTap={{ scale: 0.95 }}
                  style={{
                    boxShadow: index === currentQuestion 
                      ? '0 10px 30px -10px rgba(139, 92, 246, 0.6)'
                      : 'none',
                  }}
                >
                  {index + 1}
                </motion.button>
              ))}
            </div>

            {/* Next/Submit Button */}
            {currentQuestion === questions.length - 1 ? (
              <motion.button 
                onClick={handleSubmit} 
                className="w-full sm:w-auto bg-gradient-to-r from-green-500 to-emerald-500 text-white font-black px-8 py-3 rounded-xl shadow-2xl"
                whileHover={{ scale: 1.05, x: 5 }}
                whileTap={{ scale: 0.95 }}
                style={{
                  boxShadow: '0 20px 40px -10px rgba(34, 197, 94, 0.6)',
                }}
              >
                Submit Test
              </motion.button>
            ) : (
              <motion.button
                onClick={() => setCurrentQuestion(Math.min(questions.length - 1, currentQuestion + 1))}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-bold px-6 py-3 rounded-xl shadow-2xl"
                whileHover={{ scale: 1.05, x: 5 }}
                whileTap={{ scale: 0.95 }}
                style={{
                  boxShadow: '0 20px 40px -10px rgba(139, 92, 246, 0.6)',
                }}
              >
                <span>Next</span>
                <FiChevronRight />
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AptitudeTest;
