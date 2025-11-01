import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds timeout
  withCredentials: false,
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Log request for debugging (only in development)
    if (process.env.NODE_ENV === 'development') {
      console.log(`API Request: ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    }

    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Handle token expiration and errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 Unauthorized - token expired
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }

    // Handle 429 Too Many Requests
    if (error.response?.status === 429) {
      console.error('Rate limit exceeded:', error.response.data);
      // Don't redirect, just reject with error message
    }

    // Handle network errors (no response from server)
    if (!error.response) {
      console.error('Network error:', error.message);
      console.error('Error code:', error.code);
      console.error('Backend URL:', API_BASE_URL);

      // Provide user-friendly error message
      if (error.code === 'ECONNREFUSED') {
        error.userMessage = 'Unable to connect to server. Please check if the backend server is running.';
      } else if (error.code === 'ETIMEDOUT' || error.message.includes('timeout')) {
        error.userMessage = 'Request timed out. Please try again.';
      } else if (error.code === 'ERR_NETWORK') {
        error.userMessage = 'Network error. Please check your internet connection and ensure the server is running.';
      } else {
        error.userMessage = `Network error: ${error.message || 'Unknown error'}`;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
