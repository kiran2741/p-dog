import mongoose from 'mongoose';
import { Student, Coach } from '../models/index.js';
import Lesson from '../models/Lesson.js';
import Transaction from '../models/Transaction.js';

// Check if running in development mode without replica set
const USE_TRANSACTIONS = process.env.USE_TRANSACTIONS === 'true';

/**
 * @desc    Book a lesson with a coach (transaction-safe or simple mode)
 * @route   POST /api/lessons/book
 * @access  Private (Student)
 */
export const bookLesson = async (req, res) => {
  // Use simple mode for development (no replica set)
  if (!USE_TRANSACTIONS) {
    return bookLessonSimple(req, res);
  }
  
  // Start a MongoDB session for transaction
  const session = await mongoose.startSession();
  
  try {
    const {
      coachId,
      studentId,
      startTime,
      duration = 60, // Default 60 minutes
      language,
      lessonType = 'General',
      notes
    } = req.body;

    // Use authenticated user's ID if available
    const actualStudentId = req.user?.id || studentId;

    if (!actualStudentId || !coachId || !startTime) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: studentId, coachId, and startTime are required'
      });
    }

    // Start transaction
    session.startTransaction();

    // ============================================
    // STEP 1: Fetch and validate student
    // ============================================
    const student = await Student.findById(actualStudentId).session(session);
    
    if (!student) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // ============================================
    // STEP 2: Fetch and validate coach
    // ============================================
    const coach = await Coach.findById(coachId).session(session);
    
    if (!coach) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: 'Coach not found'
      });
    }

    if (!coach.isVerified || coach.applicationStatus !== 'Approved') {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Coach is not available for booking'
      });
    }

    // ============================================
    // STEP 3: Calculate credits required
    // ============================================
    const creditsRequired = Math.ceil((duration / 60) * coach.hourlyRate);
    
    // ============================================
    // STEP 4: Check if student has enough credits
    // ============================================
    if (student.credits < creditsRequired) {
      await session.abortTransaction();
      return res.status(402).json({
        success: false,
        message: 'Insufficient credits',
        error: 'INSUFFICIENT_FUNDS',
        data: {
          currentCredits: student.credits,
          creditsRequired: creditsRequired,
          shortfall: creditsRequired - student.credits
        }
      });
    }

    // ============================================
    // STEP 5: Check coach availability
    // ============================================
    const lessonStartTime = new Date(startTime);
    const lessonEndTime = new Date(lessonStartTime.getTime() + duration * 60000);

    // Check for overlapping lessons
    const conflictingLesson = await Lesson.findOne({
      coachId: coachId,
      status: { $in: ['Booked', 'InProgress'] },
      $or: [
        {
          // New lesson starts during an existing lesson
          startTime: { $lte: lessonStartTime },
          endTime: { $gt: lessonStartTime }
        },
        {
          // New lesson ends during an existing lesson
          startTime: { $lt: lessonEndTime },
          endTime: { $gte: lessonEndTime }
        },
        {
          // New lesson completely contains an existing lesson
          startTime: { $gte: lessonStartTime },
          endTime: { $lte: lessonEndTime }
        }
      ]
    }).session(session);

    if (conflictingLesson) {
      await session.abortTransaction();
      return res.status(409).json({
        success: false,
        message: 'Coach is not available at the requested time',
        error: 'TIME_SLOT_UNAVAILABLE',
        data: {
          requestedTime: lessonStartTime,
          conflictWith: {
            start: conflictingLesson.startTime,
            end: conflictingLesson.endTime
          }
        }
      });
    }

    // Optional: Check against coach's availability schedule
    const dayOfWeek = lessonStartTime.getDay();
    const timeString = lessonStartTime.toTimeString().slice(0, 5); // "HH:MM"
    
    if (coach.availability && coach.availability.length > 0) {
      const daySchedule = coach.availability.find(a => a.dayOfWeek === dayOfWeek);
      
      if (!daySchedule || !daySchedule.slots || daySchedule.slots.length === 0) {
        await session.abortTransaction();
        return res.status(409).json({
          success: false,
          message: 'Coach does not work on this day',
          error: 'DAY_UNAVAILABLE'
        });
      }

      const availableSlot = daySchedule.slots.find(slot => 
        slot.startTime <= timeString && 
        slot.endTime >= lessonEndTime.toTimeString().slice(0, 5) &&
        !slot.isBooked
      );

      if (!availableSlot) {
        await session.abortTransaction();
        return res.status(409).json({
          success: false,
          message: 'Coach is not available during this time slot',
          error: 'SLOT_UNAVAILABLE'
        });
      }
    }

    // ============================================
    // STEP 6: ATOMIC OPERATION - All or nothing
    // ============================================

    // 6a. Deduct credits from student
    const studentBalanceBefore = student.credits;
    student.credits -= creditsRequired;
    await student.save({ session });

    // 6b. Add pending earnings to coach
    const coachEarnings = creditsRequired * 0.8; // Coach gets 80% of credits
    const coachEarningsBefore = coach.totalEarnings || 0;
    
    // Initialize pendingEarnings if not exists
    if (typeof coach.pendingEarnings !== 'number') {
      coach.pendingEarnings = 0;
    }
    coach.pendingEarnings += coachEarnings;
    await coach.save({ session });

    // 6c. Create the lesson record
    const lesson = new Lesson({
      coachId: coachId,
      studentId: actualStudentId,
      startTime: lessonStartTime,
      endTime: lessonEndTime,
      duration: duration,
      status: 'Booked',
      language: language || 'English',
      lessonType: lessonType,
      creditsCharged: creditsRequired,
      notes: {
        studentNotes: notes || ''
      },
      meetingLink: generateMeetingLink() // Generate a meeting link
    });

    await lesson.save({ session });

    // 6d. Create transaction records
    // Student deduction transaction
    const studentTransaction = new Transaction({
      userId: actualStudentId,
      amount: creditsRequired,
      credits: creditsRequired,
      type: 'LessonDeduction',
      status: 'Completed',
      description: `Lesson booking with ${coach.name}`,
      lessonId: lesson._id,
      balanceBefore: studentBalanceBefore,
      balanceAfter: student.credits,
      paymentDetails: {
        provider: 'System'
      }
    });

    await studentTransaction.save({ session });

    // Coach pending earnings transaction
    const coachTransaction = new Transaction({
      userId: coachId,
      amount: coachEarnings,
      credits: coachEarnings,
      type: 'CoachPayout',
      status: 'Pending', // Will be completed after lesson
      description: `Lesson with ${student.name} (pending)`,
      lessonId: lesson._id,
      balanceBefore: coachEarningsBefore,
      balanceAfter: coach.pendingEarnings,
      paymentDetails: {
        provider: 'System'
      },
      metadata: {
        isPending: true,
        completionDate: lessonEndTime
      }
    });

    await coachTransaction.save({ session });

    // ============================================
    // STEP 7: Commit the transaction
    // ============================================
    await session.commitTransaction();

    // Return success response
    res.status(201).json({
      success: true,
      message: 'Lesson booked successfully',
      data: {
        lesson: {
          id: lesson._id,
          coachId: lesson.coachId,
          studentId: lesson.studentId,
          startTime: lesson.startTime,
          endTime: lesson.endTime,
          duration: lesson.duration,
          status: lesson.status,
          language: lesson.language,
          lessonType: lesson.lessonType,
          creditsCharged: lesson.creditsCharged,
          meetingLink: lesson.meetingLink
        },
        billing: {
          creditsDeducted: creditsRequired,
          remainingCredits: student.credits,
          coachEarnings: coachEarnings
        },
        transactions: {
          studentTransactionId: studentTransaction._id,
          coachTransactionId: coachTransaction._id
        }
      }
    });

  } catch (error) {
    // Abort transaction on any error
    await session.abortTransaction();
    
    console.error('Lesson booking error:', error);
    
    res.status(500).json({
      success: false,
      message: 'Failed to book lesson',
      error: error.message
    });
  } finally {
    // End the session
    session.endSession();
  }
};

