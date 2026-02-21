import express from 'express';
import {
  applyAsCoach,
  uploadDocuments,
  processDeposit,
  getApplicationStatus,
  updateOnboardingStep
} from '../controllers/coachController.js';
import { uploadDocuments as multerUpload, handleUploadError } from '../middleware/upload.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.post('/apply', applyAsCoach);

// Webhook route (uses secret verification instead of JWT)
router.post('/deposit', processDeposit);

// Protected routes (require authentication)
router.get('/status/:id', getApplicationStatus);

router.post(
  '/upload-docs',
  multerUpload.array('documents', 5),
  handleUploadError,
  uploadDocuments
);

router.put('/onboarding-step', updateOnboardingStep);

export default router;
