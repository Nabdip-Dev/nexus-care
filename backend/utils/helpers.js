const crypto = require('crypto');

// Generate random OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Generate random password
const generateRandomPassword = (length = 10) => {
  return crypto.randomBytes(length).toString('hex').slice(0, length);
};

// Format date to YYYY-MM-DD
const formatDate = (date) => {
  const d = new Date(date);
  return d.toISOString().split('T')[0];
};

// Format time to HH:MM AM/PM
const formatTime = (time) => {
  const [hours, minutes] = time.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minutes} ${ampm}`;
};

// Check if two time slots overlap
const isTimeSlotOverlap = (slot1, slot2) => {
  return (slot1.start < slot2.end && slot2.start < slot1.end);
};

// Generate time slots between start and end time
const generateTimeSlots = (startTime, endTime, duration = 30) => {
  const slots = [];
  let current = new Date(`2000-01-01 ${startTime}`);
  const end = new Date(`2000-01-01 ${endTime}`);
  
  while (current < end) {
    const start = current.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    current.setMinutes(current.getMinutes() + duration);
    const endSlot = current.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    slots.push({ start, end: endSlot });
  }
  
  return slots;
};

// Calculate age from date of birth
const calculateAge = (dob) => {
  const today = new Date();
  const birthDate = new Date(dob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
};

// Validate email format
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@([^\s@.,]+\.)+[^\s@.,]{2,}$/;
  return emailRegex.test(email);
};

// Validate phone number
const isValidPhone = (phone) => {
  const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
  return phoneRegex.test(phone);
};

// Mask sensitive data
const maskEmail = (email) => {
  const [name, domain] = email.split('@');
  return `${name[0]}${'*'.repeat(name.length - 2)}${name[name.length - 1]}@${domain}`;
};

const maskPhone = (phone) => {
  return `${phone.slice(0, 3)}****${phone.slice(-4)}`;
};

// Pagination helper
const paginate = (query, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  return query.skip(skip).limit(limit);
};

// Calculate BMI
const calculateBMI = (weight, height) => {
  const heightInMeters = height / 100;
  const bmi = weight / (heightInMeters * heightInMeters);
  return bmi.toFixed(1);
};

// Get BMI category
const getBMICategory = (bmi) => {
  if (bmi < 18.5) return 'Underweight';
  if (bmi >= 18.5 && bmi < 25) return 'Normal weight';
  if (bmi >= 25 && bmi < 30) return 'Overweight';
  return 'Obese';
};

// Generate invoice number
const generateInvoiceNumber = () => {
  const year = new Date().getFullYear();
  const month = String(new Date().getMonth() + 1).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `INV-${year}${month}-${random}`;
};

// Sleep/Delay function
const sleep = (ms) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

// Deep clone object
const deepClone = (obj) => {
  return JSON.parse(JSON.stringify(obj));
};

// Get current timestamp
const getCurrentTimestamp = () => {
  return new Date().toISOString();
};

// Check if date is today
const isToday = (date) => {
  const today = new Date();
  return date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear();
};

// Get day name from date
const getDayName = (date) => {
  return date.toLocaleDateString('en-US', { weekday: 'long' });
};

// Calculate days between two dates
const daysBetween = (date1, date2) => {
  const diffTime = Math.abs(date2 - date1);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

module.exports = {
  generateOTP,
  generateRandomPassword,
  formatDate,
  formatTime,
  isTimeSlotOverlap,
  generateTimeSlots,
  calculateAge,
  isValidEmail,
  isValidPhone,
  maskEmail,
  maskPhone,
  paginate,
  calculateBMI,
  getBMICategory,
  generateInvoiceNumber,
  sleep,
  deepClone,
  getCurrentTimestamp,
  isToday,
  getDayName,
  daysBetween
};