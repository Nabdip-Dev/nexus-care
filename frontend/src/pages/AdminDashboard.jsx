import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Users, UserPlus, Stethoscope, Calendar, DollarSign, TrendingUp, Activity, Shield, Edit, Trash2, CheckCircle, XCircle } from 'lucide-react';
import axios from 'axios';
import { Line, Bar, Pie } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import Layout from '../components/Layout';
import StatsCard from '../components/StatsCard';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend);

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, usersRes, doctorsRes, appointmentsRes] = await Promise.all([
        axios.get('/api/admin/stats'),
        axios.get('/api/admin/users?limit=50'),
        axios.get('/api/admin/doctors?isApproved=false'),
        axios.get('/api/admin/appointments?limit=100')
      ]);
      
      setStats(statsRes.data);
      setUsers(usersRes.data.users);
      setDoctors(doctorsRes.data);
      setAppointments(appointmentsRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveDoctor = async (doctorId) => {
    try {
      await axios.put(`/api/admin/doctors/${doctorId}/approve`, { isApproved: true });
      fetchDashboardData();
    } catch (error) {
      console.error('Error approving doctor:', error);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await axios.delete(`/api/admin/users/${userId}`);
        fetchDashboardData();
      } catch (error) {
        console.error('Error deleting user:', error);
      }
    }
  };

  const chartData = {
    appointments: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      datasets: [
        {
          label: 'Appointments',
          data: [65, 78, 90, 85, 102, 110, 125, 130, 145, 160, 175, 190],
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.5)',
          tension: 0.4,
        },
      ],
    },
    revenue: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      datasets: [
        {
          label: 'Revenue ($)',
          data: [12500, 15000, 18200, 16800, 21000, 24500],
          backgroundColor: 'rgba(34, 197, 94, 0.5)',
        },
      ],
    },
    userDistribution: {
      labels: ['Patients', 'Doctors', 'Receptionists', 'Admins'],
      datasets: [
        {
          data: [stats.totalPatients || 1250, stats.totalDoctors || 45, stats.totalReceptionists || 8, 3],
          backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'],
        },
      ],
    },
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
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white">
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-primary-100">Welcome back, {user?.name}!</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard title="Total Users" value={stats.totalUsers || 0} icon={<Users className="h-8 w-8" />} color="bg-blue-500" />
          <StatsCard title="Total Doctors" value={stats.totalDoctors || 0} icon={<Stethoscope className="h-8 w-8" />} color="bg-green-500" />
          <StatsCard title="Appointments" value={stats.totalAppointments || 0} icon={<Calendar className="h-8 w-8" />} color="bg-purple-500" />
          <StatsCard title="Revenue" value={`$${(stats.totalRevenue || 0).toLocaleString()}`} icon={<DollarSign className="h-8 w-8" />} color="bg-orange-500" />
        </div>

        {/* Tabs */}
        <div className="flex gap-4 border-b border-secondary-200 dark:border-secondary-700">
          <button onClick={() => setSelectedTab('overview')} className={`px-4 py-2 font-medium ${selectedTab === 'overview' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-secondary-600'}`}>
            Overview
          </button>
          <button onClick={() => setSelectedTab('users')} className={`px-4 py-2 font-medium ${selectedTab === 'users' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-secondary-600'}`}>
            Users
          </button>
          <button onClick={() => setSelectedTab('doctors')} className={`px-4 py-2 font-medium ${selectedTab === 'doctors' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-secondary-600'}`}>
            Doctor Approvals
          </button>
        </div>

        {selectedTab === 'overview' && (
          <>
            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
                <h3 className="text-lg font-semibold mb-4">Appointment Trends</h3>
                <Line data={chartData.appointments} options={{ responsive: true }} />
              </div>
              <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
                <h3 className="text-lg font-semibold mb-4">Revenue Overview</h3>
                <Bar data={chartData.revenue} options={{ responsive: true }} />
              </div>
            </div>
            <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">User Distribution</h3>
              <div className="w-96 mx-auto">
                <Pie data={chartData.userDistribution} options={{ responsive: true }} />
              </div>
            </div>
          </>
        )}

        {selectedTab === 'users' && (
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-secondary-50 dark:bg-secondary-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-secondary-200 dark:divide-secondary-700">
                  {users.map((user) => (
                    <tr key={user._id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-secondary-900 dark:text-white">{user.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-600 dark:text-secondary-400">{user.email}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm capitalize">{user.role}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded-full ${user.isVerified ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {user.isVerified ? 'Verified' : 'Pending'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button onClick={() => handleDeleteUser(user._id)} className="text-red-600 hover:text-red-700">
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {selectedTab === 'doctors' && (
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-secondary-50 dark:bg-secondary-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">Doctor Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">Specialization</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">Experience</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">Fee</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-secondary-200 dark:divide-secondary-700">
                  {doctors.map((doctor) => (
                    <tr key={doctor._id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-secondary-900 dark:text-white">{doctor.userId?.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{doctor.specialization}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{doctor.experience} years</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">${doctor.consultationFee}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button onClick={() => handleApproveDoctor(doctor.userId._id)} className="text-green-600 hover:text-green-700 mr-3">
                          <CheckCircle className="h-5 w-5" />
                        </button>
                        <button onClick={() => handleDeleteUser(doctor.userId._id)} className="text-red-600 hover:text-red-700">
                          <XCircle className="h-5 w-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AdminDashboard;