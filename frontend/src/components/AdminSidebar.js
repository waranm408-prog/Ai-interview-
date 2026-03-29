import React from 'react';
import { NavLink } from 'react-router-dom';
import { FiHome, FiUsers, FiFileText, FiVideo, FiCheckCircle, FiClock, FiBarChart2, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const AdminSidebar = () => {
  const { logout } = useAuth();

  const menuItems = [
    { path: '/admin/dashboard', icon: FiHome, label: 'Dashboard' },
    { path: '/admin/users', icon: FiUsers, label: 'Users' },
    { path: '/admin/questions', icon: FiFileText, label: 'Questions' },
    { path: '/admin/interviews', icon: FiVideo, label: 'Interviews' },
    { path: '/admin/ats-reports', icon: FiCheckCircle, label: 'ATS Reports' },
    { path: '/admin/login-history', icon: FiClock, label: 'Login History' },
    { path: '/admin/analytics', icon: FiBarChart2, label: 'Analytics' },
  ];

  return (
    <div className="h-screen w-64 bg-gradient-to-b from-gray-800 to-gray-900 text-white fixed left-0 top-0 shadow-2xl">
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-2">Admin Panel</h1>
        <p className="text-sm text-gray-400 mb-8">AI Interview Analyzer</p>
        
        <nav className="space-y-2">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                  isActive
                    ? 'bg-indigo-600 shadow-lg transform scale-105'
                    : 'hover:bg-gray-700 hover:translate-x-2'
                }`
              }
            >
              <item.icon className="text-xl" />
              <span className="font-medium">{item.label}</span>
            </NavLink>
          ))}
          
          <button
            onClick={logout}
            className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-red-600 transition-all duration-300 w-full mt-8"
          >
            <FiLogOut className="text-xl" />
            <span className="font-medium">Logout</span>
          </button>
        </nav>
      </div>
    </div>
  );
};

export default AdminSidebar;
