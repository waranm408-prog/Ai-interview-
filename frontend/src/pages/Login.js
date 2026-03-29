import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMail, FiLock, FiEye, FiEyeOff, FiCheckCircle, FiVideo, FiFileText, FiAward, FiTrendingUp, FiUsers, FiTarget, FiZap, FiStar } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { shakeAnimation } from '../animations/variants';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState('');
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const { login, isAuthenticated, user } = useAuth();

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated && user) {
      console.log('🔄 User already logged in, redirecting...');
      if (user.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate]);

  // Track mouse position for 3D effect
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await authAPI.login({
        email: formData.email,
        password: formData.password,
      });
      
      console.log('✅ Login response:', response.data);
      
      // Backend returns both 'token' and 'access_token' for compatibility
      const token = response.data.token || response.data.access_token;
      const userData = response.data.user;
      
      if (!token || !userData) {
        throw new Error('Invalid response from server');
      }
      
      console.log('👤 User data:', userData);
      console.log('🎭 User role:', userData.role);
      console.log('🔑 Token received:', token ? 'Yes' : 'No');
      
      // Call login function (will handle redirect)
      login(userData, token);
      
      // Backup navigation (in case window.location.href doesn't work)
      setTimeout(() => {
        if (userData.role === 'admin') {
          console.log('🔄 Backup redirect to admin dashboard');
          navigate('/admin/dashboard', { replace: true });
        } else {
          console.log('🔄 Backup redirect to user dashboard');
          navigate('/dashboard', { replace: true });
        }
      }, 500);
      
    } catch (err) {
      console.error('❌ Login error:', err);
      setError(err.response?.data?.error || err.message || 'Login failed. Please try again.');
      setShake(true);
      setTimeout(() => setShake(false), 500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4 lg:p-8 relative overflow-hidden">
      {/* Animated 3D Grid Background */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(rgba(139, 92, 246, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(139, 92, 246, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
          transform: `perspective(500px) rotateX(60deg) translateZ(-100px)`,
        }} />
      </div>

      {/* Floating 3D Particles */}
      {[...Array(30)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: Math.random() * 6 + 2 + 'px',
            height: Math.random() * 6 + 2 + 'px',
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            background: `radial-gradient(circle, ${
              ['#8b5cf6', '#ec4899', '#06b6d4', '#10b981'][Math.floor(Math.random() * 4)]
            }, transparent)`,
          }}
          animate={{
            y: [0, -50, 0],
            x: [0, Math.random() * 30 - 15, 0],
            opacity: [0.2, 1, 0.2],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: 4 + Math.random() * 3,
            repeat: Infinity,
            delay: Math.random() * 2,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Animated Gradient Orbs with 3D effect */}
      <motion.div
        className="absolute top-20 left-20 w-96 h-96 rounded-full mix-blend-screen filter blur-3xl opacity-40"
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
          ease: 'linear',
        }}
      />
      <motion.div
        className="absolute bottom-20 right-20 w-96 h-96 rounded-full mix-blend-screen filter blur-3xl opacity-40"
        style={{
          background: 'radial-gradient(circle, #06b6d4, #10b981)',
          transform: `translate(${-mousePosition.x}px, ${-mousePosition.y}px)`,
        }}
        animate={{
          scale: [1, 1.4, 1],
          rotate: [360, 180, 0],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: 'linear',
        }}
      />

      {/* Main Container - Split Screen with 3D Transform */}
      <div className="w-full max-w-6xl flex flex-col lg:flex-row gap-8 items-center relative z-10">
        {/* Left Side - 3D Interview Illustration */}
        <motion.div
          className="hidden lg:flex lg:w-1/2 flex-col justify-center items-center text-white p-8"
          initial={{ opacity: 0, x: -100, rotateY: -30 }}
          animate={{ opacity: 1, x: 0, rotateY: 0 }}
          transition={{ duration: 1, type: 'spring', stiffness: 50 }}
          style={{
            transform: `perspective(1000px) rotateY(${mousePosition.x * 0.5}deg) rotateX(${-mousePosition.y * 0.5}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* 3D Floating Card Stack */}
          <div className="relative w-full max-w-md" style={{ transformStyle: 'preserve-3d' }}>
            {/* Background Glow */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl blur-3xl opacity-30"
              animate={{
                scale: [1, 1.2, 1],
                rotate: [0, 180, 360],
              }}
              transition={{
                duration: 10,
                repeat: Infinity,
              }}
            />
            
            {/* Main 3D Card */}
            <motion.div
              className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-2xl rounded-3xl p-12 border border-white/20 shadow-2xl"
              style={{
                transform: 'translateZ(50px)',
                boxShadow: '0 50px 100px -20px rgba(139, 92, 246, 0.5)',
              }}
              animate={{
                y: [0, -20, 0],
              }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              {/* Central Icon with Pulse */}
              <motion.div
                className="relative"
                animate={{
                  scale: [1, 1.1, 1],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                }}
              >
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full blur-2xl opacity-50"
                  animate={{
                    scale: [1, 1.5, 1],
                    opacity: [0.5, 0.8, 0.5],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                  }}
                />
                <FiVideo className="relative text-9xl mx-auto text-white drop-shadow-2xl" />
              </motion.div>
              
              {/* Orbiting Feature Icons */}
              {[
                { Icon: FiFileText, color: 'from-blue-400 to-cyan-400', delay: 0 },
                { Icon: FiAward, color: 'from-purple-400 to-pink-400', delay: 0.5 },
                { Icon: FiTrendingUp, color: 'from-yellow-400 to-orange-400', delay: 1 },
                { Icon: FiTarget, color: 'from-green-400 to-emerald-400', delay: 1.5 },
                { Icon: FiZap, color: 'from-red-400 to-rose-400', delay: 2 },
                { Icon: FiStar, color: 'from-indigo-400 to-purple-400', delay: 2.5 },
              ].map(({ Icon, color, delay }, index) => {
                const angle = (index / 6) * Math.PI * 2;
                const radius = 120;
                return (
                  <motion.div
                    key={index}
                    className={`absolute bg-gradient-to-br ${color} p-4 rounded-2xl shadow-2xl`}
                    style={{
                      transform: 'translateZ(30px)',
                    }}
                    animate={{
                      x: [
                        Math.cos(angle) * radius,
                        Math.cos(angle + Math.PI * 2) * radius,
                      ],
                      y: [
                        Math.sin(angle) * radius,
                        Math.sin(angle + Math.PI * 2) * radius,
                      ],
                      rotate: [0, 360],
                      scale: [1, 1.2, 1],
                    }}
                    transition={{
                      duration: 10,
                      repeat: Infinity,
                      delay: delay,
                      ease: 'linear',
                    }}
                  >
                    <Icon className="text-3xl text-white" />
                  </motion.div>
                );
              })}
            </motion.div>
          </div>

          {/* Animated Feature Cards */}
          <motion.div
            className="mt-16 space-y-4 w-full max-w-md"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            {[
              { icon: FiVideo, title: 'AI Video Analysis', desc: 'Real-time performance tracking', color: 'from-blue-500 to-cyan-500' },
              { icon: FiFileText, title: 'ATS Resume Checker', desc: 'Optimize for success', color: 'from-purple-500 to-pink-500' },
              { icon: FiUsers, title: 'Expert Feedback', desc: 'Detailed insights', color: 'from-green-500 to-emerald-500' },
            ].map((feature, index) => (
              <motion.div
                key={index}
                className="flex items-center space-x-4 bg-white/10 backdrop-blur-xl rounded-2xl p-5 border border-white/20 shadow-xl"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1 + index * 0.2 }}
                whileHover={{
                  x: 15,
                  scale: 1.05,
                  backgroundColor: 'rgba(255, 255, 255, 0.15)',
                  boxShadow: '0 20px 40px -10px rgba(139, 92, 246, 0.5)',
                }}
                style={{
                  transform: `translateZ(${20 + index * 10}px)`,
                }}
              >
                <motion.div
                  className={`bg-gradient-to-br ${feature.color} p-4 rounded-xl shadow-lg`}
                  whileHover={{ rotate: 360, scale: 1.1 }}
                  transition={{ duration: 0.6 }}
                >
                  <feature.icon className="text-2xl text-white" />
                </motion.div>
                <div>
                  <h3 className="font-bold text-lg">{feature.title}</h3>
                  <p className="text-sm text-white/80">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Right Side - 3D Login Form */}
        <motion.div
          className="w-full lg:w-1/2 relative"
          initial={{ opacity: 0, x: 100, rotateY: 30 }}
          animate={{ opacity: 1, x: 0, rotateY: 0 }}
          transition={{ duration: 1, type: 'spring', stiffness: 50 }}
          style={{
            transform: `perspective(1000px) rotateY(${-mousePosition.x * 0.3}deg) rotateX(${mousePosition.y * 0.3}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Glassmorphism Card with 3D depth */}
          <motion.div
            className="bg-white/10 backdrop-blur-2xl rounded-3xl shadow-2xl p-10 border border-white/20 relative overflow-hidden"
            style={{
              transform: 'translateZ(50px)',
              boxShadow: '0 50px 100px -20px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.1)',
            }}
            whileHover={{
              boxShadow: '0 60px 120px -20px rgba(139, 92, 246, 0.6)',
            }}
          >
            {/* Animated Background Pattern */}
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

            {/* Floating Decorative Elements */}
            <motion.div
              className="absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full opacity-20 blur-3xl"
              animate={{
                scale: [1, 1.3, 1],
                rotate: [0, 180, 360],
              }}
              transition={{
                duration: 15,
                repeat: Infinity,
              }}
            />
            <motion.div
              className="absolute -bottom-10 -left-10 w-32 h-32 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full opacity-20 blur-3xl"
              animate={{
                scale: [1, 1.4, 1],
                rotate: [360, 180, 0],
              }}
              transition={{
                duration: 18,
                repeat: Infinity,
              }}
            />

        <motion.div
          className="text-center mb-10 relative z-10"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, type: 'spring', stiffness: 100 }}
        >
          {/* 3D Floating Logo */}
          <motion.div
            className="inline-block mb-6"
            style={{
              transform: 'translateZ(80px)',
            }}
            animate={{
              rotateY: [0, 360],
              y: [0, -10, 0],
            }}
            transition={{
              rotateY: { duration: 8, repeat: Infinity, ease: 'linear' },
              y: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
            }}
          >
            <motion.div
              className="w-20 h-20 mx-auto bg-gradient-to-br from-purple-500 via-pink-500 to-blue-500 rounded-3xl flex items-center justify-center shadow-2xl relative"
              whileHover={{ scale: 1.1, rotate: 180 }}
              transition={{ duration: 0.6 }}
            >
              <motion.div
                className="absolute inset-0 bg-gradient-to-br from-purple-400 to-pink-400 rounded-3xl blur-xl opacity-50"
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.5, 0.8, 0.5],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                }}
              />
              <FiCheckCircle className="text-white text-4xl relative z-10" />
            </motion.div>
          </motion.div>

          {/* Animated Title with Gradient */}
          <motion.h1
            className="text-5xl font-black mb-3 text-white"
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
            Welcome Back!
          </motion.h1>
          <motion.p
            className="text-gray-300 text-base"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            Sign in to continue your journey to success
          </motion.p>
        </motion.div>

        <AnimatePresence>
          {error && (
            <motion.div
              className="bg-gradient-to-r from-red-500/20 to-pink-500/20 backdrop-blur-sm border-l-4 border-red-500 text-white px-5 py-4 rounded-xl mb-6 shadow-lg relative z-10"
              initial={{ opacity: 0, x: -50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 200 }}
              style={{
                boxShadow: '0 10px 30px -10px rgba(239, 68, 68, 0.5)',
              }}
            >
              <div className="flex items-center">
                <motion.span
                  className="mr-3 text-2xl"
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 0.5, repeat: 3 }}
                >
                  ⚠️
                </motion.span>
                <span className="font-medium">{error}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.form
          onSubmit={handleSubmit}
          className="space-y-6 relative z-10"
          animate={shake ? shakeAnimation : {}}
        >
          {/* Email Input with 3D Effect */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, type: 'spring' }}
            style={{
              transform: focusedField === 'email' ? 'translateZ(20px)' : 'translateZ(0px)',
            }}
          >
            <label className="block text-white mb-2 font-bold text-sm tracking-wide">Email Address</label>
            <motion.div
              className="relative group"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              {/* Glow Effect */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl opacity-0 blur-xl"
                animate={{
                  opacity: focusedField === 'email' ? 0.4 : 0,
                }}
                transition={{ duration: 0.3 }}
              />
              
              {/* Icon */}
              <motion.div
                className="absolute left-5 top-1/2 transform -translate-y-1/2 z-10"
                animate={{
                  scale: focusedField === 'email' ? 1.2 : 1,
                  rotate: focusedField === 'email' ? 360 : 0,
                }}
                transition={{ duration: 0.5 }}
              >
                <FiMail className={`text-xl transition-colors duration-300 ${
                  focusedField === 'email' ? 'text-purple-400' : 'text-gray-400'
                }`} />
              </motion.div>
              
              {/* Input */}
              <input
                type="email"
                className="w-full pl-14 pr-5 py-4 bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-2xl focus:outline-none focus:border-purple-400 transition-all duration-300 text-white placeholder-gray-400 font-medium"
                placeholder="your.email@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField('')}
                required
              />
            </motion.div>
          </motion.div>

          {/* Password Input with 3D Effect */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, type: 'spring' }}
            style={{
              transform: focusedField === 'password' ? 'translateZ(20px)' : 'translateZ(0px)',
            }}
          >
            <label className="block text-white mb-2 font-bold text-sm tracking-wide">Password</label>
            <motion.div
              className="relative group"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              {/* Glow Effect */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-pink-500 to-blue-500 rounded-2xl opacity-0 blur-xl"
                animate={{
                  opacity: focusedField === 'password' ? 0.4 : 0,
                }}
                transition={{ duration: 0.3 }}
              />
              
              {/* Lock Icon */}
              <motion.div
                className="absolute left-5 top-1/2 transform -translate-y-1/2 z-10"
                animate={{
                  scale: focusedField === 'password' ? 1.2 : 1,
                  rotate: focusedField === 'password' ? [0, -10, 10, 0] : 0,
                }}
                transition={{ duration: 0.5 }}
              >
                <FiLock className={`text-xl transition-colors duration-300 ${
                  focusedField === 'password' ? 'text-pink-400' : 'text-gray-400'
                }`} />
              </motion.div>
              
              {/* Input */}
              <input
                type={showPassword ? 'text' : 'password'}
                className="w-full pl-14 pr-14 py-4 bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-2xl focus:outline-none focus:border-pink-400 transition-all duration-300 text-white placeholder-gray-400 font-medium"
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField('')}
                required
              />
              
              {/* Eye Icon */}
              <motion.button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-5 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-pink-400 transition-colors z-10"
                whileHover={{ scale: 1.2, rotate: 180 }}
                whileTap={{ scale: 0.9 }}
              >
                {showPassword ? <FiEyeOff className="text-xl" /> : <FiEye className="text-xl" />}
              </motion.button>
            </motion.div>
          </motion.div>

          {/* Remember Me & Forgot Password */}
          <motion.div
            className="flex items-center justify-between"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <motion.label
              className="flex items-center cursor-pointer group"
              whileHover={{ scale: 1.05, x: 5 }}
              whileTap={{ scale: 0.95 }}
            >
              <input
                type="checkbox"
                className="mr-3 w-5 h-5 accent-purple-500 cursor-pointer rounded"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span className="text-sm text-gray-300 group-hover:text-white transition-colors font-medium">
                Remember me
              </span>
            </motion.label>
            <motion.div whileHover={{ scale: 1.05, x: -5 }} whileTap={{ scale: 0.95 }}>
              <Link
                to="/forgot-password"
                className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 hover:from-purple-300 hover:to-pink-300 transition-all"
              >
                Forgot Password?
              </Link>
            </motion.div>
          </motion.div>

          {/* 3D Submit Button */}
          <motion.button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-white font-black py-5 rounded-2xl relative overflow-hidden group shadow-2xl"
            whileHover={{ scale: 1.03, y: -3 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            style={{
              backgroundSize: '200% 200%',
              boxShadow: '0 20px 40px -10px rgba(139, 92, 246, 0.6)',
              transform: 'translateZ(30px)',
            }}
          >
            {/* Animated Shine Effect */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
              initial={{ x: '-100%' }}
              animate={{
                x: loading ? ['100%', '-100%'] : '100%',
              }}
              transition={{
                duration: 1.5,
                repeat: loading ? Infinity : 0,
                ease: 'linear',
              }}
            />
            
            {/* Button Content */}
            <span className="relative z-10 flex items-center justify-center text-lg tracking-wide">
              {loading ? (
                <>
                  <motion.div
                    className="w-6 h-6 border-3 border-white border-t-transparent rounded-full mr-3"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                  />
                  Signing in...
                </>
              ) : (
                <>
                  <motion.span
                    animate={{ x: [0, 5, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    Sign In
                  </motion.span>
                  <motion.span
                    className="ml-3 text-2xl"
                    animate={{ x: [0, 8, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    →
                  </motion.span>
                </>
              )}
            </span>
            
            {/* Glow Effect on Hover */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-purple-400 to-pink-400 opacity-0 group-hover:opacity-30 blur-xl transition-opacity"
            />
          </motion.button>
        </motion.form>

        {/* Divider & Sign Up Link */}
        <motion.div
          className="mt-10 text-center relative z-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/20"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-transparent text-gray-300 font-medium">New to our platform?</span>
            </div>
          </div>
          
          <motion.div
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
          >
            <Link
              to="/signup"
              className="inline-block px-10 py-4 border-2 border-purple-400 text-white font-bold rounded-2xl hover:bg-purple-500 hover:border-purple-500 transition-all duration-300 shadow-lg hover:shadow-purple-500/50"
              style={{
                boxShadow: '0 10px 30px -10px rgba(139, 92, 246, 0.4)',
              }}
            >
              Create Account
            </Link>
          </motion.div>
        </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
