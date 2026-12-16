export const validateEmail = (email) => {
  return /^\S+@\S+\.\S+$/.test(String(email || '').trim());
};

export const validateRequired = (value) => {
  return String(value || '').trim().length > 0;
};

export const getApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  return error?.response?.data?.message || error?.message || fallback;
};
