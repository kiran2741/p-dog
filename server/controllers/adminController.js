import { Coach, User, Student } from '../models/index.js';
import Transaction from '../models/Transaction.js';
import Lesson from '../models/Lesson.js';

/**
 * @desc    Verify coach (update background check or interview status)
 * @route   PUT /api/admin/coach-verify/:id
 * @access  Private (Admin)
 */
export const verifyCoach = async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      action, // 'background_check' | 'interview' | 'approve' | 'reject'
      passed,
      notes,
      interviewDate,
      interviewNotes
    } = req.body;

    const coach = await Coach.findById(id);
    if (!coach) {
      return res.status(404).json({
        success: false,
        message: 'Coach not found'
      });
    }

    const adminId = req.user?.id || req.body.adminId;
    const updateData = {};

    switch (action) {
      case 'background_check':
        updateData.backgroundCheckStatus = passed ? 'Passed' : 'Failed';
        updateData.backgroundCheckCompletedAt = new Date();
        updateData.backgroundCheckNotes = notes;
        
        if (passed) {
          // Move to Interview stage if background check passes
          updateData.applicationStatus = 'Interview';
        } else {
          updateData.applicationStatus = 'Rejected';
          updateData.rejectionReason = notes || 'Failed background check';
        }
        break;

      case 'interview':
        updateData.interviewStatus = passed ? 'Passed' : 'Failed';
        updateData.interviewCompletedAt = new Date();
        updateData.interviewNotes = interviewNotes || notes;
        updateData.interviewDate = interviewDate;
        
        if (passed) {
          // Move to BackgroundCheck stage after interview passes
          updateData.applicationStatus = 'BackgroundCheck';
        } else {
          updateData.applicationStatus = 'Rejected';
          updateData.rejectionReason = notes || 'Did not pass interview';
        }
        break;

      case 'approve':
        // Final approval - coach is fully verified
        if (!coach.depositPaid) {
          return res.status(400).json({
            success: false,
            message: 'Coach must pay deposit before final approval'
          });
        }
        
        updateData.applicationStatus = 'Approved';
        updateData.isVerified = true;
        updateData.isActive = true;
        updateData.approvedAt = new Date();
        updateData.approvedBy = adminId;
        updateData.onboardingStep = 5; // Final step
        break;

      case 'reject':
        updateData.applicationStatus = 'Rejected';
        updateData.isVerified = false;
        updateData.rejectionReason = notes || 'Application rejected by admin';
        updateData.rejectedAt = new Date();
        updateData.rejectedBy = adminId;
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid action. Use: background_check, interview, approve, or reject'
        });
    }

    // Apply updates
    Object.assign(coach, updateData);
    await coach.save();

    // Create audit log entry (optional)
    const auditEntry = {
      action,
      performedBy: adminId,
      performedAt: new Date(),
      previousStatus: coach.applicationStatus,
      newStatus: updateData.applicationStatus,
      notes
    };

    res.status(200).json({
      success: true,
      message: `Coach ${action.replace('_', ' ')} updated successfully`,
      data: {
        id: coach._id,
        name: coach.name,
        email: coach.email,
        applicationStatus: coach.applicationStatus,
        isVerified: coach.isVerified,
        backgroundCheckStatus: coach.backgroundCheckStatus,
        interviewStatus: coach.interviewStatus,
        depositPaid: coach.depositPaid,
        onboardingStep: coach.onboardingStep
      }
    });
  } catch (error) {
    console.error('Coach verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify coach',
      error: error.message
    });
  }
};

/**
 * @desc    Get all pending coach applications
 * @route   GET /api/admin/coaches/pending
 * @access  Private (Admin)
 */
export const getPendingCoaches = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    const query = { role: 'coach' };
    
    if (status) {
      query.applicationStatus = status;
    } else {
      // Get all non-approved coaches by default
      query.applicationStatus = { $in: ['Pending', 'Interview', 'BackgroundCheck'] };
    }

    const coaches = await Coach.find(query)
      .select('name email applicationStatus depositPaid onboardingStep createdAt languages yearsOfExperience')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Coach.countDocuments(query);

    res.status(200).json({
      success: true,
      data: coaches,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get pending coaches error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get pending coaches',
      error: error.message
    });
  }
};

/**
 * @desc    Get coach details for admin review
 * @route   GET /api/admin/coach/:id
 * @access  Private (Admin)
 */
export const getCoachDetails = async (req, res) => {
  try {
    const { id } = req.params;
    
    const coach = await Coach.findById(id).select('-passwordHash');

    if (!coach) {
      return res.status(404).json({
        success: false,
        message: 'Coach not found'
      });
    }

    res.status(200).json({
      success: true,
      data: coach
    });
  } catch (error) {
    console.error('Get coach details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get coach details',
      error: error.message
    });
  }
};

/**
 * @desc    Schedule interview for coach
 * @route   POST /api/admin/coach/:id/schedule-interview
 * @access  Private (Admin)
 */
