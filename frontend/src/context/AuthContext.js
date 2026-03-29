import { createContext, useState, useContext, useEffect } from 'react';
import { validateToken, clearAuth } from '../utils/tokenHelper';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      // Validate token
      const validation = validateToken(token);
      
      if (validation.valid) {
        console.log('✅ Token is valid');
        setUser(JSON.parse(userData));
      } else {
        console.warn('⚠️ Token validation failed:', validation.reason);
        
        if (validation.expired) {
          console.log('🔄 Token expired, clearing auth data');
          clearAuth();
          setUser(null);
          
          // Only redirect if on protected route
          const publicRoutes = ['/login', '/signup', '/forgot-password'];
          if (!publicRoutes.includes(window.location.pathname)) {
            alert('Your session has expired. Please login again.');
            window.location.href = '/login';
          }
        } else {
          // Invalid token format
          console.log('❌ Invalid token format, clearing auth data');
          clearAuth();
          setUser(null);
        }
      }
    }
    
    setLoading(false);
  }, []);

  const login = (userData, token) => {
    console.log('🔐 Login function called');
    console.log('User data:', userData);
    console.log('Token:', token ? 'Present' : 'Missing');
    console.log('User role:', userData?.role);
    
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    
    console.log('✅ Data saved to localStorage');
    
    // Force redirect based on role
    setTimeout(() => {
      if (userData.role === 'admin') {
        console.log('🔄 Redirecting to admin dashboard...');
        window.location.href = '/admin/dashboard';
      } else {
        console.log('🔄 Redirecting to user dashboard...');
        window.location.href = '/dashboard';
      }
    }, 100);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/login';
  };

  const value = {
    user,
    login,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    loading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
