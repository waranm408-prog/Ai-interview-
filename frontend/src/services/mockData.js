// Mock data removed - using real API endpoints
// All data now comes from backend API

export const mockUsers = [];
export const mockQuestions = [];
export const mockAnalytics = {};

// Mock API functions removed - use real API from api.js
export const mockAPI = {
  login: () => { throw new Error('Use real API'); },
  register: () => { throw new Error('Use real API'); },
  getDashboardOverview: () => { throw new Error('Use real API'); },
  getQuestions: () => { throw new Error('Use real API'); },
  submitTest: () => { throw new Error('Use real API'); },
  analyzeResume: () => { throw new Error('Use real API'); },
  getUsers: () => { throw new Error('Use real API'); },
  getAnalytics: () => { throw new Error('Use real API'); },
};
