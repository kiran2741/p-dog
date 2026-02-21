import express from 'express';
import {
  verifyCoach,
  getPendingCoaches,
  getCoachDetails,
  scheduleInterview,
  getAdminStats
} from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// All admin routes require authentication and admin role
// For development, we'll make them accessible without auth
// In production, uncomment: router.use(protect, authorize('admin'));

// Coach verification routes
router.put('/coach-verify/:id', verifyCoach);
router.get('/coaches/pending', getPendingCoaches);
router.get('/coach/:id', getCoachDetails);
router.post('/coach/:id/schedule-interview', scheduleInterview);

// Dashboard stats
router.get('/stats', getAdminStats);

export default router;
