import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Star, MapPin, Clock, User, Stethoscope, ChevronLeft, ChevronRight } from 'lucide-react';
import axios from 'axios';
import Layout from '../components/Layout';

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [specializations, setSpecializations] = useState([]);

  useEffect(() => {
    fetchDoctors();
    fetchSpecializations();
  }, [currentPage, selectedSpecialization]);

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const params = { page: currentPage, limit: 9 };
      if (selectedSpecialization) params.specialization = selectedSpecialization;
      const response = await axios.get('/api/users/doctors', { params });
      setDoctors(response.data.doctors);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSpecializations = async () => {
    try {
      const response = await axios.get('/api/doctors/specializations');
      setSpecializations(response.data);
    } catch (error) {
      console.error('Error fetching specializations:', error);
    }
  };

  const filteredDoctors = doctors.filter(doctor =>
    doctor.userId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doctor.specialization?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-2xl p-6 text-white">
          <h1 className="text-3xl font-bold mb-2">Find Your Doctor</h1>
          <p className="text-primary-100">Book appointments with top healthcare professionals</p>
        </div>

        {/* Search and Filter */}
        <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-secondary-400" />
              <input
                type="text"
                placeholder="Search by doctor name or specialization..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
              />
            </div>
            <div className="md:w-64">
              <select
                value={selectedSpecialization}
                onChange={(e) => setSelectedSpecialization(e.target.value)}
                className="w-full px-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-secondary-700 dark:text-white"
              >
                <option value="">All Specializations</option>
                {specializations.map(spec => (
                  <option key={spec} value={spec}>{spec}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Doctors Grid */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDoctors.map((doctor) => (
                <div key={doctor._id} className="bg-white dark:bg-secondary-800 rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="h-16 w-16 rounded-full bg-gradient-to-r from-primary-500 to-primary-700 flex items-center justify-center text-white text-2xl font-bold">
                            {doctor.userId?.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-secondary-900 dark:text-white">{doctor.userId?.name}</h3>
                            <p className="text-primary-600 dark:text-primary-400 flex items-center gap-1">
                              <Stethoscope className="h-4 w-4" />
                              {doctor.specialization}
                            </p>
                          </div>
                        </div>
                        
                        <div className="space-y-2 mb-4">
                          <div className="flex items-center gap-2 text-sm text-secondary-600 dark:text-secondary-400">
                            <Star className="h-4 w-4 text-yellow-500 fill-current" />
                            <span>{doctor.rating || 4.5} / 5.0</span>
                            <span className="text-secondary-400">•</span>
                            <span>{doctor.totalPatients || 0}+ patients</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-secondary-600 dark:text-secondary-400">
                            <Clock className="h-4 w-4" />
                            <span>{doctor.experience} years experience</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-secondary-600 dark:text-secondary-400">
                            <MapPin className="h-4 w-4" />
                            <span>{doctor.clinicAddress || 'Online Consultation Available'}</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between mt-4">
                          <div>
                            <p className="text-sm text-secondary-500 dark:text-secondary-400">Consultation Fee</p>
                            <p className="text-2xl font-bold text-primary-600">${doctor.consultationFee}</p>
                          </div>
                          <Link
                            to={`/patient/book/${doctor.userId?._id}`}
                            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                          >
                            Book Appointment
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-2 border border-secondary-300 dark:border-secondary-600 rounded-lg disabled:opacity-50"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`px-4 py-2 rounded-lg ${
                      currentPage === i + 1
                        ? 'bg-primary-600 text-white'
                        : 'border border-secondary-300 dark:border-secondary-600 hover:bg-secondary-50'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 border border-secondary-300 dark:border-secondary-600 rounded-lg disabled:opacity-50"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
};

export default Doctors;