import express from 'express';
import jwt from 'jsonwebtoken';
import { User, Student, Coach, Mentor } from '../models/User.js';

const router = express.Router();

// ===========================================
// AUTH MIDDLEWARE
// ===========================================
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid token',
    });
  }
};

// Admin only middleware
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required',
    });
  }
  next();
};

// ===========================================
// GET /api/users
// Get all users (Admin only)
// ===========================================
router.get('/', authenticate, adminOnly, async (req, res) => {
  try {
    const { role, status, page = 1, limit = 20 } = req.query;

    const query = {};
    if (role) query.role = role;
    if (status === 'active') query.isActive = true;
    if (status === 'inactive') query.isActive = false;

    const users = await User.find(query)
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ===========================================
// GET /api/users/coaches
// Get all coaches (for student booking)
// ===========================================
router.get('/coaches', async (req, res) => {
  try {
    const { specialization, minRate, maxRate, minRating } = req.query;

    const query = {
      role: 'coach',
      isVerified: true,
      applicationStatus: 'Approved',
      isActive: true,
    };

    if (specialization) {
      query.specializations = specialization;
    }
    if (minRate || maxRate) {
      query.hourlyRate = {};
      if (minRate) query.hourlyRate.$gte = parseInt(minRate);
      if (maxRate) query.hourlyRate.$lte = parseInt(maxRate);
    }
    if (minRating) {
      query['rating.average'] = { $gte: parseFloat(minRating) };
    }

    const coaches = await Coach.find(query)
      .select('name avatar bio specializations hourlyRate rating yearsExperience teachingLanguages')
      .sort({ 'rating.average': -1 });

    res.json({
      success: true,
      data: { coaches },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ===========================================
// GET /api/users/coach-applicants
// Get coach applicants (Admin only)
// ===========================================
router.get('/coach-applicants', authenticate, adminOnly, async (req, res) => {
  try {
    const applicants = await Coach.find({
      applicationStatus: { $in: ['Pending', 'Interview', 'BackgroundCheck'] },
    })
      .select('name email applicationStatus depositPaid createdAt specializations bio')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: { applicants },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ===========================================
// PUT /api/users/:id/status
// Update user status (Ban/Suspend/Activate) - Admin only
// ===========================================
router.put('/:id/status', authenticate, adminOnly, async (req, res) => {
  try {
    const { action } = req.body; // 'ban', 'suspend', 'activate'

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    switch (action) {
      case 'ban':
      case 'suspend':
        user.isActive = false;
        break;
      case 'activate':
        user.isActive = true;
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid action',
        });
    }

    await user.save();

    res.json({
      success: true,
      message: `User ${action}d successfully`,
      data: { user },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ===========================================
// PUT /api/users/:id/coach-approval
// Update coach application status - Admin only
// ===========================================
router.put('/:id/coach-approval', authenticate, adminOnly, async (req, res) => {
  try {
    const { action } = req.body; // 'approve-background', 'pass-interview', 'reject'

    const coach = await Coach.findById(req.params.id);

    if (!coach || coach.role !== 'coach') {
      return res.status(404).json({
        success: false,
        message: 'Coach not found',
      });
    }

    switch (action) {
      case 'approve-background':
        coach.applicationStatus = 'BackgroundCheck';
        // If interview already passed, mark as approved
        if (coach.applicationStatus === 'Interview') {
          coach.applicationStatus = 'Approved';
          coach.isVerified = true;
        } else {
          coach.applicationStatus = 'BackgroundCheck';
        }
        break;
      case 'pass-interview':
        // If background check already done, mark as approved
        if (coach.applicationStatus === 'BackgroundCheck') {
          coach.applicationStatus = 'Approved';
          coach.isVerified = true;
        } else {
          coach.applicationStatus = 'Interview';
        }
        break;
      case 'approve':
        coach.applicationStatus = 'Approved';
        coach.isVerified = true;
        break;
      case 'reject':
        coach.applicationStatus = 'Rejected';
        coach.isVerified = false;
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid action',
        });
    }

    await coach.save();

    res.json({
      success: true,
      message: `Coach application updated successfully`,
      data: { coach },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ===========================================
// PUT /api/users/:id/credits
// Update student credits - Admin only
// ===========================================
router.put('/:id/credits', authenticate, adminOnly, async (req, res) => {
  try {
    const { amount, operation } = req.body; // operation: 'add' or 'subtract'

    const student = await Student.findById(req.params.id);

    if (!student || student.role !== 'student') {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    if (operation === 'add') {
      student.credits += amount;
    } else if (operation === 'subtract') {
      student.credits = Math.max(0, student.credits - amount);
    } else {
      student.credits = amount;
    }

    await student.save();

    res.json({
      success: true,
      message: 'Credits updated successfully',
      data: { credits: student.credits },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ===========================================
// GET /api/users/:id
// Get user by ID
// ===========================================
router.get('/:id', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Only allow users to view their own profile or admins to view any profile
    if (req.user.role !== 'admin' && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied',
      });
    }

    res.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ===========================================
// PUT /api/users/:id
// Update user profile
// ===========================================
router.put('/:id', authenticate, async (req, res) => {
  try {
    // Only allow users to update their own profile
    if (req.user._id.toString() !== req.params.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied',
      });
    }

    // Fields that cannot be updated directly
    const restrictedFields = ['passwordHash', 'role', 'email', 'isVerified', 'applicationStatus'];
    restrictedFields.forEach((field) => delete req.body[field]);

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).select('-passwordHash');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
