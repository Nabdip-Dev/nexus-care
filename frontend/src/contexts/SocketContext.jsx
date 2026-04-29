import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated && user) {
      const newSocket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000');
      setSocket(newSocket);
      
      newSocket.emit('join-room', user.id);
      
      newSocket.on('new-notification', (notification) => {
        setNotifications(prev => [notification, ...prev]);
        toast.custom((t) => (
          <div className={`${t.visible ? 'animate-slide-up' : 'animate-slide-down'} max-w-md w-full bg-white dark:bg-secondary-800 shadow-lg rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5`}>
            <div className="flex-1 w-0 p-4">
              <div className="flex items-start">
                <div className="flex-shrink-0 pt-0.5">
                  <div className="h-10 w-10 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                    <span className="text-primary-600 dark:text-primary-400">📋</span>
                  </div>
                </div>
                <div className="ml-3 flex-1">
                  <p className="text-sm font-medium text-secondary-900 dark:text-white">
                    {notification.title || 'New Notification'}
                  </p>
                  <p className="mt-1 text-sm text-secondary-500 dark:text-secondary-400">
                    {notification.message}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex border-l border-secondary-200 dark:border-secondary-700">
              <button
                onClick={() => toast.dismiss(t.id)}
                className="w-full border border-transparent rounded-none rounded-r-lg p-4 flex items-center justify-center text-sm font-medium text-primary-600 hover:text-primary-500 focus:outline-none"
              >
                Close
              </button>
            </div>
          </div>
        ));
      });
      
      newSocket.on('appointment-update', (data) => {
        toast.success(`Appointment ${data.status}: ${data.message || 'Status updated'}`);
      });
      
      return () => {
        newSocket.close();
      };
    }
  }, [isAuthenticated, user]);

  const sendNotification = (userId, notification) => {
    if (socket) {
      socket.emit('send-notification', { userId, ...notification });
    }
  };

  return (
    <SocketContext.Provider value={{ socket, notifications, sendNotification }}>
      {children}
    </SocketContext.Provider>
  );
};