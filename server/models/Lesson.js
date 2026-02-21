import mongoose from 'mongoose';

const lessonSchema = new mongoose.Schema({
  coachId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Coach',
    required: [true, 'Coach ID is required']
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: [true, 'Student ID is required']
  },
  startTime: {
    type: Date,
    required: [true, 'Start time is required']
  },
  endTime: {
    type: Date,
    required: [true, 'End time is required']
  },
  duration: {
    type: Number,
    default: 60, // Duration in minutes
    min: [15, 'Minimum lesson duration is 15 minutes'],
    max: [180, 'Maximum lesson duration is 180 minutes']
  },
  status: {
    type: String,
    enum: {
      values: ['Booked', 'Completed', 'Cancelled', 'NoShow', 'InProgress'],
      message: '{VALUE} is not a valid lesson status'
    },
    default: 'Booked'
  },
  meetingLink: {
    type: String,
    trim: true
  },
  notes: {
    coachNotes: {
      type: String,
      maxlength: [2000, 'Coach notes cannot exceed 2000 characters']
    },
    studentNotes: {
      type: String,
      maxlength: [2000, 'Student notes cannot exceed 2000 characters']
    }
  },
  language: {
    type: String,
    required: [true, 'Language is required']
  },
  lessonType: {
    type: String,
    enum: ['Conversation', 'Grammar', 'Pronunciation', 'Writing', 'General'],
    default: 'General'
  },
  creditsCharged: {
    type: Number,
    required: [true, 'Credits charged is required'],
    min: [0, 'Credits cannot be negative']
  },
  rating: {
    score: {
      type: Number,
      min: 1,
      max: 5
    },
    feedback: {
      type: String,
      maxlength: [1000, 'Feedback cannot exceed 1000 characters']
    },
    ratedAt: Date
  },
  cancellation: {
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reason: String,
    cancelledAt: Date,
    refunded: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: true
});

// Indexes for efficient querying
lessonSchema.index({ coachId: 1, startTime: 1 });
lessonSchema.index({ studentId: 1, startTime: 1 });
lessonSchema.index({ status: 1 });
lessonSchema.index({ startTime: 1 });

// Virtual for checking if lesson is upcoming
lessonSchema.virtual('isUpcoming').get(function() {
  return this.status === 'Booked' && this.startTime > new Date();
});

// Pre-save middleware to calculate endTime if not set
lessonSchema.pre('save', function(next) {
  if (this.startTime && this.duration && !this.endTime) {
    this.endTime = new Date(this.startTime.getTime() + this.duration * 60000);
  }
  next();
});

// Static method to find upcoming lessons for a user
lessonSchema.statics.findUpcoming = function(userId, role) {
  const query = role === 'coach' 
    ? { coachId: userId } 
    : { studentId: userId };
  
  return this.find({
    ...query,
    status: 'Booked',
    startTime: { $gte: new Date() }
  })
  .sort({ startTime: 1 })
  .populate('coachId', 'name email')
  .populate('studentId', 'name email');
};

// Instance method to cancel lesson
lessonSchema.methods.cancel = async function(userId, reason) {
  this.status = 'Cancelled';
  this.cancellation = {
    cancelledBy: userId,
    reason: reason,
    cancelledAt: new Date()
  };
  return this.save();
};

const Lesson = mongoose.model('Lesson', lessonSchema);

export default Lesson;
