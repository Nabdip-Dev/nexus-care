import React from 'react';
import { Calendar, Clock, Video, MapPin, Phone } from 'lucide-react';
import { format } from 'date-fns';

const AppointmentCard = ({ appointment, onCancel, onJoin }) => {
  const getStatusColor = (status) => {
    switch(status) {
      case 'confirmed': return 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400';
      case 'pending': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'completed': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400';
      case 'cancelled': return 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="border border-secondary-200 dark:border-secondary-700 rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
              {appointment.status.toUpperCase()}
            </span>
            {appointment.type === 'video' && (
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400">
                <Video className="h-3 w-3 inline mr-1" />
                Video Call
              </span>
            )}
            {appointment.queueNumber && (
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400">
                Queue #{appointment.queueNumber}
              </span>
            )}
          </div>
          
          <h3 className="font-semibold text-secondary-900 dark:text-white mb-2">
            {appointment.doctorId?.name || appointment.patientId?.name}
          </h3>
          
          <div className="space-y-1 text-sm text-secondary-600 dark:text-secondary-400">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>{format(new Date(appointment.date), 'EEEE, MMMM dd, yyyy')}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span>{appointment.timeSlot?.start} - {appointment.timeSlot?.end}</span>
            </div>
            {appointment.type === 'in-person' && appointment.doctorId?.clinicAddress && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>{appointment.doctorId.clinicAddress}</span>
              </div>
            )}
          </div>
          
          {appointment.symptoms && (
            <p className="mt-2 text-sm text-secondary-600 dark:text-secondary-400">
              Symptoms: {appointment.symptoms}
            </p>
          )}
        </div>
        
        <div className="flex gap-2">
          {appointment.status === 'confirmed' && appointment.type === 'video' && (
            <button
              onClick={onJoin}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium"
            >
              Join Call
            </button>
          )}
          {appointment.status === 'confirmed' && (
            <button
              onClick={onCancel}
              className="px-4 py-2 border border-red-600 text-red-600 rounded-lg hover:bg-red-50 text-sm font-medium"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AppointmentCard;