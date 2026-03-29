import React from 'react';
import { motion } from 'framer-motion';

const Button3D = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  size = 'md',
  className = '',
  disabled = false,
  icon = null,
}) => {
  const variants = {
    primary: 'bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600',
    secondary: 'bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600',
    success: 'bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600',
    danger: 'bg-gradient-to-r from-red-600 via-pink-600 to-rose-600',
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      className={`
        relative overflow-hidden rounded-2xl font-bold text-white
        ${variants[variant]} ${sizes[size]} ${className}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
      `}
      style={{
        transformStyle: 'preserve-3d',
        backgroundSize: '200% 200%',
      }}
      initial={{ backgroundPosition: '0% 50%' }}
      whileHover={!disabled ? {
        scale: 1.05,
        rotateX: -5,
        y: -5,
        boxShadow: '0 20px 40px -10px rgba(139, 92, 246, 0.6)',
        backgroundPosition: '100% 50%',
      } : {}}
      whileTap={!disabled ? {
        scale: 0.95,
        rotateX: 5,
        y: 2,
        boxShadow: '0 5px 15px -5px rgba(139, 92, 246, 0.3)',
      } : {}}
      transition={{
        duration: 0.2,
        backgroundPosition: { duration: 0.5 },
      }}
    >
      {/* Shine effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
        initial={{ x: '-100%' }}
        whileHover={{ x: '100%' }}
        transition={{ duration: 0.6 }}
      />
      
      {/* Button content */}
      <span className="relative z-10 flex items-center justify-center gap-2">
        {icon && <span>{icon}</span>}
        {children}
      </span>
      
      {/* Glow effect */}
      <motion.div
        className="absolute inset-0 rounded-2xl opacity-0"
        style={{
          background: 'radial-gradient(circle, rgba(255,255,255,0.3), transparent)',
        }}
        whileHover={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      />
    </motion.button>
  );
};

export default Button3D;
