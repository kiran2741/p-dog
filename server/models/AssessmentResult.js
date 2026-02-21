import mongoose from 'mongoose';

const assessmentResultSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: false // Optional for demo/guest assessments
  },
  assessmentType: {
    type: String,
    enum: ['Placement', 'Progress', 'Final', 'Speaking', 'Writing', 'Listening', 'Reading'],
    default: 'Placement'
  },
  language: {
    type: String,
    required: [true, 'Language is required']
  },
  score: {
    type: Number,
    required: [true, 'Score is required'],
    min: [0, 'Score cannot be negative'],
    max: [100, 'Score cannot exceed 100']
  },
  breakdown: {
    grammar: {
      score: { type: Number, min: 0, max: 100 },
      correctAnswers: Number,
      totalQuestions: Number,
      timeSpent: Number // in seconds
    },
    vocabulary: {
      score: { type: Number, min: 0, max: 100 },
      correctAnswers: Number,
      totalQuestions: Number,
      timeSpent: Number
    },
    reading: {
      score: { type: Number, min: 0, max: 100 },
      correctAnswers: Number,
      totalQuestions: Number,
      timeSpent: Number
    },
    listening: {
      score: { type: Number, min: 0, max: 100 },
      correctAnswers: Number,
      totalQuestions: Number,
      timeSpent: Number
    },
    speaking: {
      score: { type: Number, min: 0, max: 100 },
      fluency: { type: Number, min: 0, max: 100 },
      pronunciation: { type: Number, min: 0, max: 100 },
      accuracy: { type: Number, min: 0, max: 100 },
      evaluatedBy: {
        type: String,
        enum: ['AI', 'Coach', 'System']
      }
    },
    writing: {
      score: { type: Number, min: 0, max: 100 },
      coherence: { type: Number, min: 0, max: 100 },
      grammar: { type: Number, min: 0, max: 100 },
      vocabulary: { type: Number, min: 0, max: 100 },
      evaluatedBy: {
        type: String,
        enum: ['AI', 'Coach', 'System']
      }
    }
  },
  recommendedLevel: {
    type: String,
    enum: {
      values: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
      message: '{VALUE} is not a valid CEFR level'
    },
    required: [true, 'Recommended level is required']
  },
  previousLevel: {
    type: String,
    enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
  },
  // Detailed feedback and recommendations
  feedback: {
    strengths: [{
      type: String
    }],
    areasForImprovement: [{
      type: String
    }],
    recommendations: [{
      type: String
    }],
    personalizedMessage: String
  },
  // Assessment metadata
  totalTimeSpent: {
    type: Number, // Total time in seconds
    default: 0
  },
  questionsAttempted: {
    type: Number,
    default: 0
  },
  totalQuestions: {
    type: Number,
    default: 0
  },
  completedAt: {
    type: Date,
    default: Date.now
  },
  // For AI-powered assessments
  aiAnalysis: {
    confidence: {
      type: Number,
      min: 0,
      max: 1
    },
    detailedAnalysis: mongoose.Schema.Types.Mixed,
    modelVersion: String
  },
  // Whether this assessment was used to determine the student's level
  isActiveLevel: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes
assessmentResultSchema.index({ studentId: 1, createdAt: -1 });
assessmentResultSchema.index({ studentId: 1, language: 1 });
assessmentResultSchema.index({ assessmentType: 1 });
assessmentResultSchema.index({ recommendedLevel: 1 });
assessmentResultSchema.index({ isActiveLevel: 1 });

// Virtual for percentage score
assessmentResultSchema.virtual('percentageScore').get(function() {
  return `${this.score}%`;
});

// Virtual for level description
assessmentResultSchema.virtual('levelDescription').get(function() {
  const descriptions = {
    'A1': 'Beginner',
    'A2': 'Elementary',
    'B1': 'Intermediate',
    'B2': 'Upper Intermediate',
    'C1': 'Advanced',
    'C2': 'Proficient'
  };
  return descriptions[this.recommendedLevel] || 'Unknown';
});

// Pre-save middleware to calculate recommended level based on score
assessmentResultSchema.pre('save', function(next) {
  if (this.isModified('score') && !this.recommendedLevel) {
    if (this.score >= 90) this.recommendedLevel = 'C2';
    else if (this.score >= 80) this.recommendedLevel = 'C1';
    else if (this.score >= 70) this.recommendedLevel = 'B2';
    else if (this.score >= 55) this.recommendedLevel = 'B1';
    else if (this.score >= 40) this.recommendedLevel = 'A2';
    else this.recommendedLevel = 'A1';
  }
  next();
});

// Static method to get latest assessment for a student
assessmentResultSchema.statics.getLatest = function(studentId, language) {
  const query = { studentId };
  if (language) query.language = language;
  
  return this.findOne(query)
    .sort({ createdAt: -1 });
};

// Static method to get assessment history
assessmentResultSchema.statics.getHistory = function(studentId, options = {}) {
  const { language, assessmentType, limit = 10 } = options;
  
  const query = { studentId };
  if (language) query.language = language;
  if (assessmentType) query.assessmentType = assessmentType;
  
  return this.find(query)
    .sort({ createdAt: -1 })
    .limit(limit);
};

// Static method to track progress over time
assessmentResultSchema.statics.getProgressOverTime = async function(studentId, language) {
  return this.aggregate([
    {
      $match: {
        studentId: new mongoose.Types.ObjectId(studentId),
        language: language
      }
    },
    {
      $sort: { createdAt: 1 }
    },
    {
      $project: {
        score: 1,
        recommendedLevel: 1,
        assessmentType: 1,
        createdAt: 1,
        breakdown: 1
      }
    }
  ]);
};

// Instance method to set as active level
assessmentResultSchema.methods.setAsActiveLevel = async function() {
  // Deactivate all other assessments for this student/language
  await this.constructor.updateMany(
    { 
      studentId: this.studentId, 
      language: this.language,
      _id: { $ne: this._id }
    },
    { isActiveLevel: false }
  );
  
  this.isActiveLevel = true;
  return this.save();
};

const AssessmentResult = mongoose.model('AssessmentResult', assessmentResultSchema);

export default AssessmentResult;
