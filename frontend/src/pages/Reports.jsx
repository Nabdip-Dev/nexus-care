import React, { useState, useEffect } from 'react';
import { FileText, Upload, Download, Eye, Trash2, Activity, AlertCircle, CheckCircle, X } from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';
import Layout from '../components/Layout';
import toast from 'react-hot-toast';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    title: '',
    type: 'blood',
    reportDate: '',
    values: []
  });

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await axios.get('/api/reports');
      setReports(response.data.reports || response.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('report', file);
    formData.append('title', uploadForm.title);
    formData.append('type', uploadForm.type);
    formData.append('reportDate', uploadForm.reportDate || new Date().toISOString().split('T')[0]);

    setUploading(true);
    try {
      const response = await axios.post('/api/reports/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Report uploaded successfully');
      setShowUpload(false);
      setUploadForm({ title: '', type: 'blood', reportDate: '', values: [] });
      fetchReports();
    } catch (error) {
      toast.error('Failed to upload report');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this report?')) {
      try {
        await axios.delete(`/api/reports/${id}`);
        toast.success('Report deleted');
        fetchReports();
      } catch (error) {
        toast.error('Failed to delete report');
      }
    }
  };

  const handleView = (report) => {
    setSelectedReport(report);
  };

  const getTypeIcon = (type) => {
    const icons = {
      blood: '🩸',
      xray: '🦴',
      mri: '🧠',
      ct: '📊',
      urine: '💧',
      other: '📄'
    };
    return icons[type] || '📄';
  };

  const getAbnormalStatus = (report) => {
    if (report.isAbnormal) {
      return { color: 'text-red-600 bg-red-100', icon: AlertCircle, text: 'Abnormal' };
    }
    return { color: 'text-green-600 bg-green-100', icon: CheckCircle, text: 'Normal' };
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
              <h1 className="text-3xl font-bold mb-2">Medical Reports</h1>
              <p className="text-primary-100">View and manage all your medical reports</p>
            </div>
            <button
              onClick={() => setShowUpload(true)}
              className="px-4 py-2 bg-white text-primary-600 rounded-lg hover:bg-primary-50 flex items-center gap-2"
            >
              <Upload className="h-5 w-5" />
              Upload Report
            </button>
          </div>
        </div>

        {reports.length === 0 ? (
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-12 text-center">
            <FileText className="h-16 w-16 mx-auto text-secondary-400 mb-4" />
            <h3 className="text-xl font-semibold text-secondary-900 dark:text-white mb-2">No Reports Found</h3>
            <p className="text-secondary-600 dark:text-secondary-400">Upload your first medical report</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reports.map((report) => {
              const status = getAbnormalStatus(report);
              return (
                <div key={report._id} className="bg-white dark:bg-secondary-800 rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{getTypeIcon(report.type)}</span>
                        <div>
                          <h3 className="font-semibold text-secondary-900 dark:text-white">{report.title}</h3>
                          <p className="text-xs text-secondary-500">{format(new Date(report.reportDate || report.createdAt), 'MMM dd, yyyy')}</p>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${status.color}`}>
                        <status.icon className="h-3 w-3" />
                        {status.text}
                      </span>
                    </div>
                    
                    <div className="mb-4">
                      <p className="text-sm text-secondary-600 dark:text-secondary-400 line-clamp-2">
                        {report.summary || 'No summary available'}
                      </p>
                    </div>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleView(report)}
                        className="flex-1 px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm flex items-center justify-center gap-1"
                      >
                        <Eye className="h-4 w-4" />
                        View
                      </button>
                      <button
                        onClick={() => window.open(report.fileUrl, '_blank')}
                        className="flex-1 px-3 py-2 border border-secondary-300 rounded-lg hover:bg-secondary-50 text-sm flex items-center justify-center gap-1"
                      >
                        <Download className="h-4 w-4" />
                        Download
                      </button>
                      <button
                        onClick={() => handleDelete(report._id)}
                        className="px-3 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 text-sm"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-xl max-w-md w-full">
            <div className="p-4 border-b border-secondary-200 flex justify-between items-center">
              <h2 className="text-xl font-bold">Upload Medical Report</h2>
              <button onClick={() => setShowUpload(false)} className="p-1 hover:bg-secondary-100 rounded">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Report Title</label>
                <input
                  type="text"
                  value={uploadForm.title}
                  onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="e.g., Blood Test Report"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Report Type</label>
                <select
                  value={uploadForm.type}
                  onChange={(e) => setUploadForm({ ...uploadForm, type: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
                >
                  <option value="blood">Blood Test</option>
                  <option value="xray">X-Ray</option>
                  <option value="mri">MRI</option>
                  <option value="ct">CT Scan</option>
                  <option value="urine">Urine Test</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Report Date</label>
                <input
                  type="date"
                  value={uploadForm.reportDate}
                  onChange={(e) => setUploadForm({ ...uploadForm, reportDate: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">File</label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileUpload}
                  className="w-full"
                  disabled={uploading}
                />
                <p className="text-xs text-secondary-500 mt-1">Supported: PDF, JPG, PNG (Max 10MB)</p>
              </div>
              {uploading && (
                <div className="flex items-center justify-center gap-2 py-4">
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-primary-600"></div>
                  <span>Uploading...</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Report View Modal */}
      {selectedReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-secondary-800 border-b p-4 flex justify-between items-center">
              <h2 className="text-xl font-bold">{selectedReport.title}</h2>
              <button onClick={() => setSelectedReport(null)} className="p-1 hover:bg-secondary-100 rounded">✕</button>
            </div>
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <p className="text-sm text-secondary-500">Type: {selectedReport.type.toUpperCase()}</p>
                  <p className="text-sm text-secondary-500">Date: {format(new Date(selectedReport.reportDate || selectedReport.createdAt), 'PPP')}</p>
                </div>
                <button
                  onClick={() => window.open(selectedReport.fileUrl, '_blank')}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download Original
                </button>
              </div>
              
              {selectedReport.values && selectedReport.values.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-semibold mb-3">Test Results</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-secondary-50">
                        <tr>
                          <th className="px-3 py-2 text-left">Parameter</th>
                          <th className="px-3 py-2 text-left">Value</th>
                          <th className="px-3 py-2 text-left">Normal Range</th>
                          <th className="px-3 py-2 text-left">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {selectedReport.values.map((val, idx) => (
                          <tr key={idx}>
                            <td className="px-3 py-2">{val.parameter}</td>
                            <td className="px-3 py-2">{val.value}</td>
                            <td className="px-3 py-2">{val.normalRange}</td>
                            <td className="px-3 py-2">
                              {val.isAbnormal ? (
                                <span className="text-red-600">Abnormal</span>
                              ) : (
                                <span className="text-green-600">Normal</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              
              <div className="bg-secondary-50 dark:bg-secondary-700 rounded-lg p-4">
                <h3 className="font-semibold mb-2">Summary</h3>
                <p className="text-secondary-700 dark:text-secondary-300">{selectedReport.summary}</p>
              </div>
              
              {selectedReport.fileUrl && (
                <div className="mt-6">
                  <h3 className="font-semibold mb-2">Preview</h3>
                  <div className="border rounded-lg p-4">
                    {selectedReport.fileUrl.match(/\.(jpg|jpeg|png)$/i) ? (
                      <img src={selectedReport.fileUrl} alt="Report" className="max-w-full h-auto" />
                    ) : (
                      <iframe src={selectedReport.fileUrl} className="w-full h-96" title="Report" />
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Reports;