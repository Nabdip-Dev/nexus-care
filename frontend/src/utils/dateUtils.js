import { format, parseISO, differenceInDays, addDays, isBefore, isAfter, isToday, isTomorrow, formatDistanceToNow } from 'date-fns';

export const formatDate = (date, formatStr = 'MMM dd, yyyy') => {
  if (!date) return 'N/A';
  return format(typeof date === 'string' ? parseISO(date) : date, formatStr);
};

export const formatTime = (date, formatStr = 'hh:mm a') => {
  if (!date) return 'N/A';
  return format(typeof date === 'string' ? parseISO(date) : date, formatStr);
};

export const formatDateTime = (date, formatStr = 'MMM dd, yyyy hh:mm a') => {
  if (!date) return 'N/A';
  return format(typeof date === 'string' ? parseISO(date) : date, formatStr);
};

export const getRelativeDate = (date) => {
  if (!date) return 'N/A';
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  
  if (isToday(dateObj)) return 'Today';
  if (isTomorrow(dateObj)) return 'Tomorrow';
  
  const daysDiff = differenceInDays(dateObj, new Date());
  if (daysDiff === -1) return 'Yesterday';
  if (Math.abs(daysDiff) <= 7) return format(dateObj, 'EEEE');
  
  return format(dateObj, 'MMM dd, yyyy');
};

export const getTimeAgo = (date) => {
  if (!date) return 'N/A';
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return formatDistanceToNow(dateObj, { addSuffix: true });
};

export const isExpired = (date) => {
  if (!date) return false;
  return isBefore(typeof date === 'string' ? parseISO(date) : date, new Date());
};

export const isUpcoming = (date) => {
  if (!date) return false;
  return isAfter(typeof date === 'string' ? parseISO(date) : date, new Date());
};

export const getDayName = (date) => {
  if (!date) return 'N/A';
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'EEEE');
};

export const getMonthName = (date) => {
  if (!date) return 'N/A';
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'MMMM');
};

export const getYear = (date) => {
  if (!date) return 'N/A';
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'yyyy');
};

export const addDaysToDate = (date, days) => {
  const dateObj = date ? (typeof date === 'string' ? parseISO(date) : new Date(date)) : new Date();
  return addDays(dateObj, days);
};

export const getWeekDates = () => {
  const dates = [];
  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay());
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(startOfWeek);
    date.setDate(startOfWeek.getDate() + i);
    dates.push({
      date: date.toISOString().split('T')[0],
      day: format(date, 'EEE'),
      fullDay: format(date, 'EEEE'),
      isToday: isToday(date)
    });
  }
  return dates;
};

export const getTimeSlots = (startHour = 9, endHour = 17, interval = 30) => {
  const slots = [];
  for (let hour = startHour; hour < endHour; hour++) {
    for (let min = 0; min < 60; min += interval) {
      const time = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
      slots.push(time);
    }
  }
  return slots;
};