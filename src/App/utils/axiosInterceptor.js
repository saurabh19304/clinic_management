import axios from 'axios';

// Create a function to get the current token
const getCurrentToken = () => {
  const cookieToken = document.cookie.replace(
    /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
    "$1"
  );
  const localStorageToken = localStorage.getItem('authToken') || localStorage.getItem('jwt_token') || localStorage.getItem('token');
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

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Set up response interceptor to handle 401/403 errors and refresh token
axios.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      
      // If it's the refresh token endpoint itself failing, logout
      if (originalRequest.url.includes('/refresh/') || originalRequest.url.includes('/token/')) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise(function(resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
        .then(token => {
          originalRequest.headers['Authorization'] = 'JWT ' + token;
          return axios(originalRequest);
        })
        .catch(err => {
          return Promise.reject(err);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem('refreshToken');
      
      return new Promise(async (resolve, reject) => {
        try {
          // Attempt to refresh token
          let response;
          if (refreshToken) {
            response = await axios.post('/apiV1/refresh/', { refresh: refreshToken });
          } else {
            // Fallback for cookie-based or ABDM-specific refresh endpoint
            response = await axios.post('/apiV1/abdm/refresh-token/');
          }

          const newToken = response.data?.access || response.data?.token || response.data?.abhaToken;
          
          if (newToken) {
            // Update storage
            localStorage.setItem('authToken', newToken);
            localStorage.setItem('jwt_token', newToken);
            document.cookie = `token=${newToken}; path=/;`;
            
            // Replay queued requests
            processQueue(null, newToken);
            
            originalRequest.headers['Authorization'] = 'JWT ' + newToken;
            resolve(axios(originalRequest));
          } else {
            throw new Error('No token returned');
          }
        } catch (refreshError) {
          processQueue(refreshError, null);
          
          // Clear tokens and redirect to login
          localStorage.removeItem('authToken');
          localStorage.removeItem('jwt_token');
          localStorage.removeItem('refreshToken');
          document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
          
          // Only redirect if we are not already on the login page
          if (window.location.pathname !== '/login') {
            window.location.href = '/login';
          }
          
          reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      });
    }

    return Promise.reject(error);
  }
);

export default axios;
