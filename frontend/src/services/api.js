import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  verifyOTP: (data) => api.post('/auth/verify-otp', data),
  login: (data) => api.post('/auth/login', data),
  resendOTP: (data) => api.post('/auth/resend-otp', data)
};

// User APIs
export const userAPI = {
  getProfile: () => api.get('/users/me'),
  updateProfile: (data) => api.put('/users/me', data),
  getDoctors: (params) => api.get('/users/doctors', { params }),
  getDoctorById: (id) => api.get(`/users/doctors/${id}`),
  getDoctorSlots: (id) => api.get(`/users/doctors/${id}/slots`)
};

// Appointment APIs
export const appointmentAPI = {
  create: (data) => api.post('/appointments', data),
  getPatientAppointments: (params) => api.get('/appointments/patient', { params }),
  getDoctorAppointments: (params) => api.get('/appointments/doctor', { params }),
  updateStatus: (id, status) => api.put(`/appointments/${id}`, { status }),
  cancel: (id) => api.put(`/appointments/${id}`, { status: 'cancelled' })
};

// Prescription APIs
export const prescriptionAPI = {
  create: (data) => api.post('/prescriptions', data),
  getAll: () => api.get('/prescriptions'),
  getById: (id) => api.get(`/prescriptions/${id}`),
  downloadPDF: (id) => api.get(`/prescriptions/${id}/download`, { responseType: 'blob' })
};

// Report APIs
export const reportAPI = {
  upload: (formData) => api.post('/reports/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getAll: () => api.get('/reports'),
  getById: (id) => api.get(`/reports/${id}`),
  delete: (id) => api.delete(`/reports/${id}`)
};

// Symptom APIs
export const symptomAPI = {
  analyze: (data) => api.post('/symptoms/analyze', data),
  healthRisk: (data) => api.post('/symptoms/health-risk', data)
};

// Pharmacy APIs
export const pharmacyAPI = {
  getMedicines: (params) => api.get('/pharmacy/medicines', { params }),
  getPharmacies: () => api.get('/pharmacy/pharmacies'),
  createOrder: (data) => api.post('/pharmacy/orders', data),
  getOrders: () => api.get('/pharmacy/orders')
};

export default api;