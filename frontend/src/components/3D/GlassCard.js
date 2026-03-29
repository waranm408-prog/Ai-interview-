import React from 'react';
import { motion } from 'framer-motion';

const GlassCard = ({ children, className = '', blur = 'xl' }) => {
  const blurLevels = {
    sm: 'backdrop-blur-sm',
    md: 'backdrop-blur-md',
    lg: 'backdrop-blur-lg',
    xl: 'backdrop-blur-xl',
    '2xl': 'backdrop-blur-2xl',
  };

  return (
    <motion.div
      className={`
        relative bg-white/10 ${blurLevels[blur]} rounded-3xl 
        border border-white/20 shadow-2xl overflow-hidden
        ${className}
      `}
      style={{
        transformStyle: 'preserve-3d',
      }}
      initial={{ opacity: 0, rotateY: -30, z: -100 }}
      animate={{ opacity: 1, rotateY: 0, z: 0 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      whileHover={{
        scale: 1.02,
        boxShadow: '0 30px 60px -15px rgba(0, 0, 0, 0.3)',
      }}
    >
      {/* Animated gradient border */}
      <motion.div
        className="absolute inset-0 rounded-3xl opacity-50"
        style={{
          background: 'linear-gradient(45deg, #8b5cf6, #ec4899, #06b6d4, #10b981)',
          backgroundSize: '400% 400%',
        }}
        animate={{
          backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
      
      {/* Inner content */}
      <div className="relative bg-slate-900/80 backdrop-blur-xl rounded-3xl p-1">
        <div className="relative z-10">
          {children}
        </div>
      </div>
      
      {/* Shine effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
        initial={{ x: '-100%' }}
        animate={{ x: '200%' }}
        transition={{
          duration: 3,
          repeat: Infinity,
          repeatDelay: 2,
          ease: 'easeInOut',
        }}
      />
    </motion.div>
  );
};

export default GlassCard;
