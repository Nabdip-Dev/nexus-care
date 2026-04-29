import React, { useState, useEffect } from 'react';
import { FileText, Download, Eye, Calendar, User, Stethoscope, Pill, Clock } from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';
import Layout from '../components/Layout';
import toast from 'react-hot-toast';

const Prescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPrescription, setSelectedPrescription] = useState(null);

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {
    try {
      const response = await axios.get('/api/prescriptions');
      setPrescriptions(response.data.prescriptions || response.data);
    } catch (error) {
      console.error('Error fetching prescriptions:', error);
      toast.error('Failed to load prescriptions');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (prescription) => {
    try {
      const response = await axios.get(`/api/prescriptions/${prescription._id}/download`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `prescription_${prescription._id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Download started');
    } catch (error) {
      toast.error('Failed to download prescription');
    }
  };

  const handleView = (prescription) => {
    setSelectedPrescription(prescription);
  };

  const closeModal = () => {
    setSelectedPrescription(null);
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
          <h1 className="text-3xl font-bold mb-2">My Prescriptions</h1>
          <p className="text-primary-100">View and download all your medical prescriptions</p>
        </div>

        {prescriptions.length === 0 ? (
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-12 text-center">
            <FileText className="h-16 w-16 mx-auto text-secondary-400 mb-4" />
            <h3 className="text-xl font-semibold text-secondary-900 dark:text-white mb-2">No Prescriptions Found</h3>
            <p className="text-secondary-600 dark:text-secondary-400">No prescriptions have been issued yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {prescriptions.map((prescription) => (
              <div key={prescription._id} className="bg-white dark:bg-secondary-800 rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="h-10 w-10 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                          <FileText className="h-5 w-5 text-primary-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-secondary-900 dark:text-white">
                            {prescription.diagnosis || 'Medical Prescription'}
                          </h3>
                          <p className="text-xs text-secondary-500 dark:text-secondary-400">
                            {format(new Date(prescription.createdAt), 'MMMM dd, yyyy')}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleView(prescription)}
                        className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => handleDownload(prescription)}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        title="Download PDF"
                      >
                        <Download className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-secondary-600 dark:text-secondary-400">
                      <User className="h-4 w-4" />
                      <span>Patient: {prescription.patientId?.name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-secondary-600 dark:text-secondary-400">
                      <Stethoscope className="h-4 w-4" />
                      <span>Doctor: Dr. {prescription.doctorId?.name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-secondary-600 dark:text-secondary-400">
                      <Pill className="h-4 w-4" />
                      <span>Medicines: {prescription.medicines?.length || 0}</span>
                    </div>
                    {prescription.followUpDate && (
                      <div className="flex items-center gap-2 text-sm text-secondary-600 dark:text-secondary-400">
                        <Calendar className="h-4 w-4" />
                        <span>Follow-up: {format(new Date(prescription.followUpDate), 'MMM dd, yyyy')}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="border-t border-secondary-200 dark:border-secondary-700 pt-3">
                    <p className="text-sm text-secondary-600 dark:text-secondary-400 line-clamp-2">
                      {prescription.notes || 'No additional notes'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Prescription Modal */}
      {selectedPrescription && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-secondary-800 border-b border-secondary-200 dark:border-secondary-700 p-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-secondary-900 dark:text-white">Prescription Details</h2>
              <button onClick={closeModal} className="p-1 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded">✕</button>
            </div>
            <div className="p-6">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-primary-600">NEXUS CARE</h3>
                <p className="text-sm text-secondary-500">Medical Prescription</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-6 pb-4 border-b border-secondary-200">
                <div>
                  <p className="text-xs text-secondary-500">Patient Name</p>
                  <p className="font-semibold">{selectedPrescription.patientId?.name}</p>
                </div>
                <div>
                  <p className="text-xs text-secondary-500">Date</p>
                  <p className="font-semibold">{format(new Date(selectedPrescription.createdAt), 'PPP')}</p>
                </div>
                <div>
                  <p className="text-xs text-secondary-500">Doctor</p>
                  <p className="font-semibold">Dr. {selectedPrescription.doctorId?.name}</p>
                </div>
                <div>
                  <p className="text-xs text-secondary-500">Specialization</p>
                  <p className="font-semibold">{selectedPrescription.doctorSpecialization || 'General Medicine'}</p>
                </div>
              </div>
              
              <div className="mb-6">
                <h4 className="font-semibold mb-2">Diagnosis</h4>
                <p className="text-secondary-700 dark:text-secondary-300">{selectedPrescription.diagnosis}</p>
              </div>
              
              <div className="mb-6">
                <h4 className="font-semibold mb-3">Medicines</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-secondary-50 dark:bg-secondary-700">
                      <tr>
                        <th className="px-3 py-2 text-left">Medicine</th>
                        <th className="px-3 py-2 text-left">Dosage</th>
                        <th className="px-3 py-2 text-left">Frequency</th>
                        <th className="px-3 py-2 text-left">Duration</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-secondary-200">
                      {selectedPrescription.medicines.map((med, idx) => (
                        <tr key={idx}>
                          <td className="px-3 py-2">{med.name}</td>
                          <td className="px-3 py-2">{med.dosage || '-'}</td>
                          <td className="px-3 py-2">{med.frequency || '-'}</td>
                          <td className="px-3 py-2">{med.duration || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              
              {selectedPrescription.notes && (
                <div className="mb-6">
                  <h4 className="font-semibold mb-2">Additional Notes</h4>
                  <p className="text-secondary-700 dark:text-secondary-300">{selectedPrescription.notes}</p>
                </div>
              )}
              
              {selectedPrescription.followUpDate && (
                <div className="mb-6 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-yellow-600" />
                    <span className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                      Follow-up scheduled for {format(new Date(selectedPrescription.followUpDate), 'PPP')}
                    </span>
                  </div>
                </div>
              )}
              
              <div className="flex justify-end gap-3 pt-4 border-t border-secondary-200">
                <button
                  onClick={closeModal}
                  className="px-4 py-2 border border-secondary-300 rounded-lg hover:bg-secondary-50"
                >
                  Close
                </button>
                <button
                  onClick={() => handleDownload(selectedPrescription)}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Prescriptions;