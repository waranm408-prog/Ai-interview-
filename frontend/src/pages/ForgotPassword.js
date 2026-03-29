import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMail, FiLock, FiKey, FiShield, FiCheckCircle, FiArrowLeft, FiRefreshCw } from 'react-icons/fi';
import { authAPI } from '../services/api';

const ForgotPassword = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [userId, setUserId] = useState(null);
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [focusedField, setFocusedField] = useState('');

  const startTimer = () => {
    setCanResend(false);
    setTimer(60);
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await authAPI.forgotPassword(email);
      setUserId(response.data.user_id);
      setStep(2);
      startTimer();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await authAPI.verifyOTP(userId, otp);
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await authAPI.resetPassword({ email, new_password: newPassword });
      alert('Password reset successful! Please login with your new password.');
      window.location.href = '/login';
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  const stepIcons = [
    { icon: FiMail, color: 'from-blue-500 to-cyan-500', label: 'Email' },
    { icon: FiKey, color: 'from-purple-500 to-pink-500', label: 'OTP' },
    { icon: FiLock, color: 'from-green-500 to-emerald-500', label: 'Reset' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background particles */}
      {[...Array(15)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 bg-white rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -40, 0],
            opacity: [0.2, 0.9, 0.2],
            scale: [1, 2, 1],
          }}
          transition={{
            duration: 4 + Math.random() * 3,
            repeat: Infinity,
            delay: Math.random() * 3,
          }}
        />
      ))}

      {/* Animated gradient orbs */}
      <motion.div
        className="absolute top-20 left-20 w-96 h-96 bg-gradient-to-r from-cyan-400 to-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30"
        animate={{
          scale: [1, 1.4, 1],
          x: [0, 80, 0],
          y: [0, 60, 0],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      <motion.div
        className="absolute bottom-20 right-20 w-96 h-96 bg-gradient-to-r from-purple-400 to-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30"
        animate={{
          scale: [1, 1.5, 1],
          x: [0, -80, 0],
          y: [0, -60, 0],
        }}
        transition={{
          duration: 26,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      <motion.div
        className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl w-full max-w-lg p-10 relative z-10 border border-white/20"
        initial={{ opacity: 0, scale: 0.9, y: 50 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, type: 'spring', stiffness: 100 }}
        style={{
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.1)',
        }}
      >
        {/* Decorative elements */}
        <motion.div
          className="absolute -top-10 -right-10 w-20 h-20 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full opacity-60 blur-xl"
          animate={{
            scale: [1, 1.3, 1],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
          }}
        />
        <motion.div
          className="absolute -bottom-10 -left-10 w-20 h-20 bg-gradient-to-br from-purple-400 to-indigo-500 rounded-full opacity-60 blur-xl"
          animate={{
            scale: [1, 1.4, 1],
            rotate: [360, 180, 0],
          }}
          transition={{
            duration: 14,
            repeat: Infinity,
          }}
        />

        {/* Header */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, type: 'spring' }}
        >
          <motion.div
            className="inline-block mb-4"
            animate={{
              rotate: [0, -10, 10, 0],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <div className="w-16 h-16 mx-auto bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
              <FiShield className="text-white text-3xl" />
            </div>
          </motion.div>
          <motion.h1
            className="text-4xl font-bold mb-2"
            style={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 50%, #6366f1 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundSize: '200% 200%',
            }}
            animate={{
              backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: 'linear',
            }}
          >
            Reset Password
          </motion.h1>
          <motion.p
            className="text-gray-600 text-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            {step === 1 && 'Enter your email to receive OTP'}
            {step === 2 && 'Enter the verification code'}
            {step === 3 && 'Create your new password'}
          </motion.p>
        </motion.div>

        {/* Progress Steps */}
        <div className="flex justify-between items-center mb-8">
          {stepIcons.map((item, index) => {
            const stepNumber = index + 1;
            const isActive = step === stepNumber;
            const isCompleted = step > stepNumber;
            const Icon = item.icon;

            return (
              <React.Fragment key={stepNumber}>
                <motion.div
                  className="flex flex-col items-center"
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                >
                  <motion.div
                    className={`w-14 h-14 rounded-full flex items-center justify-center relative ${
                      isCompleted
                        ? 'bg-gradient-to-br from-green-500 to-emerald-500'
                        : isActive
                        ? `bg-gradient-to-br ${item.color}`
                        : 'bg-gray-200'
                    }`}
                    animate={{
                      scale: isActive ? [1, 1.1, 1] : 1,
                    }}
                    transition={{
                      duration: 2,
                      repeat: isActive ? Infinity : 0,
                    }}
                  >
                    {isCompleted ? (
                      <FiCheckCircle className="text-white text-2xl" />
                    ) : (
                      <Icon className={`text-2xl ${isActive ? 'text-white' : 'text-gray-400'}`} />
                    )}
                    {isActive && (
                      <motion.div
                        className="absolute inset-0 rounded-full border-2 border-white"
                        animate={{
                          scale: [1, 1.3, 1],
                          opacity: [1, 0, 1],
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                        }}
                      />
                    )}
                  </motion.div>
                  <span className={`text-xs mt-2 font-medium ${isActive || isCompleted ? 'text-indigo-600' : 'text-gray-400'}`}>
                    {item.label}
                  </span>
                </motion.div>
                {index < stepIcons.length - 1 && (
                  <motion.div
                    className="flex-1 h-1 mx-2 rounded-full overflow-hidden bg-gray-200"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                  >
                    <motion.div
                      className={`h-full bg-gradient-to-r ${item.color}`}
                      initial={{ width: '0%' }}
                      animate={{ width: step > stepNumber ? '100%' : '0%' }}
                      transition={{ duration: 0.5 }}
                    />
                  </motion.div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        <AnimatePresence>
          {error && (
            <motion.div
              className="bg-gradient-to-r from-red-50 to-pink-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-lg mb-6 shadow-sm"
              initial={{ opacity: 0, x: -50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 200 }}
            >
              <div className="flex items-center">
                <span className="mr-2">⚠️</span>
                {error}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {/* Step 1: Email Input */}
          {step === 1 && (
            <motion.form
              key="step1"
              onSubmit={handleSendOTP}
              className="space-y-6"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <label className="block text-gray-700 mb-2 font-semibold text-sm">Email Address</label>
                <motion.div
                  className="relative group"
                  animate={{
                    scale: focusedField === 'email' ? 1.02 : 1,
                  }}
                  transition={{ duration: 0.2 }}
                >
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-xl opacity-0 blur-sm transition-opacity"
                    animate={{
                      opacity: focusedField === 'email' ? 0.2 : 0,
                    }}
                  />
                  <FiMail className={`absolute left-4 top-1/2 transform -translate-y-1/2 transition-all duration-300 ${
                    focusedField === 'email' ? 'text-indigo-600 scale-110' : 'text-gray-400'
                  }`} />
                  <input
                    type="email"
                    className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                    placeholder="your.email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField('')}
                    required
                  />
                </motion.div>
              </motion.div>

              <motion.button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white font-bold py-4 rounded-xl relative overflow-hidden group shadow-lg hover:shadow-2xl transition-all duration-300"
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600"
                  initial={{ x: '100%' }}
                  animate={{
                    x: loading ? ['100%', '-100%'] : '100%',
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: loading ? Infinity : 0,
                    ease: 'linear',
                  }}
                />
                <span className="relative z-10 flex items-center justify-center">
                  {loading ? (
                    <>
                      <motion.div
                        className="w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      />
                      Sending OTP...
                    </>
                  ) : (
                    <>
                      Send OTP
                      <motion.span
                        className="ml-2"
                        animate={{ x: [0, 5, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        →
                      </motion.span>
                    </>
                  )}
                </span>
              </motion.button>
            </motion.form>
          )}

          {/* Step 2: OTP Verification */}
          {step === 2 && (
            <motion.form
              key="step2"
              onSubmit={handleVerifyOTP}
              className="space-y-6"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <label className="block text-gray-700 mb-2 font-semibold text-sm text-center">
                  Enter 6-Digit Code
                </label>
                <motion.input
                  type="text"
                  className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 transition-all duration-300 bg-white/50 backdrop-blur-sm text-center text-3xl tracking-[1em] font-bold"
                  placeholder="000000"
                  maxLength="6"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  whileFocus={{ scale: 1.02 }}
                  required
                />
              </motion.div>

              <motion.div
                className="text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                {canResend ? (
                  <motion.button
                    type="button"
                    onClick={handleSendOTP}
                    className="text-indigo-600 hover:text-indigo-700 font-semibold flex items-center justify-center mx-auto"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <FiRefreshCw className="mr-2" />
                    Resend OTP
                  </motion.button>
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <motion.div
                      className="w-12 h-12 rounded-full border-4 border-gray-200 border-t-indigo-600"
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 60,
                        repeat: 0,
                        ease: 'linear',
                      }}
                    />
                    <p className="text-gray-600 font-medium">
                      Resend in <span className="text-indigo-600 font-bold">{timer}s</span>
                    </p>
                  </div>
                )}
              </motion.div>

              <motion.button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white font-bold py-4 rounded-xl relative overflow-hidden group shadow-lg hover:shadow-2xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                whileHover={{ scale: otp.length === 6 ? 1.02 : 1, y: otp.length === 6 ? -2 : 0 }}
                whileTap={{ scale: otp.length === 6 ? 0.98 : 1 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <span className="relative z-10 flex items-center justify-center">
                  {loading ? (
                    <>
                      <motion.div
                        className="w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      />
                      Verifying...
                    </>
                  ) : (
                    'Verify OTP'
                  )}
                </span>
              </motion.button>
            </motion.form>
          )}

          {/* Step 3: Reset Password */}
          {step === 3 && (
            <motion.form
              key="step3"
              onSubmit={handleResetPassword}
              className="space-y-6"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <label className="block text-gray-700 mb-2 font-semibold text-sm">New Password</label>
                <motion.div
                  className="relative group"
                  animate={{
                    scale: focusedField === 'newPassword' ? 1.02 : 1,
                  }}
                  transition={{ duration: 0.2 }}
                >
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-500 rounded-xl opacity-0 blur-sm transition-opacity"
                    animate={{
                      opacity: focusedField === 'newPassword' ? 0.2 : 0,
                    }}
                  />
                  <FiLock className={`absolute left-4 top-1/2 transform -translate-y-1/2 transition-all duration-300 ${
                    focusedField === 'newPassword' ? 'text-green-600 scale-110' : 'text-gray-400'
                  }`} />
                  <input
                    type="password"
                    className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    onFocus={() => setFocusedField('newPassword')}
                    onBlur={() => setFocusedField('')}
                    required
                  />
                </motion.div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <label className="block text-gray-700 mb-2 font-semibold text-sm">Confirm Password</label>
                <motion.div
                  className="relative group"
                  animate={{
                    scale: focusedField === 'confirmPassword' ? 1.02 : 1,
                  }}
                  transition={{ duration: 0.2 }}
                >
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-green-500 rounded-xl opacity-0 blur-sm transition-opacity"
                    animate={{
                      opacity: focusedField === 'confirmPassword' ? 0.2 : 0,
                    }}
                  />
                  <FiLock className={`absolute left-4 top-1/2 transform -translate-y-1/2 transition-all duration-300 ${
                    focusedField === 'confirmPassword' ? 'text-emerald-600 scale-110' : 'text-gray-400'
                  }`} />
                  <input
                    type="password"
                    className="w-full pl-12 pr-4 py-3.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-emerald-500 transition-all duration-300 bg-white/50 backdrop-blur-sm"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    onFocus={() => setFocusedField('confirmPassword')}
                    onBlur={() => setFocusedField('')}
                    required
                  />
                </motion.div>
              </motion.div>

              <motion.button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 text-white font-bold py-4 rounded-xl relative overflow-hidden group shadow-lg hover:shadow-2xl transition-all duration-300"
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-teal-600 via-emerald-600 to-green-600"
                  initial={{ x: '100%' }}
                  animate={{
                    x: loading ? ['100%', '-100%'] : '100%',
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: loading ? Infinity : 0,
                    ease: 'linear',
                  }}
                />
                <span className="relative z-10 flex items-center justify-center">
                  {loading ? (
                    <>
                      <motion.div
                        className="w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      />
                      Resetting Password...
                    </>
                  ) : (
                    <>
                      <FiCheckCircle className="mr-2" />
                      Reset Password
                    </>
                  )}
                </span>
              </motion.button>
            </motion.form>
          )}
        </AnimatePresence>

        <motion.div
          className="mt-8 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              to="/login"
              className="inline-flex items-center text-indigo-600 hover:text-indigo-700 font-semibold transition-colors"
            >
              <FiArrowLeft className="mr-2" />
              Back to Login
            </Link>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
