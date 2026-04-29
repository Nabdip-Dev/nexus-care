// Email validation
export const validateEmail = (email) => {
  const re = /^[^\s@]+@([^\s@.,]+\.)+[^\s@.,]{2,}$/;
  return re.test(email);
};

// Phone number validation
export const validatePhone = (phone) => {
  const re = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
  return re.test(phone);
};

// Password validation
export const validatePassword = (password) => {
  const hasMinLength = password.length >= 6;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  
  return {
    isValid: hasMinLength,
    errors: {
      minLength: !hasMinLength,
      upperCase: !hasUpperCase,
      lowerCase: !hasLowerCase,
      number: !hasNumber
    },
    message: !hasMinLength ? 'Password must be at least 6 characters' : null
  };
};

// Name validation
export const validateName = (name) => {
  return {
    isValid: name.length >= 2,
    message: name.length < 2 ? 'Name must be at least 2 characters' : null
  };
};

// Age validation
export const validateAge = (age) => {
  const ageNum = parseInt(age);
  return {
    isValid: !isNaN(ageNum) && ageNum >= 0 && ageNum <= 150,
    message: 'Please enter a valid age between 0 and 150'
  };
};

// Date validation
export const validateDate = (date) => {
  const selectedDate = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  return {
    isValid: selectedDate >= today,
    message: selectedDate < today ? 'Please select a future date' : null
  };
};

// Time slot validation
export const validateTimeSlot = (startTime, endTime) => {
  return {
    isValid: startTime < endTime,
    message: startTime >= endTime ? 'End time must be after start time' : null
  };
};

// Form validation helper
export const validateForm = (data, rules) => {
  const errors = {};
  let isValid = true;
  
  for (const field in rules) {
    const value = data[field];
    const rule = rules[field];
    
    if (rule.required && (!value || value.trim() === '')) {
      errors[field] = `${field} is required`;
      isValid = false;
    } else if (rule.pattern && !rule.pattern.test(value)) {
      errors[field] = rule.message || `Invalid ${field}`;
      isValid = false;
    } else if (rule.minLength && value.length < rule.minLength) {
      errors[field] = `${field} must be at least ${rule.minLength} characters`;
      isValid = false;
    } else if (rule.maxLength && value.length > rule.maxLength) {
      errors[field] = `${field} must be less than ${rule.maxLength} characters`;
      isValid = false;
    } else if (rule.custom && !rule.custom(value)) {
      errors[field] = rule.message || `Invalid ${field}`;
      isValid = false;
    }
  }
  
  return { isValid, errors };
};

// Common validation rules
export const validationRules = {
  name: {
    required: true,
    minLength: 2,
    maxLength: 100,
    message: 'Please enter a valid name'
  },
  email: {
    required: true,
    pattern: /^[^\s@]+@([^\s@.,]+\.)+[^\s@.,]{2,}$/,
    message: 'Please enter a valid email address'
  },
  phone: {
    pattern: /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/,
    message: 'Please enter a valid phone number'
  },
  password: {
    required: true,
    minLength: 6,
    message: 'Password must be at least 6 characters'
  }
};