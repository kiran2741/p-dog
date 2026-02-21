/**
 * Student Context
 * Manages student state including credits, lessons, and assessments
 */

import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { bookLesson, getUpcomingLessons, cancelLesson } from '../services/lessonService';
import { submitAssessment, getCreditBalance } from '../services/studentService';

const StudentContext = createContext(null);

export const useStudent = () => {
  const context = useContext(StudentContext);
  if (!context) {
    throw new Error('useStudent must be used within a StudentProvider');
  }
  return context;
};

export const StudentProvider = ({ children }) => {
  // State
  const [credits, setCredits] = useState(150); // Default mock value
  const [upcomingLessons, setUpcomingLessons] = useState([]);
  const [assessmentResult, setAssessmentResult] = useState(null);
  const [loading, setLoading] = useState({
    credits: false,
    booking: false,
    lessons: false,
    assessment: false,
  });
  const [error, setError] = useState(null);

  // Get student ID from auth context or localStorage
  const getStudentId = () => {
    // In production, get from AuthContext
    return localStorage.getItem('userId') || 'mock-student-id';
  };

  /**
   * Fetch credit balance from API
   */
  const fetchCredits = useCallback(async () => {
    setLoading(prev => ({ ...prev, credits: true }));
    setError(null);
    
    try {
      const studentId = getStudentId();
      const response = await getCreditBalance(studentId);
      
      if (response.success) {
        setCredits(response.data.credits);
      }
    } catch (err) {
      console.error('Failed to fetch credits:', err);
      // Keep using mock data on error
      setError(err.message);
    } finally {
      setLoading(prev => ({ ...prev, credits: false }));
    }
  }, []);

  /**
   * Fetch upcoming lessons from API
   */
  const fetchUpcomingLessons = useCallback(async () => {
    setLoading(prev => ({ ...prev, lessons: true }));
    setError(null);
    
    try {
      const studentId = getStudentId();
      const response = await getUpcomingLessons(studentId, 'student');
      
      if (response.success) {
        setUpcomingLessons(response.data);
      }
    } catch (err) {
      console.error('Failed to fetch lessons:', err);
      setError(err.message);
    } finally {
      setLoading(prev => ({ ...prev, lessons: false }));
    }
  }, []);

  /**
   * Book a new lesson
   * @param {Object} bookingData - Booking details
   * @returns {Promise<Object>} - Booking result
   */
  const handleBookLesson = useCallback(async (bookingData) => {
    setLoading(prev => ({ ...prev, booking: true }));
    setError(null);
    
    try {
      const studentId = getStudentId();
      
      const response = await bookLesson({
        ...bookingData,
        studentId,
      });
      
      if (response.success) {
        // Update credits from response
        if (response.data.billing?.remainingCredits !== undefined) {
          setCredits(response.data.billing.remainingCredits);
        }
        
        // Refresh upcoming lessons
        await fetchUpcomingLessons();
        
        return { success: true, data: response.data };
      }
      
      return { success: false, message: response.message };
    } catch (err) {
      console.error('Booking failed:', err);
      
      // Handle specific error codes
      if (err.status === 402) {
        setError('Insufficient credits. Please purchase more credits.');
        return { 
          success: false, 
          message: 'Insufficient credits',
          insufficientFunds: true,
          data: err.data?.data 
        };
      }
      
      if (err.status === 409) {
        setError('This time slot is no longer available.');
        return { 
          success: false, 
          message: 'Time slot unavailable',
          slotUnavailable: true 
        };
      }
      
      setError(err.message);
      return { success: false, message: err.message };
    } finally {
      setLoading(prev => ({ ...prev, booking: false }));
    }
  }, [fetchUpcomingLessons]);

  /**
   * Cancel a lesson
   * @param {string} lessonId - Lesson ID to cancel
   * @param {string} reason - Cancellation reason
   * @returns {Promise<Object>} - Cancellation result
   */
  const handleCancelLesson = useCallback(async (lessonId, reason) => {
    setLoading(prev => ({ ...prev, booking: true }));
    setError(null);
    
    try {
      const studentId = getStudentId();
      const response = await cancelLesson(lessonId, studentId, reason);
      
      if (response.success) {
        // Update credits if refund was issued
        if (response.data.newBalance !== undefined) {
          setCredits(response.data.newBalance);
        }
        
        // Refresh upcoming lessons
        await fetchUpcomingLessons();
        
        return { success: true, data: response.data };
      }
      
      return { success: false, message: response.message };
    } catch (err) {
      console.error('Cancellation failed:', err);
      setError(err.message);
      return { success: false, message: err.message };
    } finally {
      setLoading(prev => ({ ...prev, booking: false }));
    }
  }, [fetchUpcomingLessons]);

  /**
   * Submit language assessment
   * @param {Object} assessmentData - Assessment submission data
   * @returns {Promise<Object>} - Assessment result
   */
  const handleSubmitAssessment = useCallback(async (assessmentData) => {
    setLoading(prev => ({ ...prev, assessment: true }));
    setError(null);
    
    try {
      const studentId = getStudentId();
      
      const response = await submitAssessment({
        ...assessmentData,
        studentId,
      });
      
      if (response.success) {
        setAssessmentResult(response.data);
        return { success: true, data: response.data };
      }
      
      return { success: false, message: response.message };
    } catch (err) {
      console.error('Assessment submission failed:', err);
      setError(err.message);
      return { success: false, message: err.message };
    } finally {
      setLoading(prev => ({ ...prev, assessment: false }));
    }
  }, []);

  /**
   * Manually update credits (for optimistic updates)
   */
  const updateCredits = useCallback((newCredits) => {
    setCredits(newCredits);
  }, []);

  /**
   * Deduct credits locally (for optimistic updates)
   */
  const deductCredits = useCallback((amount) => {
    setCredits(prev => Math.max(0, prev - amount));
  }, []);

  /**
   * Add credits locally (for refunds/purchases)
   */
  const addCredits = useCallback((amount) => {
    setCredits(prev => prev + amount);
  }, []);

  /**
   * Clear error state
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Initial data fetch
  useEffect(() => {
    // Optionally fetch initial data
    // fetchCredits();
    // fetchUpcomingLessons();
  }, []);

  const value = {
    // State
    credits,
    upcomingLessons,
    assessmentResult,
    loading,
    error,
    
    // Actions
    fetchCredits,
    fetchUpcomingLessons,
    handleBookLesson,
    handleCancelLesson,
    handleSubmitAssessment,
    updateCredits,
    deductCredits,
    addCredits,
    clearError,
  };

  return (
    <StudentContext.Provider value={value}>
      {children}
    </StudentContext.Provider>
  );
};

export default StudentContext;
