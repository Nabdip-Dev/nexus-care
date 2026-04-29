import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import {
  Menu,
  X,
  Home,
  Calendar,
  FileText,
  Pill,
  Activity,
  User,
  LogOut,
  Moon,
  Sun,
  Bell,
  Users,
  Stethoscope,
  BarChart3,
  Settings,
  Video
} from 'lucide-react';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const getNavigationItems = () => {
    const baseItems = [];

    if (user?.role === 'patient') {
      baseItems.push(
        { name: 'Dashboard', href: '/patient', icon: Home },
        { name: 'Doctors', href: '/patient/doctors', icon: Stethoscope },
        { name: 'Appointments', href: '/patient/appointments', icon: Calendar },
        { name: 'Prescriptions', href: '/patient/prescriptions', icon: FileText },
        { name: 'Reports', href: '/patient/reports', icon: Activity },
        { name: 'Symptom Checker', href: '/patient/symptom-checker', icon: Activity },
        { name: 'Pharmacy', href: '/patient/pharmacy', icon: Pill },
        { name: 'Profile', href: '/patient/profile', icon: User }
      );
    } else if (user?.role === 'doctor') {
      baseItems.push(
        { name: 'Dashboard', href: '/doctor', icon: Home },
        { name: 'Appointments', href: '/doctor/appointments', icon: Calendar },
        { name: 'Patients', href: '/doctor/patients', icon: Users },
        { name: 'Prescriptions', href: '/doctor/prescriptions', icon: FileText },
        { name: 'Reports', href: '/doctor/reports', icon: Activity },
        { name: 'Schedule', href: '/doctor/schedule', icon: Settings },
        { name: 'Profile', href: '/doctor/profile', icon: User }
      );
    } else if (user?.role === 'admin') {
      baseItems.push(
        { name: 'Dashboard', href: '/admin', icon: Home },
        { name: 'Users', href: '/admin/users', icon: Users },
        { name: 'Doctors', href: '/admin/doctors', icon: Stethoscope },
        { name: 'Appointments', href: '/admin/appointments', icon: Calendar },
        { name: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
        { name: 'Settings', href: '/admin/settings', icon: Settings }
      );
    } else if (user?.role === 'receptionist') {
      baseItems.push(
        { name: 'Dashboard', href: '/receptionist', icon: Home },
        { name: 'New Appointment', href: '/receptionist/new-appointment', icon: Calendar },
        { name: 'Walk-in Patient', href: '/receptionist/walkin', icon: User },
        { name: 'Appointments', href: '/receptionist/appointments', icon: Calendar },
        { name: 'Patients', href: '/receptionist/patients', icon: Users }
      );
    }

    return baseItems;
  };

  const navigation = getNavigationItems();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-secondary-900">
      {/* Mobile Sidebar Toggle */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white dark:bg-secondary-800 rounded-lg shadow-md"
      >
        {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-secondary-800 shadow-xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-center h-16 border-b border-secondary-200 dark:border-secondary-700">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
              Nexus Care
            </h1>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${isActive
                      ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400'
                      : 'text-secondary-700 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-700'
                    }`}
                >
                  <item.icon className="h-5 w-5 mr-3" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* User Info & Actions */}
          <div className="border-t border-secondary-200 dark:border-secondary-700 p-4">
            <div className="flex items-center mb-4">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-full bg-gradient-to-r from-primary-500 to-primary-700 flex items-center justify-center">
                  <span className="text-white font-semibold">
                    {user?.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-secondary-900 dark:text-white">{user?.name}</p>
                <p className="text-xs text-secondary-500 dark:text-secondary-400 capitalize">{user?.role}</p>
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={toggleTheme}
                className="w-full flex items-center px-4 py-2 text-sm text-secondary-700 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded-lg"
              >
                {theme === 'dark' ? <Sun className="h-5 w-5 mr-3" /> : <Moon className="h-5 w-5 mr-3" />}
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </button>

              <button
                onClick={handleLogout}
                className="w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
              >
                <LogOut className="h-5 w-5 mr-3" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="lg:pl-64">
        <main className="p-4 md:p-8">
          {children}
        </main>
      </div>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default Layout;