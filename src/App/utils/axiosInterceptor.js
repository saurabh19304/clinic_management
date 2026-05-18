import axios from 'axios';

// Create a function to get the current token
const getCurrentToken = () => {
  const cookieToken = document.cookie.replace(
    /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
    "$1"
  );
  const localStorageToken = localStorage.getItem('authToken') || localStorage.getItem('jwt_token');
  const token = cookieToken || localStorageToken;
  if (token && !localStorage.getItem('jwt_token')) {
    try {
      localStorage.setItem('jwt_token', token);
    } catch (e) {
      console.warn('Failed to set jwt_token in localStorage:', e);
    }
  }
  return token;
};

// Set up request interceptor
axios.interceptors.request.use(
  (config) => {
    const token = getCurrentToken();
    if (token) {
      config.headers.Authorization = `JWT ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Set up response interceptor to handle 401/403 errors
axios.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Token might be expired or invalid
      console.warn('Authentication error:', error.response?.data?.detail || 'Authentication failed');
      // You could trigger a logout here if needed
    }
    return Promise.reject(error);
  }
);

export default axios;
