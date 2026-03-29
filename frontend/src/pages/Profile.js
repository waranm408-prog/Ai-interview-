import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiPhone, FiSave, FiEdit2, FiCalendar } from 'react-icons/fi';
import Sidebar from '../components/Sidebar';
import { dashboardAPI } from '../services/api';

const Profile = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    bio: '',
  });
  const [originalData, setOriginalData] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [userInfo, setUserInfo] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    // Check if form data has changed
    const changed = JSON.stringify(formData) !== JSON.stringify(originalData);
    setHasChanges(changed);
  }, [formData, originalData]);

  const fetchProfile = async () => {
    try {
      const response = await dashboardAPI.getProfile();
      const data = {
        name: response.data.name || '',
        email: response.data.email || '',
        phone: response.data.phone || '',
        bio: response.data.bio || '',
      };
      setFormData(data);
      setOriginalData(data);
      setUserInfo(response.data);
    } catch (error) {
      console.error('Failed to fetch profile:', error);
      alert('Failed to load profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!hasChanges) {
      alert('No changes to save.');
      return;
    }

    setSaving(true);

    try {
      const response = await dashboardAPI.updateProfile(formData);
      setOriginalData(formData);
      setUserInfo(response.data.user);
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Failed to update profile:', error);
      const errorMessage = error.response?.data?.error || 'Failed to update profile. Please try again.';
      alert(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setFormData(originalData);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className="ml-64 flex-1 p-8 flex items-center justify-center">
          <motion.div
            className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(rgba(139, 92, 246, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(139, 92, 246, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
          transform: `perspective(500px) rotateX(60deg) translateZ(-100px)`,
        }} />
      </div>

      {/* Floating Particles */}
      {[...Array(15)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: Math.random() * 4 + 2 + 'px',
            height: Math.random() * 4 + 2 + 'px',
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            background: `radial-gradient(circle, ${
              ['#8b5cf6', '#ec4899', '#06b6d4'][Math.floor(Math.random() * 3)]
            }, transparent)`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.2, 1, 0.2],
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            repeat: Infinity,
            delay: Math.random() * 2,
          }}
        />
      ))}
      
      <Sidebar />
      <div className="ml-64 flex-1 p-8 relative z-10">
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-5xl font-black text-white mb-2" style={{
            textShadow: '0 0 30px rgba(139, 92, 246, 0.5)',
          }}>Profile Settings</h1>
          <p className="text-gray-300">Manage your account information and preferences</p>
        </motion.div>

        <div className="max-w-3xl mx-auto">
          {/* Profile Header Card */}
          <motion.div
            className="bg-white/10 backdrop-blur-2xl rounded-2xl shadow-2xl p-8 mb-6 border border-white/20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            style={{
              boxShadow: '0 30px 60px -15px rgba(139, 92, 246, 0.5)',
            }}
          >
            <div className="flex items-center space-x-6">
              <motion.div
                className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-4xl font-bold shadow-lg"
                whileHover={{ scale: 1.1, rotate: 360 }}
                transition={{ type: 'spring', stiffness: 300, duration: 0.6 }}
                style={{
                  boxShadow: '0 20px 40px -10px rgba(139, 92, 246, 0.6)',
                }}
              >
                {formData.name.charAt(0).toUpperCase() || 'U'}
              </motion.div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-white">{formData.name || 'User'}</h2>
                <p className="text-gray-300">{formData.email}</p>
                {userInfo && (
                  <div className="flex items-center space-x-2 mt-2 text-sm text-gray-400">
                    <FiCalendar className="text-blue-400" />
                    <span>Member since {new Date(userInfo.created_at).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
              <div className="text-right">
                <span className={`inline-block px-4 py-1 rounded-full text-sm font-semibold backdrop-blur-sm ${
                  userInfo?.role === 'admin' 
                    ? 'bg-purple-500/30 text-purple-200 border border-purple-400' 
                    : 'bg-blue-500/30 text-blue-200 border border-blue-400'
                }`}>
                  {userInfo?.role === 'admin' ? '👑 Admin' : '👤 User'}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Edit Profile Form */}
          <motion.div
            className="bg-white/10 backdrop-blur-2xl rounded-2xl shadow-2xl p-8 border border-white/20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={{
              boxShadow: '0 30px 60px -15px rgba(139, 92, 246, 0.5)',
            }}
          >
            <div className="flex items-center space-x-2 mb-6">
              <FiEdit2 className="text-blue-400 text-xl" />
              <h3 className="text-xl font-bold text-white">Edit Profile</h3>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Full Name */}
              <div>
                <label className="block text-white mb-2 font-medium">Full Name</label>
                <div className="relative">
                  <FiUser className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    className="w-full pl-12 pr-4 py-3 bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-xl focus:outline-none focus:border-blue-400 transition-all text-white placeholder-gray-400"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter your full name"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-white mb-2 font-medium">Email Address</label>
                <div className="relative">
                  <FiMail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    className="w-full pl-12 pr-4 py-3 bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-xl focus:outline-none focus:border-blue-400 transition-all text-white placeholder-gray-400"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="your.email@example.com"
                    required
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-white mb-2 font-medium">Phone Number</label>
                <div className="relative">
                  <FiPhone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="tel"
                    className="w-full pl-12 pr-4 py-3 bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-xl focus:outline-none focus:border-blue-400 transition-all text-white placeholder-gray-400"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
                <p className="text-sm text-gray-400 mt-1">Optional - Used for OTP verification</p>
              </div>

              {/* Bio */}
              <div>
                <label className="block text-white mb-2 font-medium">Bio</label>
                <textarea
                  className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-xl focus:outline-none focus:border-blue-400 transition-all min-h-[120px] resize-y text-white placeholder-gray-400"
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Tell us about yourself, your skills, and experience..."
                  maxLength={500}
                />
                <div className="flex justify-between items-center mt-1">
                  <p className="text-sm text-gray-400">Optional - Share a bit about yourself</p>
                  <p className="text-sm text-gray-400">{formData.bio.length}/500</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-4 pt-4">
                <motion.button
                  type="submit"
                  disabled={saving || !hasChanges}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all flex items-center justify-center space-x-2"
                  whileHover={{ scale: !saving && hasChanges ? 1.02 : 1 }}
                  whileTap={{ scale: !saving && hasChanges ? 0.98 : 1 }}
                >
                  {saving ? (
                    <>
                      <motion.div
                        className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <FiSave />
                      <span>Save Changes</span>
                    </>
                  )}
                </motion.button>

                {hasChanges && (
                  <motion.button
                    type="button"
                    onClick={handleReset}
                    className="px-6 bg-white/10 hover:bg-white/20 text-white font-semibold py-3 rounded-xl transition-all backdrop-blur-sm border border-white/20"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Reset
                  </motion.button>
                )}
              </div>

              {hasChanges && (
                <motion.div
                  className="bg-yellow-500/20 border-l-4 border-yellow-400 p-4 rounded-lg backdrop-blur-sm"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <p className="text-sm text-yellow-200">
                    ⚠️ You have unsaved changes. Click "Save Changes" to update your profile.
                  </p>
                </motion.div>
              )}
            </form>
          </motion.div>

          {/* Account Info */}
          {userInfo && (
            <motion.div
              className="bg-blue-500/20 border-l-4 border-blue-400 p-6 rounded-lg mt-6 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <h4 className="font-semibold text-white mb-2">Account Information</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-400">User ID</p>
                  <p className="font-semibold text-white">#{userInfo.user_id}</p>
                </div>
                <div>
                  <p className="text-gray-400">Account Type</p>
                  <p className="font-semibold text-white capitalize">{userInfo.role}</p>
                </div>
                <div>
                  <p className="text-gray-400">Created</p>
                  <p className="font-semibold text-white">
                    {new Date(userInfo.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400">Last Updated</p>
                  <p className="font-semibold text-white">
                    {new Date(userInfo.updated_at || userInfo.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
