import express from 'express';
import jwt from 'jsonwebtoken';
import { User, Student, Coach, Mentor, Admin } from '../models/User.js';

const router = express.Router();

// Helper to generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};

// ===========================================
// POST /api/auth/register
// Register a new user
// ===========================================
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, ...roleSpecificData } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists',
      });
    }

    // Create user based on role
    let user;
    const userData = {
      name,
      email,
      passwordHash: password,
      role,
    };

    switch (role) {
      case 'student':
        user = new Student({
          ...userData,
          credits: roleSpecificData.credits || 0,
          learningGoals: roleSpecificData.learningGoals || '',
          assessmentLevel: roleSpecificData.assessmentLevel || null,
        });
        break;

      case 'coach':
        user = new Coach({
          ...userData,
          bio: roleSpecificData.bio || '',
          specializations: roleSpecificData.specializations || [],
          hourlyRate: roleSpecificData.hourlyRate || 25,
          applicationStatus: 'Pending',
        });
        break;

      case 'mentor':
        user = new Mentor({
          ...userData,
          expertise: roleSpecificData.expertise || [],
          smeStatus: false,
        });
        break;

      case 'admin':
        user = new Admin({
          ...userData,
          permissions: roleSpecificData.permissions || ['view_reports'],
        });
        break;

      default:
        user = new Student({
          ...userData,
          role: 'student',
        });
    }

    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        token,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Registration failed',
    });
  }
});

// ===========================================
// POST /api/auth/login
// Login user
// ===========================================
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if email and password provided
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
      });
    }

    // Find user and include password for comparison
    const user = await User.findOne({ email }).select('+passwordHash');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Check if account is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account has been deactivated. Please contact support.',
      });
    }

    // Compare password
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    // Get role-specific data
    let roleData = {};
    if (user.role === 'student') {
      roleData = { credits: user.credits, assessmentLevel: user.assessmentLevel };
    } else if (user.role === 'coach') {
      roleData = { isVerified: user.isVerified, applicationStatus: user.applicationStatus };
    } else if (user.role === 'mentor') {
      roleData = { smeStatus: user.smeStatus };
    }

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          ...roleData,
        },
        token,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Login failed',
    });
  }
});

// ===========================================
// GET /api/auth/me
// Get current user
// ===========================================
router.get('/me', async (req, res) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided',
      });
    }

    const token = authHeader.split(' ')[1];

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid token',
    });
  }
});

export default router;
