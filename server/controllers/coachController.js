import { Coach } from '../models/index.js';
import Transaction from '../models/Transaction.js';

/**
 * @desc    Apply to become a coach (initial application)
 * @route   POST /api/coach/apply
 * @access  Public
 */
export const applyAsCoach = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      languages,
      yearsOfExperience,
      bio,
      hourlyRate,
      availability,
      timezone
    } = req.body;

    // Check if coach already exists
    const existingCoach = await Coach.findOne({ email });
    if (existingCoach) {
      return res.status(400).json({
        success: false,
        message: 'An application with this email already exists'
      });
    }

    // Create new coach with Pending status
    const coach = await Coach.create({
      name,
      email,
      passwordHash: password, // Will be hashed by pre-save middleware
      phone,
      role: 'coach',
      languages: languages || [],
      yearsOfExperience: yearsOfExperience || 0,
      bio: bio || '',
      hourlyRate: hourlyRate || 25,
      availability: availability || [],
      timezone: timezone || 'UTC',
      applicationStatus: 'Pending',
      isVerified: false,
      depositPaid: false,
      onboardingStep: 1,
      applicationSubmittedAt: new Date()
    });

    res.status(201).json({
      success: true,
      message: 'Coach application submitted successfully',
      data: {
        id: coach._id,
        name: coach.name,
        email: coach.email,
        applicationStatus: coach.applicationStatus,
        onboardingStep: coach.onboardingStep
      }
    });
  } catch (error) {
    console.error('Coach application error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit coach application',
      error: error.message
    });
  }
};

/**
 * @desc    Upload coach documents (resume, certifications)
 * @route   POST /api/coach/upload-docs
 * @access  Private (Coach)
 */
export const uploadDocuments = async (req, res) => {
  try {
    const coachId = req.user?.id || req.body.coachId;
    
    if (!coachId) {
      return res.status(400).json({
        success: false,
        message: 'Coach ID is required'
      });
    }

    const coach = await Coach.findById(coachId);
    if (!coach) {
      return res.status(404).json({
        success: false,
        message: 'Coach not found'
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded'
      });
    }

    // Process uploaded files
    const uploadedDocs = req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      path: file.path,
      uploadedAt: new Date()
    }));

    // Update coach documents
    coach.documents = coach.documents || [];
    coach.documents.push(...uploadedDocs);
    coach.onboardingStep = Math.max(coach.onboardingStep || 1, 4); // Move to documents step
    coach.documentsSubmittedAt = new Date();
    
    await coach.save();

    res.status(200).json({
      success: true,
      message: 'Documents uploaded successfully',
      data: {
        uploadedFiles: uploadedDocs.map(doc => ({
          filename: doc.filename,
          originalName: doc.originalName,
          size: doc.size
        })),
        onboardingStep: coach.onboardingStep
      }
    });
  } catch (error) {
    console.error('Document upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload documents',
      error: error.message
    });
  }
};

/**
 * @desc    Process coach deposit payment (simulated webhook)
 * @route   POST /api/coach/deposit
 * @access  Public (webhook)
 */
export const processDeposit = async (req, res) => {
  try {
    const { 
      coachId, 
      amount, 
      paymentId, 
      paymentMethod,
      webhookSecret 
    } = req.body;

    // In production, verify webhook signature
    // For simulation, we'll accept a simple secret
    const WEBHOOK_SECRET = process.env.PAYMENT_WEBHOOK_SECRET || 'sim_webhook_secret';
    
    if (webhookSecret !== WEBHOOK_SECRET && process.env.NODE_ENV === 'production') {
      return res.status(401).json({
        success: false,
        message: 'Invalid webhook signature'
      });
    }

    if (!coachId) {
      return res.status(400).json({
        success: false,
        message: 'Coach ID is required'
      });
    }

    const coach = await Coach.findById(coachId);
    if (!coach) {
      return res.status(404).json({
        success: false,
        message: 'Coach not found'
      });
    }

    if (coach.depositPaid) {
      return res.status(400).json({
        success: false,
        message: 'Deposit already paid'
      });
    }

    // Update coach deposit status
    coach.depositPaid = true;
    coach.depositPaidAt = new Date();
    coach.onboardingStep = Math.max(coach.onboardingStep || 1, 3); // Move to deposit step
    
    await coach.save();

    // Create transaction record
    const transaction = await Transaction.create({
      userId: coach._id,
      amount: amount || 50, // Default deposit amount
      type: 'CoachDeposit',
      status: 'Completed',
      description: 'Coach onboarding security deposit',
      paymentDetails: {
        provider: 'Stripe',
        transactionId: paymentId || `sim_${Date.now()}`,
        paymentMethod: paymentMethod || 'card'
      }
    });

    res.status(200).json({
      success: true,
      message: 'Deposit processed successfully',
      data: {
        coachId: coach._id,
        depositPaid: coach.depositPaid,
        depositPaidAt: coach.depositPaidAt,
        transactionId: transaction._id,
        onboardingStep: coach.onboardingStep
      }
    });
  } catch (error) {
    console.error('Deposit processing error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process deposit',
      error: error.message
    });
  }
};

/**
 * @desc    Get coach application status
 * @route   GET /api/coach/status/:id
 * @access  Private
 */
export const getApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    
    const coach = await Coach.findById(id).select(
      'name email applicationStatus isVerified depositPaid onboardingStep documents createdAt'
    );

    if (!coach) {
      return res.status(404).json({
        success: false,
        message: 'Coach application not found'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        id: coach._id,
        name: coach.name,
        email: coach.email,
        applicationStatus: coach.applicationStatus,
        isVerified: coach.isVerified,
        depositPaid: coach.depositPaid,
        onboardingStep: coach.onboardingStep,
        documentsSubmitted: coach.documents?.length > 0,
        appliedAt: coach.createdAt
      }
    });
  } catch (error) {
    console.error('Get status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get application status',
      error: error.message
    });
  }
};

/**
 * @desc    Update coach onboarding step
 * @route   PUT /api/coach/onboarding-step
 * @access  Private (Coach)
 */
export const updateOnboardingStep = async (req, res) => {
  try {
    const coachId = req.user?.id || req.body.coachId;
    const { step, stepData } = req.body;

    if (!coachId) {
      return res.status(400).json({
        success: false,
        message: 'Coach ID is required'
      });
    }

    const coach = await Coach.findById(coachId);
    if (!coach) {
      return res.status(404).json({
        success: false,
        message: 'Coach not found'
      });
    }

    // Update step and any associated data
    coach.onboardingStep = step;
    
    if (stepData) {
      // Update specific fields based on step
      if (step === 1 && stepData.basicInfo) {
        Object.assign(coach, stepData.basicInfo);
      }
      if (step === 2 && stepData.assessment) {
        coach.assessmentScore = stepData.assessment.score;
        coach.assessmentCompletedAt = new Date();
      }
    }

    await coach.save();

    res.status(200).json({
      success: true,
      message: 'Onboarding step updated',
      data: {
        onboardingStep: coach.onboardingStep,
        applicationStatus: coach.applicationStatus
      }
    });
  } catch (error) {
    console.error('Update onboarding step error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update onboarding step',
      error: error.message
    });
  }
};
