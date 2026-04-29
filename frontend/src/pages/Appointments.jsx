import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, Clock, Video, MapPin, ChevronDown, ChevronUp, Filter } from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';
import Layout from '../components/Layout';
import toast from 'react-hot-toast';

const Appointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    fetchAppointments();
  }, [filter]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      let url;
      if (user?.role === 'patient') {
        url = '/api/appointments/patient';
      } else if (user?.role === 'doctor') {
        url = '/api/appointments/doctor';
      }
      
      const response = await axios.get(url, { params: { status: filter !== 'all' ? filter : undefined } });
      setAppointments(response.data.appointments || response.data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelAppointment = async (id) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      try {
        await axios.put(`/api/appointments/${id}`, { status: 'cancelled' });
        toast.success('Appointment cancelled');
        fetchAppointments();
      } catch (error) {
        toast.error('Failed to cancel appointment');
      }
    }
  };

  const handleJoinCall = (appointment) => {
    if (appointment.meetingLink) {
      window.open(appointment.meetingLink, '_blank');
    } else {
      toast.error('Meeting link not available yet');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400',
      confirmed: 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400',
      completed: 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400',
      cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400',
      'no-show': 'bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-400'
    };
    return colors[status] || colors.pending;
  };

  const filters = [
    { value: 'all', label: 'All' },
    { value: 'pending', label: 'Pending' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' }
  ];

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white">
          <h1 className="text-3xl font-bold mb-2">My Appointments</h1>
          <p className="text-primary-100">View and manage all your appointments</p>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-4">
          <div className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  filter === f.value
                    ? 'bg-primary-600 text-white'
                    : 'bg-secondary-100 dark:bg-secondary-700 text-secondary-700 dark:text-secondary-300 hover:bg-secondary-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Appointments List */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
          </div>
        ) : appointments.length === 0 ? (
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-12 text-center">
            <Calendar className="h-16 w-16 mx-auto text-secondary-400 mb-4" />
            <h3 className="text-xl font-semibold text-secondary-900 dark:text-white mb-2">No Appointments Found</h3>
            <p className="text-secondary-600 dark:text-secondary-400">You don't have any {filter !== 'all' ? filter : ''} appointments</p>
            {user?.role === 'patient' && (
              <button
                onClick={() => window.location.href = '/patient/doctors'}
                className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
              >
                Book an Appointment
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {appointments.map((appointment) => (
              <div key={appointment._id} className="bg-white dark:bg-secondary-800 rounded-xl shadow-md overflow-hidden">
                <div className="p-6">
                  <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="h-12 w-12 rounded-full bg-gradient-to-r from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold">
                          {(user?.role === 'patient' ? appointment.doctorId?.name : appointment.patientId?.name)?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-secondary-900 dark:text-white">
                            {user?.role === 'patient' ? appointment.doctorId?.name : appointment.patientId?.name}
                          </h3>
                          <p className="text-sm text-secondary-600 dark:text-secondary-400">
                            {user?.role === 'patient' ? appointment.doctorId?.specialization : 'Patient'}
                          </p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                        <div className="flex items-center gap-2 text-secondary-600 dark:text-secondary-400">
                          <Calendar className="h-4 w-4" />
                          <span>{format(new Date(appointment.date), 'EEEE, MMMM dd, yyyy')}</span>
                        </div>
                        <div className="flex items-center gap-2 text-secondary-600 dark:text-secondary-400">
                          <Clock className="h-4 w-4" />
                          <span>{appointment.timeSlot?.start} - {appointment.timeSlot?.end}</span>
                        </div>
                        <div className="flex items-center gap-2 text-secondary-600 dark:text-secondary-400">
                          {appointment.type === 'video' ? <Video className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}
                          <span>{appointment.type === 'video' ? 'Video Consultation' : 'In-Person Visit'}</span>
                        </div>
                        <div>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                            {appointment.status.toUpperCase()}
                          </span>
                        </div>
                      </div>
                      
                      {appointment.symptoms && (
                        <div className="mt-3">
                          <button
                            onClick={() => setExpandedId(expandedId === appointment._id ? null : appointment._id)}
                            className="text-sm text-primary-600 flex items-center gap-1"
                          >
                            {expandedId === appointment._id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            Symptoms
                          </button>
                          {expandedId === appointment._id && (
                            <p className="mt-2 text-sm text-secondary-600 dark:text-secondary-400 p-3 bg-secondary-50 dark:bg-secondary-700 rounded-lg">
                              {appointment.symptoms}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex gap-2">
                      {appointment.status === 'confirmed' && appointment.type === 'video' && (
                        <button
                          onClick={() => handleJoinCall(appointment)}
                          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm"
                        >
                          Join Call
                        </button>
                      )}
                      {appointment.status === 'confirmed' && (
                        <button
                          onClick={() => handleCancelAppointment(appointment._id)}
                          className="px-4 py-2 border border-red-600 text-red-600 rounded-lg hover:bg-red-50 text-sm"
                        >
                          Cancel
                        </button>
                      )}
                      {appointment.prescriptionId && (
                        <button
                          onClick={() => window.location.href = `/patient/prescriptions/${appointment.prescriptionId}`}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm"
                        >
                          View Prescription
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Appointments;