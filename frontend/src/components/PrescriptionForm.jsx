import React, { useState } from 'react';
import { X, Plus, Trash2, FileText } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const PrescriptionForm = ({ appointment, onClose, onSubmit }) => {
  const [medicines, setMedicines] = useState([{
    name: '',
    dosage: '',
    frequency: '',
    duration: '',
    instructions: ''
  }]);
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [loading, setLoading] = useState(false);

  const addMedicine = () => {
    setMedicines([...medicines, {
      name: '',
      dosage: '',
      frequency: '',
      duration: '',
      instructions: ''
    }]);
  };

  const removeMedicine = (index) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const updateMedicine = (index, field, value) => {
    const updated = [...medicines];
    updated[index][field] = value;
    setMedicines(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (medicines.length === 0 || medicines[0].name === '') {
      toast.error('Please add at least one medicine');
      return;
    }
    
    setLoading(true);
    try {
      const prescriptionData = {
        patientId: appointment.patientId._id,
        doctorId: appointment.doctorId,
        appointmentId: appointment._id,
        medicines: medicines.filter(m => m.name),
        diagnosis,
        notes,
        followUpDate: followUpDate || null
      };
      
      const response = await axios.post('/api/prescriptions', prescriptionData);
      
      // Generate PDF
      await axios.post(`/api/prescriptions/${response.data._id}/generate-pdf`);
      
      toast.success('Prescription saved and PDF generated!');
      onSubmit(prescriptionData);
    } catch (error) {
      toast.error('Failed to save prescription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white dark:bg-secondary-800 border-b border-secondary-200 dark:border-secondary-700 p-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary-600" />
            <h2 className="text-xl font-bold text-secondary-900 dark:text-white">New Prescription</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded">
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Patient Info */}
          <div className="bg-secondary-50 dark:bg-secondary-700/50 rounded-lg p-4">
            <h3 className="font-semibold mb-2 text-secondary-900 dark:text-white">Patient Information</h3>
            <p className="text-secondary-700 dark:text-secondary-300">Name: {appointment.patientId?.name}</p>
            <p className="text-secondary-700 dark:text-secondary-300">Age: {appointment.patientId?.age || 'N/A'}</p>
            <p className="text-secondary-700 dark:text-secondary-300">Date: {new Date().toLocaleDateString()}</p>
          </div>

          {/* Diagnosis */}
          <div>
            <label className="block text-sm font-medium mb-2 text-secondary-700 dark:text-secondary-300">
              Diagnosis *
            </label>
            <textarea
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              required
              rows="3"
              className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
              placeholder="Enter diagnosis..."
            />
          </div>

          {/* Medicines */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300">
                Medicines *
              </label>
              <button
                type="button"
                onClick={addMedicine}
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                <Plus className="h-4 w-4" /> Add Medicine
              </button>
            </div>
            
            <div className="space-y-4">
              {medicines.map((medicine, index) => (
                <div key={index} className="border border-secondary-200 dark:border-secondary-700 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="font-medium text-secondary-900 dark:text-white">Medicine {index + 1}</h4>
                    {index > 0 && (
                      <button
                        type="button"
                        onClick={() => removeMedicine(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Medicine name *"
                      value={medicine.name}
                      onChange={(e) => updateMedicine(index, 'name', e.target.value)}
                      required
                      className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
                    />
                    <input
                      type="text"
                      placeholder="Dosage (e.g., 500mg)"
                      value={medicine.dosage}
                      onChange={(e) => updateMedicine(index, 'dosage', e.target.value)}
                      className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
                    />
                    <input
                      type="text"
                      placeholder="Frequency (e.g., Twice daily)"
                      value={medicine.frequency}
                      onChange={(e) => updateMedicine(index, 'frequency', e.target.value)}
                      className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
                    />
                    <input
                      type="text"
                      placeholder="Duration (e.g., 7 days)"
                      value={medicine.duration}
                      onChange={(e) => updateMedicine(index, 'duration', e.target.value)}
                      className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
                    />
                  </div>
                  <textarea
                    placeholder="Special instructions"
                    value={medicine.instructions}
                    onChange={(e) => updateMedicine(index, 'instructions', e.target.value)}
                    rows="2"
                    className="mt-3 w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium mb-2 text-secondary-700 dark:text-secondary-300">
              Additional Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows="3"
              className="w-full px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
              placeholder="Any additional instructions or notes..."
            />
          </div>

          {/* Follow-up Date */}
          <div>
            <label className="block text-sm font-medium mb-2 text-secondary-700 dark:text-secondary-300">
              Follow-up Date (Optional)
            </label>
            <input
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
              className="px-3 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-secondary-200 dark:border-secondary-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Prescription & Generate PDF'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PrescriptionForm;