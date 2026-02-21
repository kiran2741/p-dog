/**
 * Student Service
 * Handles all student-related API calls
 */

import { apiRequest } from './api';

/**
 * Get student profile
 * @param {string} studentId - Student ID
 * @returns {Promise<Object>} - Student profile data
 */
export const getStudentProfile = async (studentId) => {
  const response = await apiRequest(`/users/${studentId}`);
  return response;
};

/**
 * Get student credit balance
 * @param {string} studentId - Student ID
 * @returns {Promise<Object>} - Credit balance data
 */
export const getCreditBalance = async (studentId) => {
  const response = await apiRequest(`/users/${studentId}/credits`);
  return response;
};

/**
 * Submit language assessment
 * @param {Object} assessmentData - Assessment submission data
 * @param {string} assessmentData.studentId - Student ID
 * @param {string} assessmentData.language - Language being assessed
 * @param {number} assessmentData.score - Overall score (0-100)
 * @param {Object} assessmentData.breakdown - Score breakdown by category
 * @param {number} assessmentData.totalTimeSpent - Time spent in seconds
 * @param {number} assessmentData.questionsAttempted - Number of questions attempted
 * @param {number} assessmentData.totalQuestions - Total questions in assessment
 * @param {Object} assessmentData.answers - User's answers
 * @returns {Promise<Object>} - Assessment result with recommended level
 */
export const submitAssessment = async (assessmentData) => {
  const response = await apiRequest('/student/assessment', {
    method: 'POST',
    body: JSON.stringify(assessmentData),
  });
  return response;
};

/**
 * Get assessment history for a student
 * @param {string} studentId - Student ID
 * @param {Object} options - Query options
 * @returns {Promise<Object>} - List of past assessments
 */
export const getAssessmentHistory = async (studentId, options = {}) => {
  const { language, limit = 10 } = options;
  let url = `/student/${studentId}/assessments?limit=${limit}`;
  if (language) url += `&language=${language}`;
  
  const response = await apiRequest(url);
  return response;
};

/**
 * Get latest assessment result
 * @param {string} studentId - Student ID
 * @param {string} language - Language (optional)
 * @returns {Promise<Object>} - Latest assessment result
 */
export const getLatestAssessment = async (studentId, language) => {
  let url = `/student/${studentId}/assessment/latest`;
  if (language) url += `?language=${language}`;
  
  const response = await apiRequest(url);
  return response;
};

/**
 * Get student dashboard data
 * @param {string} studentId - Student ID
 * @returns {Promise<Object>} - Dashboard data including credits, lessons, progress
 */
export const getDashboardData = async (studentId) => {
  const response = await apiRequest(`/student/${studentId}/dashboard`);
  return response;
};

/**
 * Purchase credits
 * @param {Object} purchaseData - Purchase details
 * @param {string} purchaseData.studentId - Student ID
 * @param {number} purchaseData.amount - Amount in dollars
 * @param {number} purchaseData.credits - Number of credits to purchase
 * @param {string} purchaseData.paymentMethod - Payment method
 * @returns {Promise<Object>} - Purchase confirmation
 */
export const purchaseCredits = async (purchaseData) => {
  const response = await apiRequest('/student/credits/purchase', {
    method: 'POST',
    body: JSON.stringify(purchaseData),
  });
  return response;
};

/**
 * Get transaction history
 * @param {string} studentId - Student ID
 * @param {Object} options - Query options
 * @returns {Promise<Object>} - List of transactions
 */
export const getTransactionHistory = async (studentId, options = {}) => {
  const { page = 1, limit = 20, type } = options;
  let url = `/student/${studentId}/transactions?page=${page}&limit=${limit}`;
  if (type) url += `&type=${type}`;
  
  const response = await apiRequest(url);
  return response;
};

/**
 * Update student profile
 * @param {string} studentId - Student ID
 * @param {Object} profileData - Profile data to update
 * @returns {Promise<Object>} - Updated profile
 */
export const updateProfile = async (studentId, profileData) => {
  const response = await apiRequest(`/users/${studentId}`, {
    method: 'PUT',
    body: JSON.stringify(profileData),
  });
  return response;
};

export default {
  getStudentProfile,
  getCreditBalance,
  submitAssessment,
  getAssessmentHistory,
  getLatestAssessment,
  getDashboardData,
  purchaseCredits,
  getTransactionHistory,
  updateProfile,
};
