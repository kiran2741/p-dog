/**
 * AI Service
 * Handles all AI-related API calls
 */

import { apiRequest, apiRequestFormData } from './api';

/**
 * Process speech and get AI response
 * @param {Blob|File} audioFile - Audio recording
 * @param {Object} options - Additional options
 * @returns {Promise<Object>} - Transcription and AI response
 */
export const processSpeech = async (audioFile, options = {}) => {
  const formData = new FormData();
  formData.append('audio', audioFile);
  
  if (options.language) formData.append('language', options.language);
  if (options.context) formData.append('context', options.context);
  if (options.userId) formData.append('userId', options.userId);
  
  const response = await apiRequestFormData('/ai/speak', formData);
  return response;
};

/**
 * Assess writing submission
 * @param {Object} writingData - Writing to assess
 * @param {string} writingData.text - The text to assess
 * @param {string} writingData.language - Language of the text
 * @param {string} writingData.assessmentType - Type of assessment
 * @returns {Promise<Object>} - Assessment results with scores and corrections
 */
export const assessWriting = async (writingData) => {
  const response = await apiRequest('/ai/assess-writing', {
    method: 'POST',
    body: JSON.stringify(writingData),
  });
  return response;
};

/**
 * Upload handbook/PDF for AI context
 * @param {File} pdfFile - PDF file to upload
 * @param {Object} metadata - File metadata
 * @returns {Promise<Object>} - Upload and parsing confirmation
 */
export const uploadHandbook = async (pdfFile, metadata = {}) => {
  const formData = new FormData();
  formData.append('document', pdfFile);
  
  if (metadata.title) formData.append('title', metadata.title);
  if (metadata.description) formData.append('description', metadata.description);
  if (metadata.category) formData.append('category', metadata.category);
  if (metadata.userId) formData.append('userId', metadata.userId);
  
  const response = await apiRequestFormData('/ai/handbook', formData);
  return response;
};

/**
 * Chat with AI assistant
 * @param {Object} chatData - Chat message data
 * @param {string} chatData.message - User message
 * @param {string} chatData.conversationId - Conversation ID (optional)
 * @param {string} chatData.context - Context for the chat
 * @returns {Promise<Object>} - AI response
 */
export const chatWithAI = async (chatData) => {
  const response = await apiRequest('/ai/chat', {
    method: 'POST',
    body: JSON.stringify(chatData),
  });
  return response;
};

/**
 * Get audio response file URL
 * @param {string} audioId - Audio response ID
 * @returns {Promise<Object>} - Audio file details
 */
export const getAudioResponse = async (audioId) => {
  const response = await apiRequest(`/ai/audio/${audioId}`);
  return response;
};

export default {
  processSpeech,
  assessWriting,
  uploadHandbook,
  chatWithAI,
  getAudioResponse,
};