export const scheduleInterview = async (req, res) => {
  try {
    const { id } = req.params;
    const { interviewDate, interviewTime, interviewType, interviewerName } = req.body;

    const coach = await Coach.findById(id);
    if (!coach) {
      return res.status(404).json({
        success: false,
        message: 'Coach not found'
      });
    }

    coach.interviewScheduled = {
      date: new Date(`${interviewDate}T${interviewTime}`),
      type: interviewType || 'video',
      interviewer: interviewerName,
      scheduledAt: new Date()
    };
    coach.applicationStatus = 'Interview';
    
    await coach.save();

    // In production, send email notification to coach
    // await sendInterviewScheduledEmail(coach.email, coach.interviewScheduled);

    res.status(200).json({
      success: true,
      message: 'Interview scheduled successfully',
      data: {
        coachId: coach._id,
        interviewScheduled: coach.interviewScheduled
      }
    });
  } catch (error) {
    console.error('Schedule interview error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to schedule interview',
      error: error.message
    });
  }
};

/**
 * @desc    Get dashboard stats for admin
 * @route   GET /api/admin/stats
 * @access  Private (Admin)
 */
export const getAdminStats = async (req, res) => {
  try {
    // Calculate date 30 days ago
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Parallel queries for efficiency
    const [
      // User counts
      totalUsers,
      activeStudents,
      activeCoaches,
      pendingCoaches,
      approvedCoaches,
      totalStudents,
      totalCoaches,
      
      // Revenue aggregation
      revenueData,
      
      // Lesson stats
      completedLessonsLast30Days,
      totalLessons,
      
      // Recent activity
      recentTransactions,
      upcomingLessons
    ] = await Promise.all([
      // User counts
      User.countDocuments(),
      Student.countDocuments({ isActive: true }),
      Coach.countDocuments({ isActive: true, applicationStatus: 'Approved' }),
      Coach.countDocuments({ applicationStatus: { $in: ['Pending', 'Interview', 'BackgroundCheck'] } }),
      Coach.countDocuments({ applicationStatus: 'Approved' }),
      Student.countDocuments(),
      Coach.countDocuments(),
      
      // Sum total revenue from Credit Purchases
      Transaction.aggregate([
        {
          $match: {
            type: 'CreditPurchase',
            status: 'Completed'
          }
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$amount' },
            totalTransactions: { $sum: 1 },
            totalCredits: { $sum: '$credits' }
          }
        }
      ]),
      
      // Count completed lessons in last 30 days
      Lesson.countDocuments({
        status: 'Completed',
        createdAt: { $gte: thirtyDaysAgo }
      }),
      
      // Total lessons
      Lesson.countDocuments(),
      
      // Recent transactions (last 10)
      Transaction.find({ status: 'Completed' })
        .sort({ createdAt: -1 })
        .limit(10)
        .select('type amount createdAt userId')
        .populate('userId', 'name email'),
      
      // Upcoming lessons count
      Lesson.countDocuments({
        status: 'Booked',
        startTime: { $gte: new Date() }
      })
    ]);

    // Extract revenue totals (handle empty results)
    const revenue = revenueData[0] || { totalRevenue: 0, totalTransactions: 0, totalCredits: 0 };

    // Calculate additional metrics
    const conversionRate = totalCoaches > 0 
      ? ((approvedCoaches / totalCoaches) * 100).toFixed(1) 
      : 0;

    // Get monthly revenue breakdown
    const monthlyRevenue = await Transaction.aggregate([
      {
        $match: {
          type: 'CreditPurchase',
          status: 'Completed',
          createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)) }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: '$amount' },
          transactions: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Get lessons by status breakdown
    const lessonsByStatus = await Lesson.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get coach earnings summary
    const coachEarnings = await Transaction.aggregate([
      {
        $match: {
          type: 'CoachPayout',
          status: 'Completed'
        }
      },
      {
        $group: {
          _id: null,
          totalPaidOut: { $sum: '$amount' },
          totalPayouts: { $sum: 1 }
        }
      }
    ]);

    const earnings = coachEarnings[0] || { totalPaidOut: 0, totalPayouts: 0 };

    res.status(200).json({
      success: true,
      data: {
        // User Statistics
        users: {
          total: totalUsers,
          activeStudents,
          activeCoaches,
          totalStudents,
          totalCoaches,
          pendingCoaches,
          approvedCoaches,
          coachConversionRate: parseFloat(conversionRate)
        },
        
        // Revenue Statistics
        revenue: {
          totalRevenue: revenue.totalRevenue,
          totalTransactions: revenue.totalTransactions,
          totalCreditsSold: revenue.totalCredits,
          averageTransactionValue: revenue.totalTransactions > 0 
            ? (revenue.totalRevenue / revenue.totalTransactions).toFixed(2) 
            : 0,
          monthlyBreakdown: monthlyRevenue.map(m => ({
            month: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
            revenue: m.revenue,
            transactions: m.transactions
          }))
        },
        
        // Lesson Statistics
        lessons: {
          total: totalLessons,
          completedLast30Days: completedLessonsLast30Days,
          upcomingScheduled: upcomingLessons,
          byStatus: lessonsByStatus.reduce((acc, item) => {
            acc[item._id] = item.count;
            return acc;
          }, {})
        },
        
        // Coach Payouts
        coachPayouts: {
          totalPaidOut: earnings.totalPaidOut,
          totalPayouts: earnings.totalPayouts
        },
        
        // Recent Activity
        recentTransactions: recentTransactions.map(t => ({
          id: t._id,
          type: t.type,
          amount: t.amount,
          date: t.createdAt,
          user: t.userId ? { name: t.userId.name, email: t.userId.email } : null
        })),
        
        // Metadata
        generatedAt: new Date().toISOString(),
        period: {
          last30Days: {
            start: thirtyDaysAgo.toISOString(),
            end: new Date().toISOString()
          }
        }
      }
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get admin stats',
      error: error.message
    });
  }
};
