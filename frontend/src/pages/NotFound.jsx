import React from 'react';
import { Link } from 'react-router-dom';
import { Home, AlertTriangle } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-100">
      <div className="text-center">
        <div className="flex justify-center mb-6">
          <div className="h-24 w-24 bg-yellow-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="h-12 w-12 text-yellow-600" />
          </div>
        </div>
        <h1 className="text-6xl font-bold text-secondary-900 mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-secondary-700 mb-2">Page Not Found</h2>
        <p className="text-secondary-500 mb-8">The page you are looking for doesn't exist or has been moved.</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Home className="h-5 w-5" />
          Go Back Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;