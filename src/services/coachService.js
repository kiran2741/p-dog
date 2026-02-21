/**
 * Coach Service
 * Handles all coach-related API calls
 */

import { apiRequest, apiRequestFormData } from './api';

/**
 * Get list of available coaches
 * @param {Object} filters - Filter options
 * @returns {Promise<Object>} - List of coaches
 */
export const getCoaches = async (filters = {}) => {
  const params = new URLSearchParams();
  
  if (filters.language) params.append('language', filters.language);
  if (filters.specialization) params.append('specialization', filters.specialization);
  if (filters.minPrice) params.append('minPrice', filters.minPrice);
  if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
  if (filters.availability) params.append('availability', filters.availability);
  if (filters.page) params.append('page', filters.page);
  if (filters.limit) params.append('limit', filters.limit);
  
  const queryString = params.toString();
  const url = `/coaches${queryString ? `?${queryString}` : ''}`;
  
  const response = await apiRequest(url);
  return response;
};

/**
 * Get coach profile
 * @param {string} coachId - Coach ID
 * @returns {Promise<Object>} - Coach profile data
 */
export const getCoachProfile = async (coachId) => {
  const response = await apiRequest(`/coaches/${coachId}`);
  return response;
};

/**
 * Get coach availability
 * @param {string} coachId - Coach ID
 * @param {string} date - Date to check (ISO string)
 * @returns {Promise<Object>} - Available time slots
 */
export const getCoachAvailability = async (coachId, date) => {
  const response = await apiRequest(`/coaches/${coachId}/availability?date=${date}`);
  return response;
};

/**
 * Apply to become a coach
 * @param {Object} applicationData - Coach application data
 * @returns {Promise<Object>} - Application confirmation
 */
export const applyAsCoach = async (applicationData) => {
  const response = await apiRequest('/coach/apply', {
    method: 'POST',
    body: JSON.stringify(applicationData),
  });
  return response;
};

/**
 * Upload coach documents
 * @param {string} coachId - Coach ID
 * @param {FileList|File[]} files - Documents to upload
 * @returns {Promise<Object>} - Upload confirmation
 */
export const uploadDocuments = async (coachId, files) => {
  const formData = new FormData();
  formData.append('coachId', coachId);
  
  for (let i = 0; i < files.length; i++) {
    formData.append('documents', files[i]);
  }
  
  const response = await apiRequestFormData('/coach/upload-docs', formData);
  return response;
};

/**
 * Process coach deposit
 * @param {Object} depositData - Deposit information
 * @returns {Promise<Object>} - Deposit confirmation
 */
export const processDeposit = async (depositData) => {
  const response = await apiRequest('/coach/deposit', {
    method: 'POST',
    body: JSON.stringify(depositData),
  });
  return response;
};

/**
 * Get coach application status
 * @param {string} coachId - Coach ID
 * @returns {Promise<Object>} - Application status
 */
export const getApplicationStatus = async (coachId) => {
  const response = await apiRequest(`/coach/status/${coachId}`);
  return response;
};

/**
 * Update onboarding step
 * @param {string} coachId - Coach ID
 * @param {number} step - Current step number
 * @param {Object} stepData - Data for the step
 * @returns {Promise<Object>} - Update confirmation
 */
export const updateOnboardingStep = async (coachId, step, stepData) => {
  const response = await apiRequest('/coach/onboarding-step', {
    method: 'PUT',
    body: JSON.stringify({ coachId, step, stepData }),
  });
  return response;
};

/**
 * Get coach dashboard data
 * @param {string} coachId - Coach ID
 * @returns {Promise<Object>} - Dashboard data
 */
export const getCoachDashboard = async (coachId) => {
  const response = await apiRequest(`/coach/${coachId}/dashboard`);
  return response;
};

/**
 * Update coach availability
 * @param {string} coachId - Coach ID
 * @param {Array} availability - Availability schedule
 * @returns {Promise<Object>} - Update confirmation
 */
export const updateAvailability = async (coachId, availability) => {
  const response = await apiRequest(`/coach/${coachId}/availability`, {
    method: 'PUT',
    body: JSON.stringify({ availability }),
  });
  return response;
};

export default {
  getCoaches,
  getCoachProfile,
  getCoachAvailability,
  applyAsCoach,
  uploadDocuments,
  processDeposit,
  getApplicationStatus,
  updateOnboardingStep,
  getCoachDashboard,
  updateAvailability,
};
