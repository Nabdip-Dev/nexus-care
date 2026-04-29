import React, { useEffect } from 'react';
import { CheckCircle, XCircle, Info, AlertTriangle, X } from 'lucide-react';

const Toast = ({ type, message, onClose, duration = 5000 }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);
  
  const icons = {
    success: <CheckCircle className="h-5 w-5 text-green-500" />,
    error: <XCircle className="h-5 w-5 text-red-500" />,
    info: <Info className="h-5 w-5 text-blue-500" />,
    warning: <AlertTriangle className="h-5 w-5 text-yellow-500" />
  };
  
  const colors = {
    success: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
    error: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
    info: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
    warning: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
  };
  
  return (
    <div className={`fixed bottom-4 right-4 z-50 flex items-center p-4 rounded-lg border shadow-lg ${colors[type]} animate-slide-up`}>
      <div className="flex items-center gap-3">
        {icons[type]}
        <p className="text-sm text-secondary-700 dark:text-secondary-300">{message}</p>
        <button onClick={onClose} className="ml-4 text-secondary-400 hover:text-secondary-500">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default Toast;