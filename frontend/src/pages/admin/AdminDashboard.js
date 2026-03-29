import React, { useEffect, useState } from 'react';
import { FiUsers, FiFileText, FiVideo, FiTrendingUp } from 'react-icons/fi';
import { Chart as ChartJS, ArcElement, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import AdminSidebar from '../../components/AdminSidebar';
import { adminAPI } from '../../services/api';

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalInterviews: 0,
    totalTests: 0,
    averageScore: 0,
  });
  const [statusData, setStatusData] = useState({
    selected: 0,
    rejected: 0,
    pending: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      // Check if token exists
      const token = localStorage.getItem('token');
      console.log('🔐 Token exists:', !!token);
      
      if (!token) {
        console.error('❌ No token found in localStorage');
        alert('Session expired. Please login again.');
        window.location.href = '/login';
        return;
      }
      
      console.log('📡 Fetching analytics from unified admin API...');
      const analyticsRes = await adminAPI.getAnalytics();
      console.log('✅ Analytics response:', analyticsRes.data);
      
      console.log('📡 Fetching all data from unified admin API...');
      const allDataRes = await adminAPI.getAllData();
      console.log('✅ All data response:', allDataRes.data);
      
      const analytics = analyticsRes.data.analytics;
      const users = allDataRes.data.data || [];
      
      // Calculate status counts
      const statusCounts = users.reduce((acc, user) => {
        const status = user.analytics?.status || 'pending';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, { selected: 0, rejected: 0, pending: 0 });
      
      // Calculate average of all scores
      const avgScore = (
        (analytics.averages.aptitude_score || 0) +
        (analytics.averages.interview_score || 0) +
        (analytics.averages.ats_score || 0)
      ) / 3;
      
      setStats({
        totalUsers: analytics.total_users || 0,
        totalInterviews: analytics.total_interviews || 0,
        totalTests: analytics.total_tests || 0,
        averageScore: Math.round(avgScore)
      });
      
      setStatusData(statusCounts);
      console.log('✅ Admin dashboard data loaded successfully');
    } catch (error) {
      console.error('❌ Failed to fetch analytics:', error);
      
      // Detailed error logging
      if (error.response) {
        console.error('Error status:', error.response.status);
        console.error('Error data:', error.response.data);
        
        if (error.response.status === 422) {
          console.error('🚨 422 Error - Token validation failed');
          alert('Authentication error. Please logout and login again.');
        } else if (error.response.status === 403) {
          console.error('🚨 403 Error - Not authorized as admin');
          alert('You do not have admin access.');
          window.location.href = '/dashboard';
        } else if (error.response.status === 401) {
          console.error('🚨 401 Error - Unauthorized');
          localStorage.clear();
          alert('Session expired. Please login again.');
          window.location.href = '/login';
        }
      } else if (error.request) {
        console.error('No response received:', error.request);
        alert('Cannot connect to server. Please check if backend is running.');
      } else {
        console.error('Error message:', error.message);
      }
      
      setStats({
        totalUsers: 0,
        totalInterviews: 0,
        totalTests: 0,
        averageScore: 0
      });
      setStatusData({ selected: 0, rejected: 0, pending: 0 });
    } finally {
      setLoading(false);
    }
  };

  const barData = {
    labels: ['Aptitude', 'Interview', 'ATS'],
    datasets: [
      {
        label: 'Average Scores',
        data: [stats.averageScore, stats.averageScore, stats.averageScore],
        backgroundColor: 'rgba(99, 102, 241, 0.8)',
      },
    ],
  };

  const doughnutData = {
    labels: ['Selected', 'Rejected', 'Pending'],
    datasets: [
      {
        data: [statusData.selected, statusData.rejected, statusData.pending],
        backgroundColor: ['#10b981', '#ef4444', '#f59e0b'],
      },
    ],
  };

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-2xl transition-all duration-300">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-800">{value}</p>
        </div>
        <div className={`p-4 rounded-full ${color}`}>
          <Icon className="text-3xl text-white" />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex">
        <AdminSidebar />
        <div className="ml-64 flex-1 p-8 flex items-center justify-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <div className="ml-64 flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Overview of system performance and statistics</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Users"
            value={stats.totalUsers}
            icon={FiUsers}
            color="bg-blue-500"
          />
          <StatCard
            title="Total Interviews"
            value={stats.totalInterviews}
            icon={FiVideo}
            color="bg-green-500"
          />
          <StatCard
            title="Total Tests"
            value={stats.totalTests}
            icon={FiFileText}
            color="bg-purple-500"
          />
          <StatCard
            title="Average Score"
            value={`${stats.averageScore}%`}
            icon={FiTrendingUp}
            color="bg-indigo-500"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Average Scores by Category</h2>
            <Bar data={barData} options={{ responsive: true, maintainAspectRatio: true }} />
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Selection Status Distribution</h2>
            <div className="flex justify-center">
              <div style={{ maxWidth: '300px' }}>
                <Doughnut data={doughnutData} />
              </div>
            </div>
            <div className="mt-4 text-center text-sm text-gray-600">
              <p>Selected: {statusData.selected} | Rejected: {statusData.rejected} | Pending: {statusData.pending}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
