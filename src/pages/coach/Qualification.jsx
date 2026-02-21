import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const steps = [
  { id: 1, title: 'Basic Info', icon: '👤' },
  { id: 2, title: 'Assessment', icon: '📝' },
  { id: 3, title: 'Deposit', icon: '💳' },
  { id: 4, title: 'Documents', icon: '📄' },
  { id: 5, title: 'Status', icon: '✅' },
];

const quizQuestions = [
  {
    id: 1,
    question: 'A student is struggling with pronunciation. What is the most effective approach?',
    options: [
      'Correct them immediately every time they make a mistake',
      'Use audio examples and encourage repetition in a supportive environment',
      'Move on to the next topic to avoid embarrassment',
      'Focus only on written exercises instead',
    ],
    correct: 1,
  },
  {
    id: 2,
    question: 'How should you adapt your teaching for different learning styles?',
    options: [
      'Use the same method for all students - consistency is key',
      'Only teach students who match your preferred teaching style',
      'Incorporate visual, auditory, and kinesthetic elements in lessons',
      'Let students figure out how they learn best on their own',
    ],
    correct: 2,
  },
  {
    id: 3,
    question: 'A student loses motivation after failing a practice test. What do you do?',
    options: [
      'Tell them some people are not meant for languages',
      'Analyze mistakes together and create a targeted improvement plan',
      'Suggest they take a break from studying for a few months',
      'Lower the difficulty permanently to avoid future failures',
    ],
    correct: 1,
  },
  {
    id: 4,
    question: 'What is the best way to introduce new vocabulary?',
    options: [
      'Give a long list of words to memorize before each lesson',
      'Present words in context with examples and practice opportunities',
      'Only use translation - never explain in the target language',
      'Wait for students to ask about words they do not know',
    ],
    correct: 1,
  },
  {
    id: 5,
    question: 'How do you handle a student who is significantly more advanced than others in a group?',
    options: [
      'Tell them to find a different class',
      'Ignore them and focus on the majority',
      'Provide additional challenges and peer-teaching opportunities',
      'Ask them to wait quietly while others catch up',
    ],
    correct: 2,
  },
];

const CoachQualification = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState([]);
  
  // Step 1: Basic Info
  const [basicInfo, setBasicInfo] = useState({
    name: '',
    bio: '',
    specialization: '',
  });

  // Step 2: Assessment
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const timerRef = useRef(null);

  // Step 3: Deposit
  const [depositPaid, setDepositPaid] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: '',
  });

  // Step 4: Documents
  const [documents, setDocuments] = useState({
    resume: null,
    certifications: null,
  });

  // Step 5: Status
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);

  // Timer for quiz
  useEffect(() => {
    if (quizStarted && !quizCompleted && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setQuizCompleted(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [quizStarted, quizCompleted]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleBasicInfoChange = (e) => {
    const { name, value } = e.target;
    setBasicInfo((prev) => ({ ...prev, [name]: value }));
  };

  const handleCardChange = (e) => {
    const { name, value } = e.target;
    setCardDetails((prev) => ({ ...prev, [name]: value }));
  };

  const handleAnswerSelect = (questionId, answerIndex) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answerIndex }));
  };

  const handleNextQuestion = () => {
    if (currentQuestion < quizQuestions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
    } else {
      clearInterval(timerRef.current);
      setQuizCompleted(true);
    }
  };

  const handlePrevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((prev) => prev - 1);
    }
  };

  const calculateScore = () => {
    let correct = 0;
    quizQuestions.forEach((q) => {
      if (answers[q.id] === q.correct) correct++;
    });
    return Math.round((correct / quizQuestions.length) * 100);
  };

  const handlePayDeposit = async () => {
    setPaymentProcessing(true);
    await new Promise((resolve) => setTimeout(resolve, 2500));
    setDepositPaid(true);
    setPaymentProcessing(false);
  };

  const handleFileUpload = (type, file) => {
    setDocuments((prev) => ({ ...prev, [type]: file }));
  };

  const handleSubmitApplication = async () => {
    setApplicationSubmitted(true);
  };

  const nextStep = () => {
    if (!completedSteps.includes(currentStep)) {
      setCompletedSteps((prev) => [...prev, currentStep]);
    }
    if (currentStep < steps.length) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return basicInfo.name && basicInfo.bio && basicInfo.specialization;
      case 2:
        return quizCompleted;
      case 3:
        return depositPaid;
      case 4:
        return documents.resume && documents.certifications;
      case 5:
        return true;
      default:
        return false;
    }
  };

  const renderStepIndicator = () => (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center text-xl transition-all ${
                  currentStep === step.id
                    ? 'bg-green-600 text-white ring-4 ring-green-200'
                    : completedSteps.includes(step.id)
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {completedSteps.includes(step.id) ? '✓' : step.icon}
              </div>
              <span
                className={`mt-2 text-xs font-medium ${
                  currentStep === step.id ? 'text-green-600' : 'text-gray-500'
                }`}
              >
                {step.title}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`w-16 h-1 mx-2 rounded ${
                  completedSteps.includes(step.id) ? 'bg-green-500' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Basic Information</h2>
        <p className="text-gray-500 mt-1">Tell us about yourself and your expertise</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
        <input
          type="text"
          name="name"
          value={basicInfo.name}
          onChange={handleBasicInfoChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
          placeholder="Enter your full name"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Professional Bio *</label>
        <textarea
          name="bio"
          value={basicInfo.bio}
          onChange={handleBasicInfoChange}
          rows={4}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none resize-none"
          placeholder="Tell us about your teaching background and approach..."
        />
        <p className="text-xs text-gray-400 mt-1">{basicInfo.bio.length}/500 characters</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Specialization *</label>
        <select
          name="specialization"
          value={basicInfo.specialization}
          onChange={handleBasicInfoChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
        >
          <option value="">Select your specialization</option>
          <option value="conversation">Conversation & Speaking</option>
          <option value="business">Business English</option>
          <option value="academic">Academic Writing</option>
          <option value="exam-prep">Exam Preparation (IELTS, TOEFL)</option>
          <option value="grammar">Grammar & Fundamentals</option>
          <option value="pronunciation">Pronunciation & Accent</option>
          <option value="kids">Teaching Children</option>
        </select>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Teaching Aptitude Assessment</h2>
        <p className="text-gray-500 mt-1">Complete this quiz to demonstrate your teaching knowledge</p>
      </div>

      {!quizStarted && !quizCompleted && (
        <div className="bg-gradient-to-br from-green-50 to-teal-50 rounded-xl p-8 text-center">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Ready to begin?</h3>
          <p className="text-gray-600 mb-4">
            This assessment contains {quizQuestions.length} questions about teaching methodology.
            You have 5 minutes to complete it.
          </p>
          <ul className="text-sm text-gray-500 mb-6 space-y-1">
            <li>• Answer all questions to the best of your ability</li>
            <li>• You can navigate between questions</li>
            <li>• The timer will start when you click Begin</li>
          </ul>
          <button
            onClick={() => setQuizStarted(true)}
            className="px-8 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
          >
            Begin Assessment
          </button>
        </div>
      )}

      {quizStarted && !quizCompleted && (
        <div>
          {/* Timer */}
          <div className="flex justify-between items-center mb-6">
            <span className="text-sm text-gray-500">
              Question {currentQuestion + 1} of {quizQuestions.length}
            </span>
            <div
              className={`px-4 py-2 rounded-lg font-mono font-bold ${
                timeLeft <= 60 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
              }`}
            >
              ⏱️ {formatTime(timeLeft)}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="h-2 bg-gray-200 rounded-full mb-6">
            <div
              className="h-full bg-green-500 rounded-full transition-all"
              style={{ width: `${((currentQuestion + 1) / quizQuestions.length) * 100}%` }}
            />
          </div>

          {/* Question */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h3 className="text-lg font-medium text-gray-800 mb-4">
              {quizQuestions[currentQuestion].question}
            </h3>
            <div className="space-y-3">
              {quizQuestions[currentQuestion].options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(quizQuestions[currentQuestion].id, index)}
                  className={`w-full text-left px-4 py-3 rounded-lg border transition-all ${
                    answers[quizQuestions[currentQuestion].id] === index
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <span className="font-medium mr-2">
                    {String.fromCharCode(65 + index)}.
                  </span>
                  {option}
                </button>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex justify-between mt-6">
            <button
              onClick={handlePrevQuestion}
              disabled={currentQuestion === 0}
              className={`px-6 py-2 rounded-lg font-medium ${
                currentQuestion === 0
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
              }`}
            >
              Previous
            </button>
            <button
              onClick={handleNextQuestion}
              className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium"
            >
              {currentQuestion === quizQuestions.length - 1 ? 'Submit Quiz' : 'Next'}
            </button>
          </div>

          {/* Question Navigator */}
          <div className="mt-6 flex justify-center gap-2">
            {quizQuestions.map((q, index) => (
              <button
                key={q.id}
                onClick={() => setCurrentQuestion(index)}
                className={`w-8 h-8 rounded-full text-sm font-medium ${
                  currentQuestion === index
                    ? 'bg-green-600 text-white'
                    : answers[q.id] !== undefined
                    ? 'bg-green-100 text-green-600'
                    : 'bg-gray-100 text-gray-500'
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>
      )}

      {quizCompleted && (
        <div className="bg-gradient-to-br from-green-50 to-teal-50 rounded-xl p-8 text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">Assessment Complete!</h3>
          <div className="inline-block px-6 py-3 bg-white rounded-xl shadow-sm mb-4">
            <p className="text-sm text-gray-500">Your Score</p>
            <p className={`text-4xl font-bold ${calculateScore() >= 60 ? 'text-green-600' : 'text-red-600'}`}>
              {calculateScore()}%
            </p>
          </div>
          <p className="text-gray-600">
            {calculateScore() >= 60
              ? 'Great job! You have demonstrated good teaching aptitude.'
              : 'You need at least 60% to pass. You can retake the assessment.'}
          </p>
          {calculateScore() < 60 && (
            <button
              onClick={() => {
                setQuizStarted(false);
                setQuizCompleted(false);
                setCurrentQuestion(0);
                setAnswers({});
                setTimeLeft(300);
              }}
              className="mt-4 px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium"
            >
              Retake Assessment
            </button>
          )}
        </div>
      )}
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Security Deposit</h2>
        <p className="text-gray-500 mt-1">A refundable deposit to secure your coach position</p>
      </div>

      {!depositPaid ? (
        <div className="max-w-md mx-auto">
          {/* Deposit Info */}
          <div className="bg-gradient-to-br from-green-50 to-teal-50 rounded-xl p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-gray-600">Security Deposit</span>
              <span className="text-2xl font-bold text-green-600">$50.00</span>
            </div>
            <p className="text-sm text-gray-500">
              This deposit is fully refundable after 30 days of active coaching or if your 
              application is not approved.
            </p>
          </div>

          {/* Card Form */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">💳</span>
              <h3 className="font-semibold text-gray-800">Payment Details</h3>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
              <input
                type="text"
                name="number"
                value={cardDetails.number}
                onChange={handleCardChange}
                placeholder="4242 4242 4242 4242"
                maxLength={19}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
                <input
                  type="text"
                  name="expiry"
                  value={cardDetails.expiry}
                  onChange={handleCardChange}
                  placeholder="MM/YY"
                  maxLength={5}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                <input
                  type="text"
                  name="cvv"
                  value={cardDetails.cvv}
                  onChange={handleCardChange}
                  placeholder="123"
                  maxLength={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cardholder Name</label>
              <input
                type="text"
                name="name"
                value={cardDetails.name}
                onChange={handleCardChange}
                placeholder="John Doe"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              />
            </div>

            <button
              onClick={handlePayDeposit}
              disabled={paymentProcessing}
              className={`w-full py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
                paymentProcessing
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-green-600 hover:bg-green-700 text-white'
              }`}
            >
              {paymentProcessing ? (
                <>
                  <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Processing...
                </>
              ) : (
                <>
                  🔒 Pay $50.00 Securely
                </>
              )}
            </button>

            <p className="text-xs text-gray-400 text-center flex items-center justify-center gap-1">
              <span>🔐</span> Your payment is secured with 256-bit SSL encryption
            </p>
          </div>
        </div>
      ) : (
        <div className="max-w-md mx-auto bg-gradient-to-br from-green-50 to-teal-50 rounded-xl p-8 text-center">
          <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center text-4xl text-white mx-auto mb-4">
            ✓
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">Payment Successful!</h3>
          <p className="text-gray-600 mb-4">Your security deposit of $50.00 has been received.</p>
          <div className="bg-white rounded-lg p-4 text-left text-sm">
            <div className="flex justify-between py-1">
              <span className="text-gray-500">Transaction ID</span>
              <span className="font-mono text-gray-700">TXN-{Date.now().toString(36).toUpperCase()}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-gray-500">Date</span>
              <span className="text-gray-700">{new Date().toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-gray-500">Amount</span>
              <span className="font-semibold text-green-600">$50.00</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Upload Documents</h2>
        <p className="text-gray-500 mt-1">Please upload the required documents for verification</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Resume Upload */}
        <div
          className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${
            documents.resume
              ? 'border-green-500 bg-green-50'
              : 'border-gray-300 hover:border-green-400'
          }`}
        >
          <input
            type="file"
            id="resume"
            accept=".pdf,.doc,.docx"
            onChange={(e) => handleFileUpload('resume', e.target.files[0])}
            className="hidden"
          />
          <label htmlFor="resume" className="cursor-pointer block">
            {documents.resume ? (
              <>
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-3xl text-white mx-auto mb-3">
                  ✓
                </div>
                <h4 className="font-semibold text-green-700">{documents.resume.name}</h4>
                <p className="text-sm text-green-600 mt-1">
                  {(documents.resume.size / 1024).toFixed(1)} KB
                </p>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    setDocuments((prev) => ({ ...prev, resume: null }));
                  }}
                  className="text-sm text-red-500 hover:text-red-700 mt-2"
                >
                  Remove
                </button>
              </>
            ) : (
              <>
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-3xl mx-auto mb-3">
                  📄
                </div>
                <h4 className="font-semibold text-gray-700">Resume / CV</h4>
                <p className="text-sm text-gray-500 mt-1">PDF, DOC, or DOCX (max 5MB)</p>
                <p className="text-xs text-green-600 mt-2">Click to upload</p>
              </>
            )}
          </label>
        </div>

        {/* Certifications Upload */}
        <div
          className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${
            documents.certifications
              ? 'border-green-500 bg-green-50'
              : 'border-gray-300 hover:border-green-400'
          }`}
        >
          <input
            type="file"
            id="certifications"
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            onChange={(e) => handleFileUpload('certifications', e.target.files[0])}
            className="hidden"
          />
          <label htmlFor="certifications" className="cursor-pointer block">
            {documents.certifications ? (
              <>
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-3xl text-white mx-auto mb-3">
                  ✓
                </div>
                <h4 className="font-semibold text-green-700">{documents.certifications.name}</h4>
                <p className="text-sm text-green-600 mt-1">
                  {(documents.certifications.size / 1024).toFixed(1)} KB
                </p>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    setDocuments((prev) => ({ ...prev, certifications: null }));
                  }}
                  className="text-sm text-red-500 hover:text-red-700 mt-2"
                >
                  Remove
                </button>
              </>
            ) : (
              <>
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-3xl mx-auto mb-3">
                  🎓
                </div>
                <h4 className="font-semibold text-gray-700">Certifications</h4>
                <p className="text-sm text-gray-500 mt-1">Teaching certificates, degrees, etc.</p>
                <p className="text-xs text-green-600 mt-2">Click to upload</p>
              </>
            )}
          </label>
        </div>
      </div>

      <div className="bg-emerald-50 rounded-lg p-4 text-sm text-emerald-700">
        <p className="font-medium mb-1">📌 Document Guidelines:</p>
        <ul className="space-y-1 text-emerald-600">
          <li>• Ensure all documents are clearly legible</li>
          <li>• File size should not exceed 5MB each</li>
          <li>• Accepted formats: PDF, DOC, DOCX, JPG, PNG</li>
        </ul>
      </div>
    </div>
  );

  const renderStep5 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Application Status</h2>
        <p className="text-gray-500 mt-1">Review your application and pending verifications</p>
      </div>

      {!applicationSubmitted ? (
        <div className="max-w-lg mx-auto">
          {/* Summary */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
            <h3 className="font-semibold text-gray-800 mb-4">Application Summary</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Name</span>
                <span className="font-medium text-gray-800">{basicInfo.name || 'N/A'}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Specialization</span>
                <span className="font-medium text-gray-800 capitalize">
                  {basicInfo.specialization?.replace('-', ' ') || 'N/A'}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Assessment Score</span>
                <span className={`font-medium ${calculateScore() >= 60 ? 'text-green-600' : 'text-red-600'}`}>
                  {calculateScore()}%
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600">Deposit</span>
                <span className="font-medium text-green-600">$50.00 Paid ✓</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-gray-600">Documents</span>
                <span className="font-medium text-green-600">2 Uploaded ✓</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleSubmitApplication}
            className="w-full py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold text-lg transition-colors"
          >
            Submit Application
          </button>
        </div>
      ) : (
        <div className="max-w-lg mx-auto">
          {/* Success Message */}
          <div className="bg-gradient-to-br from-green-50 to-teal-50 rounded-xl p-8 text-center mb-6">
            <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center text-4xl text-white mx-auto mb-4">
              🎉
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Application Submitted!</h3>
            <p className="text-gray-600">
              Your coach application has been received. We will review your documents and get back to you within 3-5 business days.
            </p>
          </div>

          {/* Pending Items */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h3 className="font-semibold text-gray-800 mb-4">Pending Verifications</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg">
                <input
                  type="checkbox"
                  checked={false}
                  readOnly
                  className="w-5 h-5 rounded border-yellow-400"
                />
                <div>
                  <p className="font-medium text-yellow-800">Background Check</p>
                  <p className="text-sm text-yellow-600">Status: Pending</p>
                </div>
                <span className="ml-auto px-3 py-1 bg-yellow-200 text-yellow-800 text-xs rounded-full">
                  In Progress
                </span>
              </div>

              <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg">
                <input
                  type="checkbox"
                  checked={false}
                  readOnly
                  className="w-5 h-5 rounded border-yellow-400"
                />
                <div>
                  <p className="font-medium text-yellow-800">Interview</p>
                  <p className="text-sm text-yellow-600">Status: Pending</p>
                </div>
                <span className="ml-auto px-3 py-1 bg-yellow-200 text-yellow-800 text-xs rounded-full">
                  Scheduling
                </span>
              </div>
            </div>

            <div className="mt-6 p-4 bg-emerald-50 rounded-lg">
              <p className="text-sm text-emerald-700">
                <span className="font-medium">📧 What's next?</span><br />
                You will receive an email with interview scheduling details within 48 hours.
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate('/coach')}
            className="w-full mt-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl font-medium transition-colors"
          >
            Go to Coach Dashboard
          </button>
        </div>
      )}
    </div>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return renderStep1();
      case 2:
        return renderStep2();
      case 3:
        return renderStep3();
      case 4:
        return renderStep4();
      case 5:
        return renderStep5();
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-teal-50 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Coach Qualification Process</h1>
          <p className="text-gray-500 mt-2">Complete all steps to become a certified coach</p>
        </div>

        {/* Step Indicator */}
        {renderStepIndicator()}

        {/* Step Content */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          {renderCurrentStep()}

          {/* Navigation Buttons */}
          {currentStep < 5 && (
            <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
              <button
                onClick={prevStep}
                disabled={currentStep === 1}
                className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                  currentStep === 1
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                ← Previous
              </button>
              <button
                onClick={nextStep}
                disabled={!canProceed()}
                className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                  canProceed()
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                Next Step →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CoachQualification;