/**
 * @desc    Book a lesson - Simple mode (no transactions, for development)
 * @route   POST /api/lessons/book
 * @access  Private (Student)
 */
const bookLessonSimple = async (req, res) => {
  try {
    const {
      coachId,
      studentId,
      startTime,
      scheduledDate,
      duration = 60,
      durationMinutes,
      language,
      lessonType = 'General',
      notes
    } = req.body;

    // Support both duration formats
    const actualDuration = durationMinutes || duration;
    
    // Use authenticated user's ID if available
    const actualStudentId = req.user?.id || studentId;

    // Create meeting link
    const meetingLink = `https://pedagogies.app/meet/${Date.now().toString(36)}`;
    
    // Parse start time
    let lessonStartTime;
    if (scheduledDate && startTime) {
      lessonStartTime = new Date(`${scheduledDate}T${startTime}`);
    } else if (startTime) {
      lessonStartTime = new Date(startTime);
    } else {
      return res.status(400).json({
        success: false,
        message: 'Start time is required'
      });
    }
    
    const lessonEndTime = new Date(lessonStartTime.getTime() + actualDuration * 60000);

    // For demo mode - create lesson without full validation
    const creditsRequired = Math.ceil((actualDuration / 60) * 30); // Default 30 credits/hour
    
    // Try to get student for credits, but allow demo mode
    let currentCredits = 150; // Default demo credits
    let student = null;
    
    if (actualStudentId && mongoose.Types.ObjectId.isValid(actualStudentId)) {
      student = await Student.findById(actualStudentId);
      if (student) {
        currentCredits = student.credits || 0;
        
        // Check credits
        if (currentCredits < creditsRequired) {
          return res.status(402).json({
            success: false,
            message: 'Insufficient credits',
            error: 'INSUFFICIENT_FUNDS',
            data: {
              currentCredits: currentCredits,
              creditsRequired: creditsRequired,
              shortfall: creditsRequired - currentCredits
            }
          });
        }
        
        // Deduct credits
        student.credits -= creditsRequired;
        await student.save();
        currentCredits = student.credits;
      }
    }

    // Create the lesson
    const lesson = new Lesson({
      coachId: coachId,
      studentId: actualStudentId || new mongoose.Types.ObjectId(),
      startTime: lessonStartTime,
      endTime: lessonEndTime,
      duration: actualDuration,
      status: 'Booked',
      language: language || 'English',
      lessonType: lessonType,
      creditsCharged: creditsRequired,
      notes: {
        studentNotes: notes || ''
      },
      meetingLink: meetingLink
    });

    await lesson.save();

    // Return success response
    res.status(201).json({
      success: true,
      message: 'Lesson booked successfully',
      data: {
        lesson: {
          id: lesson._id,
          coachId: lesson.coachId,
          studentId: lesson.studentId,
          startTime: lesson.startTime,
          endTime: lesson.endTime,
          duration: lesson.duration,
          status: lesson.status,
          language: lesson.language,
          lessonType: lesson.lessonType,
          creditsCharged: lesson.creditsCharged,
          meetingLink: lesson.meetingLink
        },
        billing: {
          creditsDeducted: creditsRequired,
          remainingCredits: currentCredits,
          coachEarnings: creditsRequired * 0.8
        }
      }
    });

  } catch (error) {
    console.error('Lesson booking error (simple):', error);
    
    res.status(500).json({
      success: false,
      message: 'Failed to book lesson',
      error: error.message
    });
  }
};

