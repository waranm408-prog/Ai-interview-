import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiFileText, FiUser, FiCalendar, FiAward, FiDownload, FiX, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import AdminSidebar from '../../components/AdminSidebar';
import { adminAPI } from '../../services/api';
import { 
  pageVariants, 
  card3D, 
  bounceIn, 
  slideAndFade,
  staggerContainer 
} from '../../animations/variants';

const ATSReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);

  const fetchReports = async () => {
    try {
      setLoading(true);
      console.log('Fetching ATS reports...');
      const response = await adminAPI.getATSReports();
      console.log('ATS reports response:', response.data);
      
      // Backend returns array directly
      const reportsData = response.data;
      setReports(reportsData);
    } catch (error) {
      console.error('Failed to fetch ATS reports:', error);
      if (error.response?.status === 401) {
        alert('Session expired. Please login again.');
        window.location.href = '/login';
      } else {
        alert('Failed to load ATS reports. Please check if backend is running.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleViewDetails = (report) => {
    setSelectedReport(report);
  };

  const closeModal = () => {
    setSelectedReport(null);
  };

  const handleDownloadResume = (resumePath) => {
    window.open(`http://localhost:5000/${resumePath}`, '_blank');
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <div className="ml-64 flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">ATS Reports</h1>
          <p className="text-gray-600">View all resume analysis reports and ATS scores</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : reports.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <FiFileText className="mx-auto text-6xl text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No ATS Reports Yet</h3>
            <p className="text-gray-500">Resume analysis reports will appear here once users upload their resumes.</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Report ID
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      ATS Score
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {reports.map((report) => (
                    <tr key={report.analysis_id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-gray-900">
                          #{report.analysis_id}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-primary bg-opacity-10 rounded-full flex items-center justify-center">
                            <FiUser className="text-primary" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {report.user_name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {report.user_email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {report.ats_score !== null ? (
                          <div className="flex items-center">
                            <FiAward className="mr-2 text-gray-400" />
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getScoreColor(report.ats_score)}`}>
                              {report.ats_score}%
                            </span>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400 italic">Not scored</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center text-sm text-gray-600">
                          <FiCalendar className="mr-2" />
                          {formatDate(report.created_at)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleViewDetails(report)}
                            className="inline-flex items-center px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all text-sm"
                          >
                            View Details
                          </button>
                          {report.resume_path && (
                            <button
                              onClick={() => handleDownloadResume(report.resume_path)}
                              className="inline-flex items-center px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all text-sm"
                            >
                              <FiDownload className="mr-1" />
                              Resume
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Details Modal */}
        {selectedReport && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
                <h3 className="text-xl font-bold text-gray-800">ATS Report Details</h3>
                <button
                  onClick={closeModal}
                  className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
                >
                  ×
                </button>
              </div>
              
              <div className="p-6 space-y-6">
                {/* User Info */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-800 mb-3">User Information</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Name:</span>
                      <span className="ml-2 font-medium">{selectedReport.user_name}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Email:</span>
                      <span className="ml-2 font-medium">{selectedReport.user_email}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Analysis Date:</span>
                      <span className="ml-2 font-medium">{formatDate(selectedReport.created_at)}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">ATS Score:</span>
                      <span className={`ml-2 px-3 py-1 rounded-full text-sm font-semibold ${getScoreColor(selectedReport.ats_score)}`}>
                        {selectedReport.ats_score}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Matching Skills */}
                {selectedReport.matching_skills && selectedReport.matching_skills.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-3 flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      Matching Skills
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedReport.matching_skills.map((skill, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium"
                        >
                          {skill.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Missing Skills */}
                {selectedReport.missing_skills && selectedReport.missing_skills.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-3 flex items-center">
                      <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                      Missing Skills
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedReport.missing_skills.map((skill, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium"
                        >
                          {skill.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Feedback */}
                {selectedReport.feedback && (
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-3">Feedback</h4>
                    <div className="bg-blue-50 rounded-lg p-4 text-sm text-gray-700">
                      {selectedReport.feedback}
                    </div>
                  </div>
                )}

                {/* Resume Path */}
                {selectedReport.resume_path && (
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-3">Resume File</h4>
                    <div className="flex items-center justify-between bg-gray-50 rounded-lg p-4">
                      <span className="text-sm text-gray-600 break-all">{selectedReport.resume_path}</span>
                      <button
                        onClick={() => handleDownloadResume(selectedReport.resume_path)}
                        className="ml-4 inline-flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-all text-sm whitespace-nowrap"
                      >
                        <FiDownload className="mr-2" />
                        Download
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-gray-200 flex justify-end sticky bottom-0 bg-white">
                <button
                  onClick={closeModal}
                  className="btn-secondary"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ATSReports;
