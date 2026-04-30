export const validateEmail = (v) => {
  if (!v?.trim()) return 'Email is required';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Enter a valid email address';
  return '';
};

export const validateMobile = (v) => {
  if (!v?.trim()) return 'Mobile number is required';
  if (!/^[6-9]\d{9}$/.test(v)) return 'Enter a valid 10-digit Indian mobile number';
  return '';
};

export const validateOtp = (v) => {
  if (!v?.trim()) return 'OTP is required';
  if (!/^\d{6}$/.test(v)) return 'OTP must be exactly 6 digits';
  return '';
};

export const validatePassword = (v) => {
  if (!v) return 'Password is required';
  if (v.length < 8) return 'Minimum 8 characters';
  if (!/[A-Z]/.test(v)) return 'Must contain at least one uppercase letter';
  if (!/[0-9]/.test(v)) return 'Must contain at least one number';
  if (!/[!@#$%^&*]/.test(v)) return 'Must contain a special character (!@#$%^&*)';
  return '';
};

export const validateRequired = (v, label) => {
  if (!v?.toString().trim()) return `${label} is required`;
  return '';
};

export const validateAadhaar = (v) => {
  if (!v?.trim()) return 'Aadhaar number is required';
  if (!/^\d{12}$/.test(v)) return 'Aadhaar must be 12 digits';
  return '';
};

export const validatePAN = (v) => {
  if (!v?.trim()) return 'PAN number is required';
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(v.toUpperCase())) return 'Invalid PAN format (e.g. ABCDE1234F)';
  return '';
};

export const validatePincode = (v) => {
  if (!v?.trim()) return 'Pincode is required';
  if (!/^\d{6}$/.test(v)) return 'Pincode must be 6 digits';
  return '';
};

export const validateIFSC = (v) => {
  if (!v?.trim()) return 'IFSC code is required';
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(v.toUpperCase())) return 'Invalid IFSC code format';
  return '';
};

export const validateFile = (file, label) => {
  if (!file) return `${label} is required`;
  const allowed = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
  if (!allowed.includes(file.type)) return 'Only JPG, PNG or PDF allowed';
  if (file.size > 5 * 1024 * 1024) return 'File size must be under 5MB';
  return '';
};

export const validateConfirmPassword = (value, password) => {
  if (!value) return 'Please confirm your password';
  if (value !== password) return 'Passwords do not match';
  return '';
};