/**
 * @desc    Get upcoming lessons for a user
 * @route   GET /api/lessons/upcoming
 * @access  Private
 */
export const getUpcomingLessons = async (req, res) => {
  try {
    const userId = req.user?.id || req.query.userId;
    const role = req.user?.role || req.query.role;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    const query = role === 'coach' 
      ? { coachId: userId }
      : { studentId: userId };

    const lessons = await Lesson.find({
      ...query,
      status: { $in: ['Booked', 'InProgress'] },
      startTime: { $gte: new Date() }
    })
    .sort({ startTime: 1 })
    .populate('coachId', 'name email avatar hourlyRate')
    .populate('studentId', 'name email avatar')
    .limit(10);

    res.status(200).json({
      success: true,
      count: lessons.length,
      data: lessons
    });
  } catch (error) {
    console.error('Get upcoming lessons error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get upcoming lessons',
      error: error.message
    });
  }
};

/**
 * @desc    Cancel a lesson
 * @route   PUT /api/lessons/:id/cancel
 * @access  Private
 */
export const cancelLesson = async (req, res) => {
  const session = await mongoose.startSession();
  
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const userId = req.user?.id || req.body.userId;

    session.startTransaction();

    const lesson = await Lesson.findById(id).session(session);
    
    if (!lesson) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: 'Lesson not found'
      });
    }

    if (lesson.status !== 'Booked') {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Only booked lessons can be cancelled'
      });
    }

    // Check cancellation policy (e.g., 24 hours before)
    const hoursUntilLesson = (lesson.startTime - new Date()) / (1000 * 60 * 60);
    const fullRefund = hoursUntilLesson >= 24;
    const refundAmount = fullRefund ? lesson.creditsCharged : Math.floor(lesson.creditsCharged * 0.5);

    // Refund student
    const student = await Student.findById(lesson.studentId).session(session);
    if (student) {
      student.credits += refundAmount;
      await student.save({ session });
    }

    // Remove pending earnings from coach
    const coach = await Coach.findById(lesson.coachId).session(session);
    if (coach && coach.pendingEarnings) {
      const coachRefund = refundAmount * 0.8;
      coach.pendingEarnings = Math.max(0, coach.pendingEarnings - coachRefund);
      await coach.save({ session });
    }

    // Update lesson status
    lesson.status = 'Cancelled';
    lesson.cancellation = {
      cancelledBy: userId,
      reason: reason || 'No reason provided',
      cancelledAt: new Date(),
      refunded: true,
      refundAmount: refundAmount
    };
    await lesson.save({ session });

    // Create refund transaction
    if (student) {
      const refundTransaction = new Transaction({
        userId: lesson.studentId,
        amount: refundAmount,
        credits: refundAmount,
        type: 'Refund',
        status: 'Completed',
        description: `Lesson cancellation refund${!fullRefund ? ' (50% - late cancellation)' : ''}`,
        lessonId: lesson._id,
        balanceBefore: student.credits - refundAmount,
        balanceAfter: student.credits
      });
      await refundTransaction.save({ session });
    }

    await session.commitTransaction();

    res.status(200).json({
      success: true,
      message: 'Lesson cancelled successfully',
      data: {
        lessonId: lesson._id,
        refundAmount: refundAmount,
        fullRefund: fullRefund,
        newBalance: student?.credits
      }
    });

  } catch (error) {
    await session.abortTransaction();
    console.error('Cancel lesson error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel lesson',
      error: error.message
    });
  } finally {
    session.endSession();
  }
};

