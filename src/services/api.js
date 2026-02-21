/**
 * API Configuration
 * Centralized API configuration for the Pedagogies platform
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

/**
 * Default fetch options
 */
const defaultOptions = {
  headers: {
    'Content-Type': 'application/json',
  },
};

/**
 * Get auth token from localStorage
 */
const getAuthToken = () => {
  return localStorage.getItem('token');
};

/**
 * Add auth header if token exists
 */
const getAuthHeaders = () => {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

/**
 * Handle API response
 */
const handleResponse = async (response) => {
  const data = await response.json();
  
  if (!response.ok) {
    const error = new Error(data.message || 'API request failed');
    error.status = response.status;
    error.data = data;
    throw error;
  }
  
  return data;
};

/**
 * API request wrapper
 */
const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...getAuthHeaders(),
      ...options.headers,
    },
  };

  const response = await fetch(url, config);
  return handleResponse(response);
};

/**
 * API request for FormData (file uploads)
 */
const apiRequestFormData = async (endpoint, formData, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config = {
    method: 'POST',
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...options.headers,
    },
    body: formData,
  };

  // Don't set Content-Type for FormData - browser will set it with boundary
  delete config.headers['Content-Type'];

  const response = await fetch(url, config);
  return handleResponse(response);
};

export { 
  API_BASE_URL, 
  apiRequest, 
  apiRequestFormData, 
  getAuthToken, 
  getAuthHeaders 
};
