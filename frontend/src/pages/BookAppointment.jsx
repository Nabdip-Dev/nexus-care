import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, Clock, Video, MapPin, User, Stethoscope, CheckCircle } from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';
import Layout from '../components/Layout';
import toast from 'react-hot-toast';

const BookAppointment = () => {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [appointmentType, setAppointmentType] = useState('in-person');
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchDoctorDetails();
    fetchAvailableSlots();
  }, [doctorId]);

  const fetchDoctorDetails = async () => {
    try {
      const response = await axios.get(`/api/users/doctors/${doctorId}`);
      setDoctor(response.data);
    } catch (error) {
      console.error('Error fetching doctor:', error);
      toast.error('Failed to load doctor details');
    }
  };

  const fetchAvailableSlots = async () => {
    try {
      const response = await axios.get(`/api/users/doctors/${doctorId}/slots`);
      setAvailableSlots(response.data);
      if (response.data.length > 0) {
        setSelectedDate(response.data[0].date);
      }
    } catch (error) {
      console.error('Error fetching slots:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSlot) {
      toast.error('Please select a time slot');
      return;
    }

    setSubmitting(true);
    try {
      const [start, end] = selectedSlot.split('-');
      const appointmentData = {
        doctorId,
        date: selectedDate,
        timeSlot: { start, end },
        type: appointmentType,
        symptoms
      };
      
      await axios.post('/api/appointments', appointmentData);
      toast.success('Appointment booked successfully!');
      navigate('/patient/appointments');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to book appointment');
    } finally {
      setSubmitting(false);
    }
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
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Doctor Info */}
        <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 rounded-full bg-gradient-to-r from-primary-500 to-primary-700 flex items-center justify-center text-white text-3xl font-bold">
              {doctor?.userId?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">{doctor?.userId?.name}</h1>
              <p className="text-primary-600 dark:text-primary-400 flex items-center gap-1">
                <Stethoscope className="h-4 w-4" />
                {doctor?.specialization}
              </p>
              <p className="text-secondary-600 dark:text-secondary-400 text-sm mt-1">
                {doctor?.experience} years experience • ${doctor?.consultationFee} per visit
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Appointment Type */}
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
            <h2 className="text-lg font-semibold mb-4 text-secondary-900 dark:text-white">Appointment Type</h2>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setAppointmentType('in-person')}
                className={`p-4 border-2 rounded-lg text-center transition-all ${
                  appointmentType === 'in-person'
                    ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-secondary-200 dark:border-secondary-700 hover:border-primary-300'
                }`}
              >
                <MapPin className={`h-6 w-6 mx-auto mb-2 ${appointmentType === 'in-person' ? 'text-primary-600' : 'text-secondary-400'}`} />
                <p className="font-medium">In-Person Visit</p>
                <p className="text-xs text-secondary-500">At clinic</p>
              </button>
              <button
                type="button"
                onClick={() => setAppointmentType('video')}
                className={`p-4 border-2 rounded-lg text-center transition-all ${
                  appointmentType === 'video'
                    ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-secondary-200 dark:border-secondary-700 hover:border-primary-300'
                }`}
              >
                <Video className={`h-6 w-6 mx-auto mb-2 ${appointmentType === 'video' ? 'text-primary-600' : 'text-secondary-400'}`} />
                <p className="font-medium">Video Consultation</p>
                <p className="text-xs text-secondary-500">From anywhere</p>
              </button>
            </div>
          </div>

          {/* Date Selection */}
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
            <h2 className="text-lg font-semibold mb-4 text-secondary-900 dark:text-white">Select Date</h2>
            <div className="grid grid-cols-3 md:grid-cols-7 gap-2">
              {availableSlots.map((slot) => (
                <button
                  key={slot.date}
                  type="button"
                  onClick={() => setSelectedDate(slot.date)}
                  className={`p-3 text-center rounded-lg border transition-all ${
                    selectedDate === slot.date
                      ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20 text-primary-700'
                      : 'border-secondary-200 dark:border-secondary-700 hover:border-primary-300'
                  }`}
                >
                  <p className="text-sm font-medium">{format(new Date(slot.date), 'EEE')}</p>
                  <p className="text-lg font-bold">{format(new Date(slot.date), 'dd')}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Time Slots */}
          {selectedDate && (
            <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
              <h2 className="text-lg font-semibold mb-4 text-secondary-900 dark:text-white">Select Time Slot</h2>
              <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {availableSlots
                  .find(s => s.date === selectedDate)
                  ?.availableSlots.map((slot) => {
                    const isSelected = selectedSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={`p-3 text-center rounded-lg border transition-all ${
                          isSelected
                            ? 'border-primary-600 bg-primary-600 text-white'
                            : 'border-secondary-200 dark:border-secondary-700 hover:border-primary-300'
                        }`}
                      >
                        <Clock className="h-4 w-4 mx-auto mb-1" />
                        <span className="text-sm">{slot}</span>
                      </button>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Symptoms */}
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
            <h2 className="text-lg font-semibold mb-4 text-secondary-900 dark:text-white">Symptoms (Optional)</h2>
            <textarea
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              rows="3"
              className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
              placeholder="Describe your symptoms or reason for visit..."
            />
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg hover:bg-secondary-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:from-primary-700 hover:to-primary-800 disabled:opacity-50"
            >
              {submitting ? 'Booking...' : 'Confirm Appointment'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default BookAppointment;