/**
 * @desc    Complete a lesson
 * @route   PUT /api/lessons/:id/complete
 * @access  Private (Coach)
 */
export const completeLesson = async (req, res) => {
  const session = await mongoose.startSession();
  
  try {
    const { id } = req.params;
    const { coachNotes } = req.body;

    session.startTransaction();

    const lesson = await Lesson.findById(id).session(session);
    
    if (!lesson) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: 'Lesson not found'
      });
    }

    if (lesson.status !== 'Booked' && lesson.status !== 'InProgress') {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Lesson cannot be completed'
      });
    }

    // Update lesson
    lesson.status = 'Completed';
    if (coachNotes) {
      lesson.notes = lesson.notes || {};
      lesson.notes.coachNotes = coachNotes;
    }
    await lesson.save({ session });

    // Move pending earnings to confirmed
    const coach = await Coach.findById(lesson.coachId).session(session);
    if (coach) {
      const coachEarnings = lesson.creditsCharged * 0.8;
      coach.pendingEarnings = Math.max(0, (coach.pendingEarnings || 0) - coachEarnings);
      coach.totalEarnings = (coach.totalEarnings || 0) + coachEarnings;
      coach.totalSessionsCompleted = (coach.totalSessionsCompleted || 0) + 1;
      await coach.save({ session });

      // Update coach transaction to completed
      await Transaction.findOneAndUpdate(
        { lessonId: lesson._id, userId: coach._id, type: 'CoachPayout' },
        { status: 'Completed', 'metadata.isPending': false },
        { session }
      );
    }

    // Update student stats
    const student = await Student.findById(lesson.studentId).session(session);
    if (student) {
      student.completedLessons = (student.completedLessons || 0) + 1;
      student.totalLearningHours = (student.totalLearningHours || 0) + (lesson.duration / 60);
      await student.save({ session });
    }

    await session.commitTransaction();

    res.status(200).json({
      success: true,
      message: 'Lesson completed successfully',
      data: {
        lessonId: lesson._id,
        status: lesson.status,
        coachEarnings: lesson.creditsCharged * 0.8
      }
    });

  } catch (error) {
    await session.abortTransaction();
    console.error('Complete lesson error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to complete lesson',
      error: error.message
    });
  } finally {
    session.endSession();
  }
};

/**
 * @desc    Get lesson history
 * @route   GET /api/lessons/history
 * @access  Private
 */
export const getLessonHistory = async (req, res) => {
  try {
    const userId = req.user?.id || req.query.userId;
    const role = req.user?.role || req.query.role;
    const { page = 1, limit = 20, status } = req.query;

    const query = role === 'coach'
      ? { coachId: userId }
      : { studentId: userId };

    if (status) {
      query.status = status;
    }

    const lessons = await Lesson.find(query)
      .sort({ startTime: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('coachId', 'name email avatar')
      .populate('studentId', 'name email avatar');

    const total = await Lesson.countDocuments(query);

    res.status(200).json({
      success: true,
      data: lessons,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get lesson history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get lesson history',
      error: error.message
    });
  }
};

// Helper function to generate meeting link
function generateMeetingLink() {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let meetingId = '';
  for (let i = 0; i < 10; i++) {
    meetingId += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `https://meet.linguallearn.com/${meetingId}`;
}
