import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import PrivateRoute from './components/PrivateRoute';
import LoadingSpinner from './components/LoadingSpinner';

// Lazy load pages for better performance
const Login = React.lazy(() => import('./pages/Login'));
const Signup = React.lazy(() => import('./pages/Signup'));
const VerifyOTP = React.lazy(() => import('./pages/VerifyOTP'));
const PatientDashboard = React.lazy(() => import('./pages/PatientDashboard'));
const DoctorDashboard = React.lazy(() => import('./pages/DoctorDashboard'));
const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard'));
const ReceptionistDashboard = React.lazy(() => import('./pages/ReceptionistDashboard'));
const Doctors = React.lazy(() => import('./pages/Doctors'));
const BookAppointment = React.lazy(() => import('./pages/BookAppointment'));
const Appointments = React.lazy(() => import('./pages/Appointments'));
const Prescriptions = React.lazy(() => import('./pages/Prescriptions'));
const Reports = React.lazy(() => import('./pages/Reports'));
const VideoConsultation = React.lazy(() => import('./pages/VideoConsultation'));
const SymptomChecker = React.lazy(() => import('./pages/SymptomChecker'));
const Pharmacy = React.lazy(() => import('./pages/Pharmacy'));
const Profile = React.lazy(() => import('./pages/Profile'));
const Settings = React.lazy(() => import('./pages/Settings'));
const NotFound = React.lazy(() => import('./pages/NotFound'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000,
      cacheTime: 10 * 60 * 1000,
    },
  },
});

function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Preload theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    setLoading(false);
  }, []);

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <SocketProvider>
            <Router>
              <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-secondary-900 dark:to-secondary-800 transition-colors duration-300">
                <Toaster 
                  position="top-right"
                  toastOptions={{
                    duration: 4000,
                    style: {
                      background: 'var(--toast-bg)',
                      color: 'var(--toast-color)',
                      borderRadius: '12px',
                    },
                    success: {
                      iconTheme: {
                        primary: '#10b981',
                        secondary: '#fff',
                      },
                    },
                    error: {
                      iconTheme: {
                        primary: '#ef4444',
                        secondary: '#fff',
                      },
                    },
                  }}
                />
                <React.Suspense fallback={<LoadingSpinner fullScreen />}>
                  <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/verify-otp" element={<VerifyOTP />} />
                    
                    {/* Patient Routes */}
                    <Route path="/patient" element={<PrivateRoute allowedRoles={['patient']} />}>
                      <Route index element={<PatientDashboard />} />
                      <Route path="doctors" element={<Doctors />} />
                      <Route path="book/:doctorId" element={<BookAppointment />} />
                      <Route path="appointments" element={<Appointments />} />
                      <Route path="prescriptions" element={<Prescriptions />} />
                      <Route path="reports" element={<Reports />} />
                      <Route path="symptom-checker" element={<SymptomChecker />} />
                      <Route path="pharmacy" element={<Pharmacy />} />
                      <Route path="video/:appointmentId" element={<VideoConsultation />} />
                      <Route path="profile" element={<Profile />} />
                      <Route path="settings" element={<Settings />} />
                    </Route>
                    
                    {/* Doctor Routes */}
                    <Route path="/doctor" element={<PrivateRoute allowedRoles={['doctor']} />}>
                      <Route index element={<DoctorDashboard />} />
                      <Route path="appointments" element={<Appointments />} />
                      <Route path="prescriptions" element={<Prescriptions />} />
                      <Route path="reports" element={<Reports />} />
                      <Route path="video/:appointmentId" element={<VideoConsultation />} />
                      <Route path="profile" element={<Profile />} />
                      <Route path="settings" element={<Settings />} />
                    </Route>
                    
                    {/* Admin Routes */}
                    <Route path="/admin" element={<PrivateRoute allowedRoles={['admin']} />}>
                      <Route index element={<AdminDashboard />} />
                      <Route path="profile" element={<Profile />} />
                      <Route path="settings" element={<Settings />} />
                    </Route>
                    
                    {/* Receptionist Routes */}
                    <Route path="/receptionist" element={<PrivateRoute allowedRoles={['receptionist']} />}>
                      <Route index element={<ReceptionistDashboard />} />
                      <Route path="profile" element={<Profile />} />
                      <Route path="settings" element={<Settings />} />
                    </Route>
                    
                    <Route path="/" element={<Navigate to="/login" />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </React.Suspense>
              </div>
            </Router>
          </SocketProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;