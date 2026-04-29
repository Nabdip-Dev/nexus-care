import React from 'react';

const StatsCard = ({ title, value, icon, color = 'bg-primary-500' }) => {
  return (
    <div className="bg-white dark:bg-secondary-800 rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-secondary-600 dark:text-secondary-400 mb-1">
            {title}
          </p>
          <p className="text-2xl font-bold text-secondary-900 dark:text-white">
            {value}
          </p>
        </div>
        <div className={`${color} rounded-full p-3 text-white`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

export default StatsCard;