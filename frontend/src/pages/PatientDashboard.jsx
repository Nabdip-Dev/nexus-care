import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { Link } from 'react-router-dom';
import { Calendar, Clock, FileText, Pill, Video, Activity, ChevronRight, Bell, User, Stethoscope } from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';
import Layout from '../components/Layout';
import StatsCard from '../components/StatsCard';
import AppointmentCard from '../components/AppointmentCard';

const PatientDashboard = () => {
  const { user } = useAuth();
  const { socket, notifications } = useSocket();
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [recentPrescriptions, setRecentPrescriptions] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    
    if (socket) {
      socket.emit('join-room', user?.id);
      socket.on('appointment-update', handleAppointmentUpdate);
      socket.on('new-notification', handleNewNotification);
    }
    
    return () => {
      if (socket) {
        socket.off('appointment-update');
        socket.off('new-notification');
      }
    };
  }, [socket, user]);

  const fetchDashboardData = async () => {
    try {
      const [appointmentsRes, prescriptionsRes, statsRes] = await Promise.all([
        axios.get('/api/appointments/patient?page=1&limit=5'),
        axios.get('/api/prescriptions/patient?limit=3'),
        axios.get('/api/users/patient/stats')
      ]);
      
      setUpcomingAppointments(appointmentsRes.data.appointments.filter(a => a.status === 'confirmed'));
      setRecentPrescriptions(prescriptionsRes.data.prescriptions);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAppointmentUpdate = (data) => {
    fetchDashboardData();
  };

  const handleNewNotification = (notification) => {
    // Show toast notification
  };

  const handleQuickBook = () => {
    window.location.href = '/patient/doctors';
  };

  const handleSymptomCheck = () => {
    window.location.href = '/patient/symptom-checker';
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white shadow-lg">
          <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.name}! 👋</h1>
          <p className="text-primary-100">Your health is our priority. Here's what's happening today.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Total Appointments"
            value={stats.totalAppointments || 0}
            icon={<Calendar className="h-8 w-8" />}
            color="bg-blue-500"
          />
          <StatsCard
            title="Active Prescriptions"
            value={stats.activePrescriptions || 0}
            icon={<Pill className="h-8 w-8" />}
            color="bg-green-500"
          />
          <StatsCard
            title="Medical Reports"
            value={stats.totalReports || 0}
            icon={<FileText className="h-8 w-8" />}
            color="bg-purple-500"
          />
          <StatsCard
            title="Health Score"
            value={`${stats.healthScore || 85}%`}
            icon={<Activity className="h-8 w-8" />}
            color="bg-orange-500"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button
            onClick={handleQuickBook}
            className="bg-white dark:bg-secondary-800 rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow text-center group"
          >
            <div className="bg-primary-100 dark:bg-primary-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <Calendar className="h-8 w-8 text-primary-600 dark:text-primary-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2 text-secondary-900 dark:text-white">Book Appointment</h3>
            <p className="text-secondary-600 dark:text-secondary-400 text-sm">Schedule with top doctors</p>
          </button>

          <button
            onClick={handleSymptomCheck}
            className="bg-white dark:bg-secondary-800 rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow text-center group"
          >
            <div className="bg-purple-100 dark:bg-purple-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <Activity className="h-8 w-8 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2 text-secondary-900 dark:text-white">Symptom Checker</h3>
            <p className="text-secondary-600 dark:text-secondary-400 text-sm">AI-powered health analysis</p>
          </button>

          <Link
            to="/patient/pharmacy"
            className="bg-white dark:bg-secondary-800 rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow text-center group"
          >
            <div className="bg-green-100 dark:bg-green-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <Pill className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2 text-secondary-900 dark:text-white">Order Medicines</h3>
            <p className="text-secondary-600 dark:text-secondary-400 text-sm">Upload prescription & order</p>
          </Link>
        </div>

        {/* Appointments & Prescriptions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming Appointments */}
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-secondary-900 dark:text-white">Upcoming Appointments</h2>
              <Link to="/patient/appointments" className="text-primary-600 hover:text-primary-700 text-sm flex items-center">
                View All <ChevronRight className="h-4 w-4 ml-1" />
              </Link>
            </div>
            <div className="space-y-4">
              {upcomingAppointments.length > 0 ? (
                upcomingAppointments.map((appointment) => (
                  <AppointmentCard key={appointment._id} appointment={appointment} />
                ))
              ) : (
                <p className="text-secondary-500 dark:text-secondary-400 text-center py-8">No upcoming appointments</p>
              )}
            </div>
          </div>

          {/* Recent Prescriptions */}
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-secondary-900 dark:text-white">Recent Prescriptions</h2>
              <Link to="/patient/prescriptions" className="text-primary-600 hover:text-primary-700 text-sm flex items-center">
                View All <ChevronRight className="h-4 w-4 ml-1" />
              </Link>
            </div>
            <div className="space-y-4">
              {recentPrescriptions.length > 0 ? (
                recentPrescriptions.map((prescription) => (
                  <div key={prescription._id} className="border-b border-secondary-200 dark:border-secondary-700 pb-4 last:border-0">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-secondary-900 dark:text-white">{prescription.diagnosis}</p>
                        <p className="text-sm text-secondary-600 dark:text-secondary-400">
                          {format(new Date(prescription.createdAt), 'MMM dd, yyyy')}
                        </p>
                        <p className="text-sm text-secondary-600 dark:text-secondary-400 mt-1">
                          {prescription.medicines.length} medicines
                        </p>
                      </div>
                      <button className="text-primary-600 hover:text-primary-700 text-sm">
                        Download PDF
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-secondary-500 dark:text-secondary-400 text-center py-8">No prescriptions yet</p>
              )}
            </div>
          </div>
        </div>

        {/* Health Tips */}
        <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-3 text-secondary-900 dark:text-white">💡 Health Tips</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-8 h-8 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                <span className="text-green-600 dark:text-green-400">💧</span>
              </div>
              <p className="text-sm text-secondary-700 dark:text-secondary-300">Drink 8 glasses of water daily for optimal hydration</p>
            </div>
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                <span className="text-blue-600 dark:text-blue-400">🏃</span>
              </div>
              <p className="text-sm text-secondary-700 dark:text-secondary-300">30 minutes of moderate exercise 5 times a week</p>
            </div>
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-8 h-8 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center">
                <span className="text-purple-600 dark:text-purple-400">😴</span>
              </div>
              <p className="text-sm text-secondary-700 dark:text-secondary-300">Maintain 7-8 hours of quality sleep each night</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default PatientDashboard;