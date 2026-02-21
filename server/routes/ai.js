import express from 'express';
import {
  processSpeech,
  assessWriting,
  uploadHandbook as processHandbook,
  chatWithAI,
  getAudioResponse
} from '../controllers/aiController.js';
import { uploadAudio, uploadHandbook, handleAIUploadError } from '../middleware/aiUpload.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

/**
 * AI Service Routes
 * Mock implementations ready to be replaced with real AI integrations
 */

// Speech processing - accepts audio, returns transcription and AI response
router.post(
  '/speak',
  uploadAudio.single('audio'),
  handleAIUploadError,
  processSpeech
);

// Writing assessment - accepts text, returns scores and corrections
router.post('/assess-writing', assessWriting);

// Handbook upload - accepts PDF, parses and stores for context
router.post(
  '/handbook',
  uploadHandbook.single('document'),
  handleAIUploadError,
  processHandbook
);

// Chat with AI assistant
router.post('/chat', chatWithAI);

// Get audio response file
router.get('/audio/:id', getAudioResponse);

export default router;
