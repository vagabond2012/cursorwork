import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  // Register user
  register: async (userData) => {
    try {
      const response = await api.post('/register', userData);
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Login user
  login: async (credentials) => {
    try {
      const response = await api.post('/login', credentials);
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Logout user
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Get current user
  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },

  // Get user profile
  getProfile: async () => {
    try {
      const response = await api.get('/profile');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get potential matches
  getMatches: async () => {
    try {
      const response = await api.get('/matches');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Express interest
  expressInterest: async (toUserId, type) => {
    try {
      const response = await api.post('/interest', { toUserId, type });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get connections
  getConnections: async () => {
    try {
      const response = await api.get('/connections');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Ask follow-up question
  askQuestion: async (connectionId, question) => {
    try {
      const response = await api.post(`/connections/${connectionId}/questions`, { question });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Answer question
  answerQuestion: async (connectionId, questionId, answer) => {
    try {
      const response = await api.post(`/connections/${connectionId}/questions/${questionId}/answer`, { answer });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Accept connection
  acceptConnection: async (connectionId, phoneNumber) => {
    try {
      const response = await api.post(`/connections/${connectionId}/accept`, { phoneNumber });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }
};

export default api;