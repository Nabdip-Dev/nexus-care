import React, { useState, useEffect } from 'react';
import { Bell, Moon, Sun, Globe, Shield, Mail, Smartphone, Save } from 'lucide-react';
import Layout from '../components/Layout';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';

const Settings = () => {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [settings, setSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
    appointmentReminders: true,
    prescriptionAlerts: true,
    promotionalEmails: false,
    language: 'en',
    timezone: 'UTC',
    twoFactorAuth: false
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await axios.get('/api/users/settings');
      setSettings(response.data);
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleToggle = (key) => {
    setSettings({ ...settings, [key]: !settings[key] });
  };

  const handleChange = (e) => {
    setSettings({ ...settings, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.put('/api/users/settings', settings);
      toast.success('Settings saved successfully');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white">
          <h1 className="text-3xl font-bold mb-2">Settings</h1>
          <p className="text-primary-100">Customize your experience</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Appearance */}
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
            <h3 className="text-lg font-semibold mb-4 text-secondary-900 dark:text-white flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Appearance
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-secondary-900 dark:text-white">Dark Mode</p>
                  <p className="text-sm text-secondary-500">Switch between light and dark theme</p>
                </div>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="p-2 rounded-lg bg-secondary-100 dark:bg-secondary-700"
                >
                  {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-secondary-700 dark:text-secondary-300">Language</label>
                <select
                  name="language"
                  value={settings.language}
                  onChange={handleChange}
                  className="w-full md:w-64 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
                >
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                  <option value="de">German</option>
                  <option value="hi">Hindi</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-secondary-700 dark:text-secondary-300">Timezone</label>
                <select
                  name="timezone"
                  value={settings.timezone}
                  onChange={handleChange}
                  className="w-full md:w-64 px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
                >
                  <option value="UTC">UTC</option>
                  <option value="EST">Eastern Time</option>
                  <option value="CST">Central Time</option>
                  <option value="MST">Mountain Time</option>
                  <option value="PST">Pacific Time</option>
                  <option value="IST">Indian Standard Time</option>
                </select>
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
            <h3 className="text-lg font-semibold mb-4 text-secondary-900 dark:text-white flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notifications
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-secondary-900 dark:text-white">Email Notifications</p>
                  <p className="text-sm text-secondary-500">Receive updates via email</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggle('emailNotifications')}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.emailNotifications ? 'bg-primary-600' : 'bg-secondary-300'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.emailNotifications ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-secondary-900 dark:text-white">SMS Notifications</p>
                  <p className="text-sm text-secondary-500">Receive updates via text message</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggle('smsNotifications')}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.smsNotifications ? 'bg-primary-600' : 'bg-secondary-300'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.smsNotifications ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-secondary-900 dark:text-white">Appointment Reminders</p>
                  <p className="text-sm text-secondary-500">Get reminders before appointments</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggle('appointmentReminders')}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.appointmentReminders ? 'bg-primary-600' : 'bg-secondary-300'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.appointmentReminders ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-secondary-900 dark:text-white">Prescription Alerts</p>
                  <p className="text-sm text-secondary-500">Get notified when prescriptions are ready</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggle('prescriptionAlerts')}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.prescriptionAlerts ? 'bg-primary-600' : 'bg-secondary-300'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.prescriptionAlerts ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-secondary-900 dark:text-white">Promotional Emails</p>
                  <p className="text-sm text-secondary-500">Receive offers and updates</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggle('promotionalEmails')}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.promotionalEmails ? 'bg-primary-600' : 'bg-secondary-300'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.promotionalEmails ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Security */}
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
            <h3 className="text-lg font-semibold mb-4 text-secondary-900 dark:text-white flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Security
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-secondary-900 dark:text-white">Two-Factor Authentication</p>
                  <p className="text-sm text-secondary-500">Add an extra layer of security</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggle('twoFactorAuth')}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.twoFactorAuth ? 'bg-primary-600' : 'bg-secondary-300'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.twoFactorAuth ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              {loading ? 'Saving...' : 'Save All Settings'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default Settings;