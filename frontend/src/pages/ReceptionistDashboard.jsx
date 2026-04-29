import React, { useState, useEffect } from 'react';
import { Calendar, Users, UserPlus, Clock, CheckCircle, XCircle, Search, Filter, Phone, Mail } from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';
import Layout from '../components/Layout';
import toast from 'react-hot-toast';

const ReceptionistDashboard = () => {
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [showWalkinModal, setShowWalkinModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [walkinForm, setWalkinForm] = useState({
    patientName: '',
    patientPhone: '',
    patientEmail: '',
    doctorId: '',
    symptoms: ''
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const [appointmentsRes, doctorsRes, patientsRes] = await Promise.all([
        axios.get(`/api/appointments?date=${today}`),
        axios.get('/api/users/doctors?limit=100'),
        axios.get('/api/users/patients?limit=50')
      ]);
      
      setTodayAppointments(appointmentsRes.data);
      setDoctors(doctorsRes.data.doctors);
      setPatients(patientsRes.data.users);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (appointmentId, status) => {
    try {
      await axios.put(`/api/appointments/${appointmentId}`, { status });
      toast.success(`Appointment ${status}`);
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleWalkinBooking = async (e) => {
    e.preventDefault();
    if (!walkinForm.doctorId) {
      toast.error('Please select a doctor');
      return;
    }

    try {
      // First create patient if doesn't exist
      let patientId;
      const existingPatient = patients.find(p => p.email === walkinForm.patientEmail);
      
      if (existingPatient) {
        patientId = existingPatient._id;
      } else {
        const patientRes = await axios.post('/api/users/patient', {
          name: walkinForm.patientName,
          email: walkinForm.patientEmail,
          phone: walkinForm.patientPhone,
          password: Math.random().toString(36).slice(-8)
        });
        patientId = patientRes.data._id;
      }
      
      // Create appointment
      const now = new Date();
      const timeSlot = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      await axios.post('/api/appointments', {
        patientId,
        doctorId: walkinForm.doctorId,
        date: now.toISOString().split('T')[0],
        timeSlot: { start: timeSlot, end: `${parseInt(now.getHours()) + 1}:${now.getMinutes()}` },
        type: 'in-person',
        symptoms: walkinForm.symptoms,
        status: 'confirmed'
      });
      
      toast.success('Walk-in appointment created');
      setShowWalkinModal(false);
      setWalkinForm({ patientName: '', patientPhone: '', patientEmail: '', doctorId: '', symptoms: '' });
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to create appointment');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-700',
      confirmed: 'bg-green-100 text-green-700',
      completed: 'bg-blue-100 text-blue-700',
      cancelled: 'bg-red-100 text-red-700'
    };
    return badges[status] || badges.pending;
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
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold mb-2">Receptionist Dashboard</h1>
              <p className="text-primary-100">Manage appointments and walk-in patients</p>
            </div>
            <button
              onClick={() => setShowWalkinModal(true)}
              className="px-4 py-2 bg-white text-primary-600 rounded-lg hover:bg-primary-50 flex items-center gap-2"
            >
              <UserPlus className="h-5 w-5" />
              Walk-in Patient
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-500">Today's Appointments</p>
                <p className="text-3xl font-bold text-primary-600">{todayAppointments.length}</p>
              </div>
              <Calendar className="h-10 w-10 text-primary-200" />
            </div>
          </div>
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-500">Available Doctors</p>
                <p className="text-3xl font-bold text-green-600">{doctors.filter(d => d.isApproved).length}</p>
              </div>
              <Users className="h-10 w-10 text-green-200" />
            </div>
          </div>
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-secondary-500">Total Patients</p>
                <p className="text-3xl font-bold text-purple-600">{patients.length}</p>
              </div>
              <Users className="h-10 w-10 text-purple-200" />
            </div>
          </div>
        </div>

        {/* Today's Schedule */}
        <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold mb-4 text-secondary-900 dark:text-white">Today's Schedule</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary-50 dark:bg-secondary-700">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">Time</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Patient</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Doctor</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Type</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-200">
                {todayAppointments.map((apt) => (
                  <tr key={apt._id}>
                    <td className="px-4 py-3 text-sm">{apt.timeSlot?.start}</td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium">{apt.patientId?.name}</p>
                        <p className="text-xs text-secondary-500">{apt.patientId?.phone}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">{apt.doctorId?.name}</td>
                    <td className="px-4 py-3">
                      <span className="capitalize">{apt.type}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs ${getStatusBadge(apt.status)}`}>
                        {apt.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        {apt.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleStatusUpdate(apt._id, 'confirmed')}
                              className="p-1 text-green-600 hover:bg-green-50 rounded"
                            >
                              <CheckCircle className="h-5 w-5" />
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(apt._id, 'cancelled')}
                              className="p-1 text-red-600 hover:bg-red-50 rounded"
                            >
                              <XCircle className="h-5 w-5" />
                            </button>
                          </>
                        )}
                        {apt.status === 'confirmed' && (
                          <button
                            onClick={() => handleStatusUpdate(apt._id, 'completed')}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                          >
                            <CheckCircle className="h-5 w-5" />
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
      </div>

      {/* Walk-in Modal */}
      {showWalkinModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-xl max-w-md w-full">
            <div className="p-4 border-b flex justify-between items-center">
              <h2 className="text-xl font-bold">Walk-in Patient Registration</h2>
              <button onClick={() => setShowWalkinModal(false)} className="p-1 hover:bg-secondary-100 rounded">✕</button>
            </div>
            <form onSubmit={handleWalkinBooking} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Patient Name *</label>
                <input
                  type="text"
                  required
                  value={walkinForm.patientName}
                  onChange={(e) => setWalkinForm({ ...walkinForm, patientName: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={walkinForm.patientPhone}
                  onChange={(e) => setWalkinForm({ ...walkinForm, patientPhone: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  value={walkinForm.patientEmail}
                  onChange={(e) => setWalkinForm({ ...walkinForm, patientEmail: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Select Doctor *</label>
                <select
                  required
                  value={walkinForm.doctorId}
                  onChange={(e) => setWalkinForm({ ...walkinForm, doctorId: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Select Doctor</option>
                  {doctors.filter(d => d.isApproved).map(doctor => (
                    <option key={doctor.userId._id} value={doctor.userId._id}>
                      Dr. {doctor.userId.name} - {doctor.specialization}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Symptoms</label>
                <textarea
                  value={walkinForm.symptoms}
                  onChange={(e) => setWalkinForm({ ...walkinForm, symptoms: e.target.value })}
                  rows="3"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="Describe symptoms..."
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Create Appointment
              </button>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default ReceptionistDashboard;