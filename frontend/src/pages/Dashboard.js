import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiTrendingUp, FiCheckCircle, FiFileText, FiAward, FiTarget, FiZap } from 'react-icons/fi';
import Sidebar from '../components/Sidebar';
import AnimatedCounter from '../components/AnimatedCounter';
import LoadingSpinner from '../components/LoadingSpinner';
import { dashboardAPI } from '../services/api';
import { pageVariants } from '../animations/variants';

const Dashboard = () => {
  const [data, setData] = useState({
    aptitudeScore: 0,
    interviewScore: 0,
    atsScore: 0,
    overallScore: 0,
    status: 'pending',
  });
  const [loading, setLoading] = useState(true);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    fetchDashboardData();
    
    const handleMouseMove = (e) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch final results which includes all scores
      const response = await dashboardAPI.getResults();
      
      setData({
        aptitudeScore: response.data.aptitude_score || 0,
        interviewScore: response.data.interview_score || 0,
        atsScore: response.data.ats_score || 0,
        overallScore: response.data.overall_score || 0,
        status: response.data.status?.toLowerCase() || 'pending',
      });
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      // Set default values if no results yet
      setData({
        aptitudeScore: 0,
        interviewScore: 0,
        atsScore: 0,
        overallScore: 0,
        status: 'pending',
      });
    } finally {
      setLoading(false);
    }
  };

  const ScoreCard = ({ title, score, icon: Icon, color, gradient, delay }) => (
    <motion.div
      className="bg-white/10 backdrop-blur-2xl rounded-2xl shadow-2xl p-8 relative overflow-hidden border border-white/20 group"
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ 
        scale: 1.05, 
        y: -10,
        boxShadow: '0 30px 60px -15px rgba(139, 92, 246, 0.5)',
      }}
      transition={{ delay, duration: 0.5, type: 'spring', stiffness: 100 }}
      style={{
        transform: `perspective(1000px) rotateY(${mousePosition.x * 0.02}deg) rotateX(${-mousePosition.y * 0.02}deg)`,
        transformStyle: 'preserve-3d',
      }}
    >
      {/* Animated Background Glow */}
      <motion.div
        className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-20 blur-2xl transition-opacity duration-500`}
        animate={{
          scale: [1, 1.2, 1],
          rotate: [0, 180, 360],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
        }}
      />
      
      {/* Floating Particles */}
      <motion.div
        className={`absolute top-4 right-4 w-20 h-20 rounded-full bg-gradient-to-br ${gradient} opacity-20 blur-xl`}
        animate={{
          y: [0, -20, 0],
          scale: [1, 1.3, 1],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          delay: delay,
        }}
      />
      
      <div className="flex items-center justify-between mb-6 relative z-10">
        <h3 className="text-white font-bold text-lg">{title}</h3>
        <motion.div
          className={`bg-gradient-to-br ${gradient} p-4 rounded-2xl shadow-xl`}
          initial={{ rotate: 0, scale: 0 }}
          animate={{ rotate: 360, scale: 1 }}
          whileHover={{ rotate: 720, scale: 1.2 }}
          transition={{ delay: delay + 0.2, duration: 0.6 }}
          style={{ transform: 'translateZ(30px)' }}
        >
          <Icon className="text-3xl text-white" />
        </motion.div>
      </div>
      
      <div className="relative pt-2 z-10">
        <motion.div
          className="text-6xl font-black text-white mb-4"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: delay + 0.3, duration: 0.5 }}
          style={{
            textShadow: '0 0 30px rgba(255, 255, 255, 0.5)',
          }}
        >
          <AnimatedCounter end={score} suffix="%" />
        </motion.div>
        
        <div className="overflow-hidden h-4 rounded-full bg-white/20 backdrop-blur-sm">
          <motion.div
            className={`h-4 rounded-full bg-gradient-to-r ${gradient} shadow-lg`}
            initial={{ width: 0 }}
            animate={{ width: `${score}%` }}
            transition={{ delay: delay + 0.5, duration: 1.2, ease: 'easeOut' }}
          />
        </div>
      </div>
    </motion.div>
  );

  if (loading) {
    return (
      <div className="flex">
        <Sidebar />
        <div className="ml-64 flex-1 p-8 flex items-center justify-center">
          <LoadingSpinner size="lg" text="Loading dashboard..." />
        </div>
      </div>
    );
  }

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
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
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
            y: [0, -30, 0],
            opacity: [0.2, 1, 0.2],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            repeat: Infinity,
            delay: Math.random() * 2,
          }}
        />
      ))}

      {/* Gradient Orbs */}
      <motion.div
        className="absolute top-20 left-20 w-96 h-96 rounded-full mix-blend-screen filter blur-3xl opacity-30"
        style={{
          background: 'radial-gradient(circle, #8b5cf6, #ec4899)',
          transform: `translate(${mousePosition.x}px, ${mousePosition.y}px)`,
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
      
      <Sidebar />
      <motion.div 
        className="ml-64 flex-1 p-8 relative z-10"
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        <motion.div
          className="mb-10"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, type: 'spring' }}
        >
          <motion.h1 
            className="text-6xl font-black text-white mb-3"
            style={{
              textShadow: '0 0 30px rgba(139, 92, 246, 0.5), 0 0 60px rgba(236, 72, 153, 0.3)',
            }}
            animate={{
              textShadow: [
                '0 0 30px rgba(139, 92, 246, 0.5)',
                '0 0 60px rgba(236, 72, 153, 0.8)',
                '0 0 30px rgba(139, 92, 246, 0.5)',
              ],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
            }}
          >
            Dashboard
          </motion.h1>
          <p className="text-gray-300 text-lg">Welcome back! Here's your performance overview</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          <ScoreCard
            title="Aptitude Score"
            score={data.aptitudeScore}
            icon={FiFileText}
            gradient="from-blue-500 to-cyan-500"
            delay={0.1}
          />
          <ScoreCard
            title="Interview Score"
            score={data.interviewScore}
            icon={FiTrendingUp}
            gradient="from-green-500 to-emerald-500"
            delay={0.2}
          />
          <ScoreCard
            title="ATS Score"
            score={data.atsScore}
            icon={FiCheckCircle}
            gradient="from-purple-500 to-pink-500"
            delay={0.3}
          />
          <ScoreCard
            title="Overall Score"
            score={data.overallScore}
            icon={FiAward}
            gradient="from-indigo-500 to-purple-500"
            delay={0.4}
          />
        </div>

        <motion.div
          className="bg-white/10 backdrop-blur-2xl rounded-3xl shadow-2xl p-10 border border-white/20 relative overflow-hidden"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, type: 'spring' }}
          style={{
            boxShadow: '0 50px 100px -20px rgba(0, 0, 0, 0.5)',
          }}
        >
          {/* Background Animation */}
          <motion.div
            className="absolute inset-0 opacity-5"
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
          
          <h2 className="text-3xl font-bold text-white mb-8 text-center relative z-10">Selection Status</h2>
          <div className="flex items-center justify-center relative z-10">
            <motion.div
              className={`px-12 py-6 rounded-2xl text-2xl font-bold backdrop-blur-sm border-2 ${
                data.status === 'selected' || data.status === 'Selected'
                  ? 'bg-green-500/20 text-green-300 border-green-400' 
                  : data.status === 'rejected' || data.status === 'not selected' || data.status === 'Not Selected'
                  ? 'bg-red-500/20 text-red-300 border-red-400'
                  : 'bg-yellow-500/20 text-yellow-300 border-yellow-400'
              }`}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.8, type: 'spring', stiffness: 200 }}
              whileHover={{ scale: 1.08, y: -5 }}
              style={{
                boxShadow: '0 20px 40px -10px rgba(139, 92, 246, 0.4)',
              }}
            >
              {(data.status === 'selected' || data.status === 'Selected') && '🎉 Congratulations! You are Selected'}
              {(data.status === 'rejected' || data.status === 'not selected' || data.status === 'Not Selected') && '❌ Not Selected'}
              {(data.status === 'pending' || !data.status) && '⏳ Under Review'}
            </motion.div>
          </div>
        </motion.div>

        <motion.div
          className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <motion.div
            className="bg-white/10 backdrop-blur-2xl rounded-2xl shadow-2xl p-8 text-white border border-white/20 relative overflow-hidden group"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{ scale: 1.05, y: -8 }}
            transition={{ duration: 0.3 }}
            style={{
              boxShadow: '0 20px 40px -10px rgba(59, 130, 246, 0.5)',
            }}
          >
            <motion.div
              className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-full opacity-20 blur-2xl"
              animate={{
                scale: [1, 1.3, 1],
                rotate: [0, 180, 360],
              }}
              transition={{
                duration: 10,
                repeat: Infinity,
              }}
            />
            <div className="flex items-center space-x-3 mb-4">
              <FiTarget className="text-4xl text-blue-400" />
              <h3 className="text-2xl font-bold">Quick Tip</h3>
            </div>
            <p className="text-gray-200 leading-relaxed">Complete all assessments to improve your overall score and increase your chances of selection.</p>
          </motion.div>
          
          <motion.div
            className="bg-white/10 backdrop-blur-2xl rounded-2xl shadow-2xl p-8 text-white border border-white/20 relative overflow-hidden group"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{ scale: 1.05, y: -8 }}
            transition={{ duration: 0.3 }}
            style={{
              boxShadow: '0 20px 40px -10px rgba(168, 85, 247, 0.5)',
            }}
          >
            <motion.div
              className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full opacity-20 blur-2xl"
              animate={{
                scale: [1, 1.4, 1],
                rotate: [360, 180, 0],
              }}
              transition={{
                duration: 12,
                repeat: Infinity,
              }}
            />
            <div className="flex items-center space-x-3 mb-4">
              <FiZap className="text-4xl text-purple-400" />
              <h3 className="text-2xl font-bold">Next Steps</h3>
            </div>
            <p className="text-gray-200 leading-relaxed">Review your results and work on areas that need improvement. Good luck!</p>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Dashboard;
