import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, Mail, Phone, Camera, Save, Lock, Calendar, Activity } from 'lucide-react';
import axios from 'axios';
import Layout from '../components/Layout';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    bloodGroup: '',
    address: '',
    emergencyContact: ''
  });
  const [loading, setLoading] = useState(false);
  const [profileImage, setProfileImage] = useState(null);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        dateOfBirth: user.dateOfBirth || '',
        bloodGroup: user.bloodGroup || '',
        address: user.address || '',
        emergencyContact: user.emergencyContact || ''
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('profileImage', file);

    setLoading(true);
    try {
      const response = await axios.post('/api/users/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setProfileImage(response.data.url);
      toast.success('Profile picture updated');
    } catch (error) {
      toast.error('Failed to upload image');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.put('/api/users/me', formData);
      updateUser(response.data);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white">
          <h1 className="text-3xl font-bold mb-2">My Profile</h1>
          <p className="text-primary-100">Manage your personal information</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Image Section */}
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
            <div className="text-center">
              <div className="relative inline-block">
                <div className="h-32 w-32 rounded-full bg-gradient-to-r from-primary-500 to-primary-700 flex items-center justify-center text-white text-4xl font-bold mx-auto">
                  {profileImage ? (
                    <img src={profileImage} alt="Profile" className="h-32 w-32 rounded-full object-cover" />
                  ) : (
                    formData.name?.charAt(0).toUpperCase() || 'U'
                  )}
                </div>
                <label className="absolute bottom-0 right-0 p-1 bg-primary-600 rounded-full cursor-pointer hover:bg-primary-700">
                  <Camera className="h-4 w-4 text-white" />
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
              <h2 className="mt-4 text-xl font-semibold text-secondary-900 dark:text-white">{formData.name}</h2>
              <p className="text-secondary-500 dark:text-secondary-400 capitalize">{user?.role}</p>
              <p className="text-sm text-secondary-500 mt-2">Member since {new Date(user?.createdAt).getFullYear()}</p>
            </div>

            <div className="mt-6 pt-6 border-t border-secondary-200 dark:border-secondary-700">
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="h-4 w-4 text-secondary-400" />
                  <span className="text-secondary-600 dark:text-secondary-400">{formData.email}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Phone className="h-4 w-4 text-secondary-400" />
                  <span className="text-secondary-600 dark:text-secondary-400">{formData.phone || 'Not provided'}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="h-4 w-4 text-secondary-400" />
                  <span className="text-secondary-600 dark:text-secondary-400">
                    {formData.dateOfBirth ? new Date(formData.dateOfBirth).toLocaleDateString() : 'Not provided'}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Activity className="h-4 w-4 text-secondary-400" />
                  <span className="text-secondary-600 dark:text-secondary-400">{formData.bloodGroup || 'Blood group not set'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Edit Form Section */}
          <div className="lg:col-span-2 bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
            <h3 className="text-lg font-semibold mb-4 text-secondary-900 dark:text-white">Edit Profile</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-secondary-700 dark:text-secondary-300">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-secondary-700 dark:text-secondary-300">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  disabled
                  className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg bg-secondary-100 dark:bg-secondary-700 text-secondary-500"
                />
                <p className="text-xs text-secondary-500 mt-1">Email cannot be changed</p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-secondary-700 dark:text-secondary-300">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
                  placeholder="+1234567890"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-secondary-700 dark:text-secondary-300">Date of Birth</label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth?.split('T')[0] || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-secondary-700 dark:text-secondary-300">Blood Group</label>
                <select
                  name="bloodGroup"
                  value={formData.bloodGroup}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
                >
                  <option value="">Select Blood Group</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-secondary-700 dark:text-secondary-300">Address</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  rows="2"
                  className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
                  placeholder="Your full address"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-secondary-700 dark:text-secondary-300">Emergency Contact</label>
                <input
                  type="text"
                  name="emergencyContact"
                  value={formData.emergencyContact}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
                  placeholder="Emergency contact number"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => window.history.back()}
                  className="px-4 py-2 border border-secondary-300 rounded-lg hover:bg-secondary-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center gap-2"
                >
                  <Save className="h-4 w-4" />
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Change Password Section */}
        <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4 text-secondary-900 dark:text-white">Change Password</h3>
          <form id="passwordForm" className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-medium mb-1 text-secondary-700 dark:text-secondary-300">Current Password</label>
              <input
                type="password"
                name="currentPassword"
                className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-secondary-700 dark:text-secondary-300">New Password</label>
              <input
                type="password"
                name="newPassword"
                className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-secondary-700 dark:text-secondary-300">Confirm New Password</label>
              <input
                type="password"
                name="confirmPassword"
                className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
              />
            </div>
            <button
              type="button"
              onClick={async () => {
                const form = document.getElementById('passwordForm');
                const currentPassword = form.querySelector('[name="currentPassword"]').value;
                const newPassword = form.querySelector('[name="newPassword"]').value;
                const confirmPassword = form.querySelector('[name="confirmPassword"]').value;

                if (newPassword !== confirmPassword) {
                  toast.error('New passwords do not match');
                  return;
                }
                if (newPassword.length < 6) {
                  toast.error('Password must be at least 6 characters');
                  return;
                }

                try {
                  await axios.post('/api/users/change-password', { currentPassword, newPassword });
                  toast.success('Password changed successfully');
                  form.reset();
                } catch (error) {
                  toast.error(error.response?.data?.message || 'Failed to change password');
                }
              }}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center gap-2"
            >
              <Lock className="h-4 w-4" />
              Change Password
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;