import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { Link } from 'react-router-dom';
import { Calendar, Users, Clock, FileText, Video, CheckCircle, XCircle, Activity, ChevronRight, Search } from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';
import Layout from '../components/Layout';
import StatsCard from '../components/StatsCard';
import AppointmentModal from '../components/AppointmentModal';
import PrescriptionForm from '../components/PrescriptionForm';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [pendingAppointments, setPendingAppointments] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showPrescription, setShowPrescription] = useState(false);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchDashboardData();
    
    if (socket) {
      socket.emit('join-room', user?.id);
      socket.on('new-appointment', handleNewAppointment);
      socket.on('appointment-update', handleAppointmentUpdate);
    }
    
    return () => {
      if (socket) {
        socket.off('new-appointment');
        socket.off('appointment-update');
      }
    };
  }, [socket, user]);

  const fetchDashboardData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const [todayRes, pendingRes, statsRes] = await Promise.all([
        axios.get(`/api/appointments/doctor?date=${today}`),
        axios.get('/api/appointments/doctor?status=pending'),
        axios.get('/api/doctors/stats')
      ]);
      
      setTodayAppointments(todayRes.data);
      setPendingAppointments(pendingRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNewAppointment = (data) => {
    fetchDashboardData();
  };

  const handleAppointmentUpdate = (data) => {
    fetchDashboardData();
  };

  const handleStartConsultation = (appointment) => {
    if (appointment.type === 'video') {
      window.location.href = `/doctor/video/${appointment._id}`;
    } else {
      setSelectedAppointment(appointment);
    }
  };

  const handleCompleteConsultation = async (appointmentId, prescriptionData) => {
    try {
      await axios.post(`/api/appointments/${appointmentId}/complete`, prescriptionData);
      fetchDashboardData();
      setShowPrescription(false);
      setSelectedAppointment(null);
    } catch (error) {
      console.error('Error completing consultation:', error);
    }
  };

  const filteredAppointments = todayAppointments.filter(app => 
    app.patientId?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
        <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white">
          <h1 className="text-3xl font-bold mb-2">Welcome, Dr. {user?.name}!</h1>
          <p className="text-primary-100">Here's your practice overview for today.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Today's Patients"
            value={stats.todayPatients || 0}
            icon={<Users className="h-8 w-8" />}
            color="bg-blue-500"
          />
          <StatsCard
            title="Pending Appointments"
            value={pendingAppointments.length}
            icon={<Clock className="h-8 w-8" />}
            color="bg-yellow-500"
          />
          <StatsCard
            title="Total Patients"
            value={stats.totalPatients || 0}
            icon={<Activity className="h-8 w-8" />}
            color="bg-green-500"
          />
          <StatsCard
            title="Completed Today"
            value={stats.completedToday || 0}
            icon={<CheckCircle className="h-8 w-8" />}
            color="bg-purple-500"
          />
        </div>

        {/* Today's Schedule */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Appointments */}
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-secondary-900 dark:text-white">Today's Schedule</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-secondary-400" />
                <input
                  type="text"
                  placeholder="Search patient..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
                />
              </div>
            </div>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {filteredAppointments.length > 0 ? (
                filteredAppointments.map((appointment) => (
                  <div key={appointment._id} className="border border-secondary-200 dark:border-secondary-700 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-r from-primary-500 to-primary-700 flex items-center justify-center text-white font-semibold">
                            {appointment.patientId?.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h3 className="font-semibold text-secondary-900 dark:text-white">{appointment.patientId?.name}</h3>
                            <p className="text-sm text-secondary-600 dark:text-secondary-400">
                              {appointment.timeSlot?.start} - {appointment.timeSlot?.end}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2 mt-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            appointment.type === 'video' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                          }`}>
                            {appointment.type === 'video' ? <Video className="h-3 w-3 inline mr-1" /> : null}
                            {appointment.type === 'video' ? 'Video' : 'In-person'}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            appointment.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                            appointment.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {appointment.status}
                          </span>
                          {appointment.queueNumber && (
                            <span className="px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
                              Queue #{appointment.queueNumber}
                            </span>
                          )}
                        </div>
                        {appointment.symptoms && (
                          <p className="text-sm text-secondary-600 dark:text-secondary-400 mt-2">
                            Symptoms: {appointment.symptoms}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {appointment.status === 'confirmed' && (
                          <button
                            onClick={() => handleStartConsultation(appointment)}
                            className="px-3 py-1 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700"
                          >
                            Start
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setSelectedAppointment(appointment);
                            setShowPrescription(true);
                          }}
                          className="px-3 py-1 border border-primary-600 text-primary-600 rounded-lg text-sm hover:bg-primary-50"
                        >
                          Prescribe
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-secondary-500 dark:text-secondary-400 text-center py-8">No appointments scheduled for today</p>
              )}
            </div>
          </div>

          {/* Pending Appointments */}
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold mb-4 text-secondary-900 dark:text-white">Pending Approvals</h2>
            <div className="space-y-4">
              {pendingAppointments.length > 0 ? (
                pendingAppointments.map((appointment) => (
                  <div key={appointment._id} className="border-b border-secondary-200 dark:border-secondary-700 pb-4 last:border-0">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-secondary-900 dark:text-white">{appointment.patientId?.name}</p>
                        <p className="text-sm text-secondary-600 dark:text-secondary-400">
                          {format(new Date(appointment.date), 'MMM dd, yyyy')} at {appointment.timeSlot?.start}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={async () => {
                            await axios.put(`/api/appointments/${appointment._id}`, { status: 'confirmed' });
                            fetchDashboardData();
                          }}
                          className="p-1 text-green-600 hover:bg-green-50 rounded"
                        >
                          <CheckCircle className="h-5 w-5" />
                        </button>
                        <button
                          onClick={async () => {
                            await axios.put(`/api/appointments/${appointment._id}`, { status: 'cancelled' });
                            fetchDashboardData();
                          }}
                          className="p-1 text-red-600 hover:bg-red-50 rounded"
                        >
                          <XCircle className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-secondary-500 dark:text-secondary-400 text-center py-8">No pending appointments</p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link to="/doctor/appointments" className="bg-white dark:bg-secondary-800 rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
            <Calendar className="h-8 w-8 text-primary-600 mb-3" />
            <h3 className="font-semibold text-secondary-900 dark:text-white mb-1">View All Appointments</h3>
            <p className="text-sm text-secondary-600 dark:text-secondary-400">Manage your schedule</p>
          </Link>
          
          <Link to="/doctor/patients" className="bg-white dark:bg-secondary-800 rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
            <Users className="h-8 w-8 text-primary-600 mb-3" />
            <h3 className="font-semibold text-secondary-900 dark:text-white mb-1">Patient Records</h3>
            <p className="text-sm text-secondary-600 dark:text-secondary-400">View medical history</p>
          </Link>
          
          <Link to="/doctor/reports" className="bg-white dark:bg-secondary-800 rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
            <FileText className="h-8 w-8 text-primary-600 mb-3" />
            <h3 className="font-semibold text-secondary-900 dark:text-white mb-1">Medical Reports</h3>
            <p className="text-sm text-secondary-600 dark:text-secondary-400">Review patient reports</p>
          </Link>
        </div>
      </div>

      {/* Prescription Modal */}
      {showPrescription && selectedAppointment && (
        <PrescriptionForm
          appointment={selectedAppointment}
          onClose={() => {
            setShowPrescription(false);
            setSelectedAppointment(null);
          }}
          onSubmit={(data) => handleCompleteConsultation(selectedAppointment._id, data)}
        />
      )}
    </Layout>
  );
};

export default DoctorDashboard;