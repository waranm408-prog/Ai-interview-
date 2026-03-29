import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHome, FiFileText, FiVideo, FiCheckCircle, FiBarChart2, FiUser, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { logout } = useAuth();

  const menuItems = [
    { path: '/dashboard', icon: FiHome, label: 'Dashboard' },
    { path: '/aptitude', icon: FiFileText, label: 'Aptitude Test' },
    { path: '/interview', icon: FiVideo, label: 'Interview Session' },
    { path: '/ats', icon: FiCheckCircle, label: 'ATS Resume Checker' },
    { path: '/results', icon: FiBarChart2, label: 'Results' },
    { path: '/profile', icon: FiUser, label: 'Profile' },
  ];

  return (
    <motion.div
      className="h-screen w-64 bg-gradient-to-b from-indigo-600 to-purple-700 text-white fixed left-0 top-0 shadow-2xl"
      initial={{ x: -300 }}
      animate={{ x: 0 }}
      transition={{ duration: 0.5, type: 'spring', stiffness: 100 }}
    >
      <div className="p-6">
        <motion.h1
          className="text-2xl font-bold mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          AI Interview Analyzer
        </motion.h1>
        
        <nav className="space-y-2">
          {menuItems.map((item, index) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                  isActive
                    ? 'bg-white text-indigo-600 shadow-lg'
                    : 'hover:bg-white/10'
                }`
              }
            >
              {({ isActive }) => (
                <motion.div
                  className="flex items-center space-x-3 w-full"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index }}
                  whileHover={{ x: 5 }}
                >
                  <item.icon className="text-xl" />
                  <span className="font-medium">{item.label}</span>
                </motion.div>
              )}
            </NavLink>
          ))}
          
          <motion.button
            onClick={logout}
            className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-red-500 transition-all duration-300 w-full mt-8"
            whileHover={{ scale: 1.05, x: 5 }}
            whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <FiLogOut className="text-xl" />
            <span className="font-medium">Logout</span>
          </motion.button>
        </nav>
      </div>
    </motion.div>
  );
};

export default Sidebar;
