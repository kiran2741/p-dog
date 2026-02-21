import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// ===========================================
// BASE USER SCHEMA (Global Fields)
// ===========================================
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email',
      ],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Don't include in queries by default
    },
    role: {
      type: String,
      enum: ['student', 'coach', 'mentor', 'admin'],
      required: true,
      default: 'student',
    },
    avatar: {
      type: String,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLogin: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    discriminatorKey: 'role',
    collection: 'users',
  }
);

// ===========================================
// INSTANCE METHODS
// ===========================================

// Compare password for login
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.passwordHash);
};

// ===========================================
// PRE-SAVE MIDDLEWARE
// ===========================================

// Hash password before saving
userSchema.pre('save', async function (next) {
  // Only hash if password is modified
  if (!this.isModified('passwordHash')) {
    return next();
  }
  
  // Hash password with salt rounds of 12
  const salt = await bcrypt.genSalt(12);
  this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
  next();
});

// ===========================================
// INDEXES
// ===========================================
// Note: email index is already created by 'unique: true' in schema
userSchema.index({ role: 1 });
userSchema.index({ createdAt: -1 });

// ===========================================
// BASE MODEL
// ===========================================
const User = mongoose.model('User', userSchema);

// ===========================================
// STUDENT SCHEMA (Discriminator)
// ===========================================
const studentSchema = new mongoose.Schema({
  credits: {
    type: Number,
    default: 0,
    min: [0, 'Credits cannot be negative'],
  },
  learningGoals: {
    type: String,
    trim: true,
    maxlength: [500, 'Learning goals cannot exceed 500 characters'],
  },
  assessmentLevel: {
    type: String,
    enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', null],
    default: null,
  },
  nativeLanguage: {
    type: String,
    default: null,
  },
  targetLanguages: [{
    language: String,
    proficiency: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
    },
  }],
  completedLessons: {
    type: Number,
    default: 0,
  },
  totalLearningHours: {
    type: Number,
    default: 0,
  },
});

const Student = User.discriminator('student', studentSchema);

// ===========================================
// COACH SCHEMA (Discriminator)
// ===========================================
const coachSchema = new mongoose.Schema({
  isVerified: {
    type: Boolean,
    default: false,
  },
  depositPaid: {
    type: Boolean,
    default: false,
  },
  applicationStatus: {
    type: String,
    enum: ['Pending', 'Interview', 'BackgroundCheck', 'Approved', 'Rejected'],
    default: 'Pending',
  },
  hourlyRate: {
    type: Number,
    min: [0, 'Hourly rate cannot be negative'],
    default: 25,
  },
  bio: {
    type: String,
    trim: true,
    maxlength: [1000, 'Bio cannot exceed 1000 characters'],
  },
  specializations: [{
    type: String,
    enum: [
      'conversation',
      'business',
      'academic',
      'exam-prep',
      'grammar',
      'pronunciation',
      'kids',
    ],
  }],
  teachingLanguages: [{
    type: String,
  }],
  qualifications: [{
    title: String,
    institution: String,
    year: Number,
  }],
  yearsExperience: {
    type: Number,
    default: 0,
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    count: {
      type: Number,
      default: 0,
    },
  },
  availability: [{
    dayOfWeek: {
      type: Number, // 0 = Sunday, 6 = Saturday
      min: 0,
      max: 6,
    },
    slots: [{
      startTime: String, // "09:00"
      endTime: String,   // "10:00"
      isBooked: {
        type: Boolean,
        default: false,
      },
    }],
  }],
  totalSessionsCompleted: {
    type: Number,
    default: 0,
  },
  totalEarnings: {
    type: Number,
    default: 0,
  },
  pendingEarnings: {
    type: Number,
    default: 0,
  },
  // Onboarding workflow fields
  onboardingStep: {
    type: Number,
    default: 1,
    min: 1,
    max: 5,
  },
  phone: {
    type: String,
    trim: true,
  },
  languages: [{
    type: String,
  }],
  yearsOfExperience: {
    type: Number,
    default: 0,
  },
  timezone: {
    type: String,
    default: 'UTC',
  },
  documents: [{
    filename: String,
    originalName: String,
    mimetype: String,
    size: Number,
    path: String,
    uploadedAt: Date,
  }],
  // Application tracking
  applicationSubmittedAt: Date,
  documentsSubmittedAt: Date,
  depositPaidAt: Date,
  // Background check
  backgroundCheckStatus: {
    type: String,
    enum: ['Pending', 'Passed', 'Failed'],
    default: 'Pending',
  },
  backgroundCheckCompletedAt: Date,
  backgroundCheckNotes: String,
  // Interview tracking
  interviewStatus: {
    type: String,
    enum: ['Pending', 'Scheduled', 'Passed', 'Failed'],
    default: 'Pending',
  },
  interviewScheduled: {
    date: Date,
    type: String,
    interviewer: String,
    scheduledAt: Date,
  },
  interviewCompletedAt: Date,
  interviewNotes: String,
  interviewDate: Date,
  // Assessment
  assessmentScore: Number,
  assessmentCompletedAt: Date,
  // Approval tracking
  approvedAt: Date,
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  rejectedAt: Date,
  rejectedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  rejectionReason: String,
});

// Index for finding available coaches
coachSchema.index({ isVerified: 1, applicationStatus: 1 });
coachSchema.index({ 'rating.average': -1 });
coachSchema.index({ hourlyRate: 1 });

const Coach = User.discriminator('coach', coachSchema);

// ===========================================
// MENTOR SCHEMA (Discriminator)
// ===========================================
const mentorSchema = new mongoose.Schema({
  smeStatus: {
    type: Boolean,
    default: false,
  },
  assignedClubs: [{
    clubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Club',
    },
    clubName: String,
    assignedDate: {
      type: Date,
      default: Date.now,
    },
  }],
  expertise: [{
    type: String,
  }],
  mentoringHours: {
    type: Number,
    default: 0,
  },
  activeMentees: {
    type: Number,
    default: 0,
  },
  maxMentees: {
    type: Number,
    default: 10,
  },
  mentoringSince: {
    type: Date,
    default: Date.now,
  },
});

mentorSchema.index({ smeStatus: 1 });

const Mentor = User.discriminator('mentor', mentorSchema);

// ===========================================
// ADMIN SCHEMA (Discriminator)
// ===========================================
const adminSchema = new mongoose.Schema({
  permissions: [{
    type: String,
    enum: ['manage_users', 'manage_coaches', 'manage_content', 'view_reports', 'manage_payments', 'super_admin'],
  }],
  department: {
    type: String,
    default: 'general',
  },
});

const Admin = User.discriminator('admin', adminSchema);

// ===========================================
// EXPORTS
// ===========================================
export { User, Student, Coach, Mentor, Admin };
export default User;
