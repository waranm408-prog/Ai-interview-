import React, { useEffect, useState } from 'react';
import { FiVideo, FiUser, FiCalendar, FiAward } from 'react-icons/fi';
import AdminSidebar from '../../components/AdminSidebar';
import { adminAPI } from '../../services/api';

const Interviews = () => {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState(null);

  const fetchInterviews = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getInterviews();
      console.log('Interviews response:', response.data);
      
      // Backend now returns array directly
      const interviewsData = Array.isArray(response.data) ? response.data : [];
      setInterviews(interviewsData);
    } catch (error) {
      console.error('Failed to fetch interviews:', error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        alert('Session expired or unauthorized. Please login again as admin.');
        window.location.href = '/login';
      } else {
        alert('Failed to load interviews. Please check if backend is running.');
      }
      setInterviews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterviews();
  }, []);

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleViewVideo = (videoPath) => {
    setSelectedVideo(videoPath);
  };

  const closeVideoModal = () => {
    setSelectedVideo(null);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <div className="ml-64 flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Interview Management</h1>
          <p className="text-gray-600">View all user interviews, scores, and recordings</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : interviews.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <FiVideo className="mx-auto text-6xl text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No Interviews Yet</h3>
            <p className="text-gray-500">Interview recordings will appear here once users complete their interviews.</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Interview ID
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Score
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Video
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {interviews.map((interview) => (
                    <tr key={interview.interview_id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-gray-900">
                          #{interview.interview_id}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-primary bg-opacity-10 rounded-full flex items-center justify-center">
                            <FiUser className="text-primary" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {interview.user_name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {interview.user_email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {interview.interview_score !== null ? (
                          <div className="flex items-center">
                            <FiAward className="mr-2 text-gray-400" />
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getScoreColor(interview.interview_score)}`}>
                              {interview.interview_score}%
                            </span>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400 italic">Not scored</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center text-sm text-gray-600">
                          <FiCalendar className="mr-2" />
                          {formatDate(interview.interview_date)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {interview.video_path ? (
                          <button
                            onClick={() => handleViewVideo(interview.video_path)}
                            className="inline-flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-all"
                          >
                            <FiVideo className="mr-2" />
                            View Video
                          </button>
                        ) : (
                          <span className="text-sm text-gray-400 italic">No video</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Video Modal */}
        {selectedVideo && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
              <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-800">Interview Recording</h3>
                <button
                  onClick={closeVideoModal}
                  className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
                >
                  ×
                </button>
              </div>
              <div className="p-6">
                <div className="bg-black rounded-lg overflow-hidden">
                  <video
                    controls
                    className="w-full"
                    src={`http://localhost:5000/${selectedVideo}`}
                  >
                    Your browser does not support the video tag.
                  </video>
                </div>
                <div className="mt-4 text-sm text-gray-600">
                  <p className="font-medium">Video Path:</p>
                  <p className="text-gray-500 break-all">{selectedVideo}</p>
                </div>
              </div>
              <div className="p-6 border-t border-gray-200 flex justify-end">
                <button
                  onClick={closeVideoModal}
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

export default Interviews;
