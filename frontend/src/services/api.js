import axios from 'axios';
import { mockAPI } from './mockData';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const USE_MOCK_DATA = process.env.REACT_APP_USE_MOCK === 'true';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication APIs
export const authAPI = {
  login: (credentials) => USE_MOCK_DATA ? mockAPI.login(credentials) : api.post('/auth/login', credentials),
  register: (userData) => USE_MOCK_DATA ? mockAPI.register(userData) : api.post('/auth/register', userData),
  forgotPassword: (email) => api.post('/auth/send-otp', { email, method: 'email' }),
  verifyOTP: (userId, otp) => api.post('/auth/verify-otp', { user_id: userId, otp_code: otp }),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  loginWithOTP: (phone) => api.post('/auth/send-otp', { phone, method: 'phone' }),
  getProfile: () => api.get('/auth/profile'),
};

// Aptitude Test APIs
export const aptitudeAPI = {
  getQuestions: (difficulty = 'medium', limit = 10) => 
    USE_MOCK_DATA ? mockAPI.getQuestions('aptitude') : api.get(`/aptitude/questions?difficulty=${difficulty}&limit=${limit}`),
  submitTest: (answers) => USE_MOCK_DATA ? mockAPI.submitTest(answers) : api.post('/aptitude/submit', { answers }),
  getResults: (userId) => api.get(`/aptitude/result/${userId}`),
};

// Interview APIs
export const interviewAPI = {
  startSession: () => api.post('/interview/start'),
  uploadVideo: (formData) => api.post('/interview/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  analyzeInterview: (data) => api.post('/interview/analyze', data),
  getResults: (userId) => api.get(`/interview/result/${userId}`),
};

// ATS APIs
export const atsAPI = {
  uploadResume: (formData) => api.post('/ats/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  analyzeResume: (data) => USE_MOCK_DATA ? mockAPI.analyzeResume(data) : api.post('/ats/analyze', data),
  getResults: (userId) => api.get(`/ats/result/${userId}`),
};

// User Dashboard APIs
export const dashboardAPI = {
  getOverview: () => USE_MOCK_DATA ? mockAPI.getDashboardOverview() : api.get('/auth/profile'),
  getFinalResult: (userId) => api.get(`/result/final/${userId}`),
  getResults: () => api.get('/result/final'),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// Admin APIs - Unified (uses main user database)
export const adminAPI = {
  // Dashboard & Analytics
  getAnalytics: () => api.get('/admin/dashboard/analytics'),
  getAllData: () => api.get('/admin/dashboard/all-data'),
  
  // Users
  getUsers: () => api.get('/admin/users'),
  deleteUser: (id) => api.delete(`/admin/user/${id}`),
  
  // Questions
  getQuestions: () => api.get('/admin/questions'),
  addQuestion: (data) => api.post('/admin/question', data),
  updateQuestion: (id, data) => api.put(`/admin/question/${id}`, data),
  deleteQuestion: (id) => api.delete(`/admin/question/${id}`),
  
  // Interviews
  getInterviews: () => api.get('/admin/interviews'),
  
  // ATS Reports
  getATSReports: () => api.get('/admin/ats-reports'),
  
  // Login History
  getLoginHistory: () => api.get('/admin/login-history'),
};

export default api;
