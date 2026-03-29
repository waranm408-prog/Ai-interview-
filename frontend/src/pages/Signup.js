import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUser, FiMail, FiPhone, FiLock, FiCheck, FiX, FiEye, FiEyeOff, FiUserPlus, FiShield, FiZap, FiAward } from 'react-icons/fi';
import { authAPI } from '../services/api';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [focusedField, setFocusedField] = useState('');
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const navigate = useNavigate();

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

  const getPasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z\d]/.test(password)) strength++;
    return strength;
  };

  const passwordStrength = getPasswordStrength(formData.password);
  const strengthLabels = ['Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = [
    'from-red-500 to-red-600',
    'from-orange-500 to-orange-600',
    'from-yellow-500 to-yellow-600',
    'from-green-500 to-green-600'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (passwordStrength < 2) {
      setError('Please use a stronger password');
      return;
    }

    setLoading(true);
    try {
      await authAPI.register(formData);
      navigate('/login', { state: { message: 'Registration successful! Please login.' } });
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4 lg:p-8 relative overflow-hidden">
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(rgba(139, 92, 246, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(139, 92, 246, 0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px',
          transform: `perspective(500px) rotateX(60deg) translateZ(-100px)`,
        }} />
      </div>

      {[...Array(40)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: Math.random() * 6 + 2 + 'px',
            height: Math.random() * 6 + 2 + 'px',
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            background: `radial-gradient(circle, ${['#8b5cf6', '#ec4899', '#06b6d4'][Math.floor(Math.random() * 3)]}, transparent)`,
          }}
          animate={{
            y: [0, -60, 0],
            opacity: [0.2, 1, 0.2],
            scale: [1, 1.8, 1],
          }}
          transition={{
            duration: 5 + Math.random() * 3,
            repeat: Infinity,
            delay: Math.random() * 2,
          }}
        />
      ))}

      <motion.div
        className="absolute top-20 left-20 w-96 h-96 rounded-full mix-blend-screen filter blur-3xl opacity-40"
        style={{
          background: 'radial-gradient(circle, #ec4899, #8b5cf6)',
          transform: `translate(${mousePosition.x}px, ${mousePosition.y}px)`,
        }}
        animate={{ scale: [1, 1.4, 1], rotate: [0, 180, 360] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
      />

      <div className="w-full max-w-6xl flex flex-col lg:flex-row gap-8 items-center relative z-10">
        <motion.div
          className="hidden lg:flex lg:w-1/2 flex-col justify-center items-center text-white p-8"
          initial={{ opacity: 0, x: -100 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, type: 'spring' }}
          style={{
            transform: `perspective(1000px) rotateY(${mousePosition.x * 0.5}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          <div className="relative w-full max-w-md">
            <motion.div
              className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-2xl rounded-3xl p-12 border border-white/20 shadow-2xl"
              animate={{ y: [0, -20, 0] }}
              transition={{ duration: 6, repeat: Infinity }}
            >
              <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 3, repeat: Infinity }}>
                <FiUserPlus className="text-9xl mx-auto text-white drop-shadow-2xl" />
              </motion.div>
              
              {[
                { Icon: FiShield, color: 'from-blue-400 to-cyan-400', angle: 0 },
                { Icon: FiZap, color: 'from-purple-400 to-pink-400', angle: Math.PI * 2 / 3 },
                { Icon: FiAward, color: 'from-green-400 to-emerald-400', angle: Math.PI * 4 / 3 },
              ].map(({ Icon, color, angle }, index) => (
                <motion.div
                  key={index}
                  className={`absolute bg-gradient-to-br ${color} p-4 rounded-2xl shadow-2xl`}
                  animate={{
                    x: [Math.cos(angle) * 120, Math.cos(angle + Math.PI * 2) * 120],
                    y: [Math.sin(angle) * 120, Math.sin(angle + Math.PI * 2) * 120],
                    rotate: [0, 360],
                  }}
                  transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                >
                  <Icon className="text-3xl text-white" />
                </motion.div>
              ))}
            </motion.div>
          </div>

          <motion.div className="mt-16 space-y-4 w-full max-w-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
            {[
              { icon: FiShield, title: 'Secure & Private', desc: 'Your data is encrypted', color: 'from-blue-500 to-cyan-500' },
              { icon: FiZap, title: 'Instant Access', desc: 'Start immediately', color: 'from-purple-500 to-pink-500' },
              { icon: FiAward, title: 'Premium Features', desc: 'All tools included', color: 'from-green-500 to-emerald-500' },
            ].map((benefit, index) => (
              <motion.div
                key={index}
                className="flex items-center space-x-4 bg-white/10 backdrop-blur-xl rounded-2xl p-5 border border-white/20"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1 + index * 0.2 }}
                whileHover={{ x: 15, scale: 1.05 }}
              >
                <div className={`bg-gradient-to-br ${benefit.color} p-4 rounded-xl`}>
                  <benefit.icon className="text-2xl text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">{benefit.title}</h3>
                  <p className="text-sm text-white/80">{benefit.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        <motion.div
          className="w-full lg:w-1/2 relative"
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, type: 'spring' }}
          style={{
            transform: `perspective(1000px) rotateY(${-mousePosition.x * 0.3}deg)`,
            transformStyle: 'preserve-3d',
          }}
        >
          <motion.div
            className="bg-white/10 backdrop-blur-2xl rounded-3xl shadow-2xl p-10 border border-white/20 relative overflow-hidden"
            style={{ transform: 'translateZ(50px)' }}
          >
            <motion.div
              className="absolute inset-0 opacity-5"
              style={{ backgroundImage: `radial-gradient(circle, #ec4899 1px, transparent 1px)`, backgroundSize: '20px 20px' }}
              animate={{ backgroundPosition: ['0px 0px', '20px 20px'] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            />

            <motion.div className="text-center mb-8 relative z-10" initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <motion.div
                className="inline-block mb-6"
                animate={{ rotateY: [0, 360], y: [0, -10, 0] }}
                transition={{ rotateY: { duration: 8, repeat: Infinity }, y: { duration: 3, repeat: Infinity } }}
              >
                <div className="w-20 h-20 mx-auto bg-gradient-to-br from-pink-500 via-purple-500 to-blue-500 rounded-3xl flex items-center justify-center shadow-2xl">
                  <FiUserPlus className="text-white text-4xl" />
                </div>
              </motion.div>
              <h1 className="text-5xl font-black mb-3 text-white" style={{ textShadow: '0 0 30px rgba(236, 72, 153, 0.5)' }}>
                Join Us Today!
              </h1>
              <p className="text-gray-300 text-base">Create your account and unlock all features</p>
            </motion.div>

            <AnimatePresence>
              {error && (
                <motion.div
                  className="bg-gradient-to-r from-red-500/20 to-pink-500/20 backdrop-blur-sm border-l-4 border-red-500 text-white px-5 py-4 rounded-xl mb-6 shadow-lg relative z-10"
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 50 }}
                >
                  <div className="flex items-center">
                    <span className="mr-3 text-2xl">⚠️</span>
                    <span className="font-medium">{error}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
              <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
                <label className="block text-white mb-2 font-bold text-sm">Full Name</label>
                <div className="relative">
                  <FiUser className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
                  <input
                    type="text"
                    className="w-full pl-14 pr-5 py-4 bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-2xl focus:outline-none focus:border-purple-400 transition-all text-white placeholder-gray-400"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>
                <label className="block text-white mb-2 font-bold text-sm">Email Address</label>
                <div className="relative">
                  <FiMail className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
                  <input
                    type="email"
                    className="w-full pl-14 pr-5 py-4 bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-2xl focus:outline-none focus:border-pink-400 transition-all text-white placeholder-gray-400"
                    placeholder="your.email@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }}>
                <label className="block text-white mb-2 font-bold text-sm">Phone Number</label>
                <div className="relative">
                  <FiPhone className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
                  <input
                    type="tel"
                    className="w-full pl-14 pr-5 py-4 bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-2xl focus:outline-none focus:border-cyan-400 transition-all text-white placeholder-gray-400"
                    placeholder="+1 (555) 000-0000"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                  />
                </div>
              </motion.div>
              <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7 }}>
                <label className="block text-white mb-2 font-bold text-sm">Password</label>
                <div className="relative">
                  <FiLock className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="w-full pl-14 pr-14 py-4 bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-2xl focus:outline-none focus:border-purple-400 transition-all text-white placeholder-gray-400"
                    placeholder="Create a strong password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-5 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-purple-400"
                  >
                    {showPassword ? <FiEyeOff className="text-xl" /> : <FiEye className="text-xl" />}
                  </button>
                </div>
                <AnimatePresence>
                  {formData.password && (
                    <motion.div className="mt-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <div className="flex space-x-1 mb-2">
                        {[...Array(4)].map((_, i) => (
                          <div
                            key={i}
                            className={`h-2 flex-1 rounded-full ${
                              i < passwordStrength ? `bg-gradient-to-r ${strengthColors[passwordStrength - 1]}` : 'bg-gray-600'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-sm font-medium text-white">
                        Password strength: {strengthLabels[passwordStrength - 1] || 'Too weak'}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.8 }}>
                <label className="block text-white mb-2 font-bold text-sm">Confirm Password</label>
                <div className="relative">
                  <FiLock className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    className="w-full pl-14 pr-14 py-4 bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-2xl focus:outline-none focus:border-pink-400 transition-all text-white placeholder-gray-400"
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    required
                  />
                  <AnimatePresence>
                    {formData.confirmPassword && (
                      <motion.div
                        className="absolute right-16 top-1/2 transform -translate-y-1/2"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                      >
                        {formData.password === formData.confirmPassword ? (
                          <FiCheck className="text-green-400 text-2xl" />
                        ) : (
                          <FiX className="text-red-400 text-2xl" />
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-5 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-pink-400"
                  >
                    {showConfirmPassword ? <FiEyeOff className="text-xl" /> : <FiEye className="text-xl" />}
                  </button>
                </div>
              </motion.div>

              <motion.button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-pink-600 via-purple-600 to-blue-600 text-white font-black py-5 rounded-2xl relative overflow-hidden shadow-2xl mt-6"
                whileHover={{ scale: 1.03, y: -3 }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
              >
                <span className="relative z-10 flex items-center justify-center text-lg">
                  {loading ? (
                    <>
                      <motion.div
                        className="w-6 h-6 border-3 border-white border-t-transparent rounded-full mr-3"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                      />
                      Creating Account...
                    </>
                  ) : (
                    <>
                      Create Account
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
              </motion.button>
            </form>

            <motion.div className="mt-8 text-center relative z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/20"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-transparent text-gray-300 font-medium">Already have an account?</span>
                </div>
              </div>
              <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
                <Link
                  to="/login"
                  className="inline-block px-10 py-4 border-2 border-pink-400 text-white font-bold rounded-2xl hover:bg-pink-500 hover:border-pink-500 transition-all duration-300 shadow-lg"
                >
                  Sign In
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default Signup;
