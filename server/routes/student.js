import express from 'express';
import { Student } from '../models/index.js';
import AssessmentResult from '../models/AssessmentResult.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

/**
 * @desc    Submit language assessment
 * @route   POST /api/student/assessment
 * @access  Private/Public (for demo)
 */
router.post('/assessment', async (req, res) => {
  try {
    const {
      studentId,
      language = 'English',
      assessmentType = 'Placement',
      score,
      breakdown,
      totalTimeSpent,
      questionsAttempted,
      totalQuestions,
      answers
    } = req.body;

    // Use authenticated user's ID if available
    const actualStudentId = req.user?.id || studentId;

    if (!score && score !== 0) {
      return res.status(400).json({
        success: false,
        message: 'Score is required'
      });
    }

    // Determine recommended level based on score
    let recommendedLevel;
    if (score >= 90) recommendedLevel = 'C2';
    else if (score >= 80) recommendedLevel = 'C1';
    else if (score >= 70) recommendedLevel = 'B2';
    else if (score >= 60) recommendedLevel = 'B1';
    else if (score >= 50) recommendedLevel = 'A2';
    else recommendedLevel = 'A1';

    // Generate feedback based on scores
    const feedback = {
      strengths: [],
      areasForImprovement: [],
      recommendations: []
    };

    if (breakdown) {
      // Analyze grammar
      if (breakdown.grammar?.score >= 80) {
        feedback.strengths.push('Strong grammar foundation');
      } else if (breakdown.grammar?.score < 60) {
        feedback.areasForImprovement.push('Grammar skills need improvement');
        feedback.recommendations.push('Focus on grammar exercises and rules');
      }

      // Analyze vocabulary
      if (breakdown.vocabulary?.score >= 80) {
        feedback.strengths.push('Excellent vocabulary range');
      } else if (breakdown.vocabulary?.score < 60) {
        feedback.areasForImprovement.push('Vocabulary expansion needed');
        feedback.recommendations.push('Read more and practice with flashcards');
      }

      // Analyze listening
      if (breakdown.listening?.score >= 80) {
        feedback.strengths.push('Great listening comprehension');
      } else if (breakdown.listening?.score < 60) {
        feedback.areasForImprovement.push('Listening skills need practice');
        feedback.recommendations.push('Listen to podcasts and watch movies in the target language');
      }
    }

    // Add general recommendation
    feedback.recommendations.push(`We recommend starting at ${recommendedLevel} level for optimal learning progress`);

    // Create assessment result
    const assessmentResult = await AssessmentResult.create({
      studentId: actualStudentId || undefined,
      assessmentType,
      language,
      score,
      breakdown,
      recommendedLevel,
      feedback,
      totalTimeSpent: totalTimeSpent || 0,
      questionsAttempted: questionsAttempted || 0,
      totalQuestions: totalQuestions || 0,
      completedAt: new Date(),
      isActiveLevel: true
    });

    // Update student's assessment level if studentId exists
    if (actualStudentId) {
      try {
        await Student.findByIdAndUpdate(actualStudentId, {
          assessmentLevel: recommendedLevel,
          lastAssessmentDate: new Date()
        });
      } catch (err) {
        console.log('Could not update student profile:', err.message);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Assessment completed successfully',
      data: {
        assessmentId: assessmentResult._id,
        score: assessmentResult.score,
        recommendedLevel: assessmentResult.recommendedLevel,
        levelDescription: getLevelDescription(recommendedLevel),
        breakdown: assessmentResult.breakdown,
        feedback: assessmentResult.feedback,
        statistics: {
          totalTimeSpent: assessmentResult.totalTimeSpent,
          questionsAttempted: assessmentResult.questionsAttempted,
          totalQuestions: assessmentResult.totalQuestions,
          accuracy: assessmentResult.totalQuestions > 0 
            ? ((assessmentResult.questionsAttempted / assessmentResult.totalQuestions) * 100).toFixed(1)
            : 0
        },
        completedAt: assessmentResult.completedAt
      }
    });

  } catch (error) {
    console.error('Assessment submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit assessment',
      error: error.message
    });
  }
});

/**
 * @desc    Get student's assessment history
 * @route   GET /api/student/:studentId/assessments
 * @access  Private
 */
router.get('/:studentId/assessments', async (req, res) => {
  try {
    const { studentId } = req.params;
    const { language, limit = 10 } = req.query;

    const query = { studentId };
    if (language) query.language = language;

    const assessments = await AssessmentResult.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: assessments.length,
      data: assessments
    });

  } catch (error) {
    console.error('Get assessments error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get assessments',
      error: error.message
    });
  }
});

/**
 * @desc    Get latest assessment result
 * @route   GET /api/student/:studentId/assessment/latest
 * @access  Private
 */
router.get('/:studentId/assessment/latest', async (req, res) => {
  try {
    const { studentId } = req.params;
    const { language } = req.query;

    const query = { studentId };
    if (language) query.language = language;

    const assessment = await AssessmentResult.findOne(query)
      .sort({ createdAt: -1 });

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: 'No assessment found for this student'
      });
    }

    res.status(200).json({
      success: true,
      data: assessment
    });

  } catch (error) {
    console.error('Get latest assessment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get latest assessment',
      error: error.message
    });
  }
});

/**
 * @desc    Get student dashboard data
 * @route   GET /api/student/:studentId/dashboard
 * @access  Private
 */
router.get('/:studentId/dashboard', async (req, res) => {
  try {
    const { studentId } = req.params;

    const student = await Student.findById(studentId)
      .select('-passwordHash');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Get latest assessment
    const latestAssessment = await AssessmentResult.findOne({ studentId })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        profile: {
          id: student._id,
          name: student.name,
          email: student.email,
          avatar: student.avatar
        },
        credits: student.credits || 0,
        level: student.assessmentLevel || latestAssessment?.recommendedLevel || null,
        stats: {
          completedLessons: student.completedLessons || 0,
          totalLearningHours: student.totalLearningHours || 0,
          streak: 0 // Implement streak tracking
        },
        latestAssessment: latestAssessment ? {
          score: latestAssessment.score,
          level: latestAssessment.recommendedLevel,
          date: latestAssessment.completedAt
        } : null
      }
    });

  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard data',
      error: error.message
    });
  }
});

/**
 * @desc    Get student credits
 * @route   GET /api/student/:studentId/credits
 * @access  Private
 */
router.get('/:studentId/credits', async (req, res) => {
  try {
    const { studentId } = req.params;

    const student = await Student.findById(studentId).select('credits');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        credits: student.credits || 0
      }
    });

  } catch (error) {
    console.error('Get credits error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get credits',
      error: error.message
    });
  }
});

// Helper function
function getLevelDescription(level) {
  const descriptions = {
    'A1': 'Beginner - Can understand and use familiar everyday expressions',
    'A2': 'Elementary - Can communicate in simple and routine tasks',
    'B1': 'Intermediate - Can deal with most situations while traveling',
    'B2': 'Upper-Intermediate - Can interact with native speakers with fluency',
    'C1': 'Advanced - Can express ideas fluently and spontaneously',
    'C2': 'Mastery - Can understand virtually everything heard or read'
  };
  return descriptions[level] || 'Unknown level';
}

export default router;
