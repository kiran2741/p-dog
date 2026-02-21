/**
 * Services Index
 * Export all services from a single entry point
 */

export * from './api';
export { default as lessonService } from './lessonService';
export { default as studentService } from './studentService';
export { default as coachService } from './coachService';
export { default as aiService } from './aiService';

// Named exports for convenience
export { bookLesson, getUpcomingLessons, getLessonHistory, cancelLesson } from './lessonService';
export { submitAssessment, getCreditBalance, getStudentProfile, purchaseCredits } from './studentService';
export { getCoaches, getCoachProfile, getCoachAvailability, applyAsCoach } from './coachService';
export { processSpeech, assessWriting, chatWithAI } from './aiService';
