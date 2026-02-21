import express from 'express';
import {
  bookLesson,
  getUpcomingLessons,
  cancelLesson,
  completeLesson,
  getLessonHistory
} from '../controllers/lessonController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Book a new lesson (transaction-safe)
router.post('/book', bookLesson);

// Get upcoming lessons for a user
router.get('/upcoming', getUpcomingLessons);

// Get lesson history
router.get('/history', getLessonHistory);

// Cancel a lesson
router.put('/:id/cancel', cancelLesson);

// Complete a lesson (coach only)
router.put('/:id/complete', completeLesson);

export default router;
