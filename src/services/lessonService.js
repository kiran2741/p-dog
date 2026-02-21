/**
 * Lesson Service
 * Handles all lesson-related API calls
 */

import { apiRequest } from './api';

/**
 * Book a new lesson
 * @param {Object} bookingData - The booking details
 * @param {string} bookingData.coachId - ID of the coach
 * @param {string} bookingData.studentId - ID of the student
 * @param {string} bookingData.startTime - ISO string of lesson start time
 * @param {number} bookingData.duration - Duration in minutes (default: 60)
 * @param {string} bookingData.language - Language for the lesson
 * @param {string} bookingData.lessonType - Type of lesson (Conversation, Grammar, etc.)
 * @param {string} bookingData.notes - Optional notes
 * @returns {Promise<Object>} - Booking confirmation with lesson details
 */
export const bookLesson = async (bookingData) => {
  const response = await apiRequest('/lessons/book', {
    method: 'POST',
    body: JSON.stringify(bookingData),
  });
  return response;
};

/**
 * Get upcoming lessons for the current user
 * @param {string} userId - User ID
 * @param {string} role - User role ('student' or 'coach')
 * @returns {Promise<Object>} - List of upcoming lessons
 */
export const getUpcomingLessons = async (userId, role = 'student') => {
  const response = await apiRequest(`/lessons/upcoming?userId=${userId}&role=${role}`);
  return response;
};

/**
 * Get lesson history
 * @param {string} userId - User ID
 * @param {string} role - User role
 * @param {Object} options - Pagination options
 * @returns {Promise<Object>} - List of past lessons
 */
export const getLessonHistory = async (userId, role = 'student', options = {}) => {
  const { page = 1, limit = 20, status } = options;
  let url = `/lessons/history?userId=${userId}&role=${role}&page=${page}&limit=${limit}`;
  if (status) url += `&status=${status}`;
  
  const response = await apiRequest(url);
  return response;
};

/**
 * Cancel a lesson
 * @param {string} lessonId - ID of the lesson to cancel
 * @param {string} userId - ID of the user cancelling
 * @param {string} reason - Reason for cancellation
 * @returns {Promise<Object>} - Cancellation confirmation
 */
export const cancelLesson = async (lessonId, userId, reason) => {
  const response = await apiRequest(`/lessons/${lessonId}/cancel`, {
    method: 'PUT',
    body: JSON.stringify({ userId, reason }),
  });
  return response;
};

/**
 * Complete a lesson (coach only)
 * @param {string} lessonId - ID of the lesson
 * @param {string} coachNotes - Notes from the coach
 * @returns {Promise<Object>} - Completion confirmation
 */
export const completeLesson = async (lessonId, coachNotes) => {
  const response = await apiRequest(`/lessons/${lessonId}/complete`, {
    method: 'PUT',
    body: JSON.stringify({ coachNotes }),
  });
  return response;
};

export default {
  bookLesson,
  getUpcomingLessons,
  getLessonHistory,
  cancelLesson,
  completeLesson,
};
