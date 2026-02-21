import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStudent } from '../../context/StudentContext';

// Assessment Questions Data
const assessmentData = {
  grammar: [
    {
      id: 'g1',
      question: 'Choose the correct form: "She ___ to the store yesterday."',
      options: ['go', 'goes', 'went', 'going'],
      correct: 2,
    },
    {
      id: 'g2',
      question: 'Which sentence is grammatically correct?',
      options: [
        'Me and him went to the party.',
        'He and I went to the party.',
        'Him and me went to the party.',
        'I and he went to the party.',
      ],
      correct: 1,
    },
    {
      id: 'g3',
      question: 'Select the correct verb: "Neither the teacher nor the students ___ present."',
      options: ['was', 'were', 'is', 'has been'],
      correct: 1,
    },
    {
      id: 'g4',
      question: 'Which word correctly completes the sentence: "If I ___ you, I would apologize."',
      options: ['am', 'was', 'were', 'be'],
      correct: 2,
    },
    {
      id: 'g5',
      question: 'Choose the correct relative pronoun: "The book ___ I read was fascinating."',
      options: ['who', 'whom', 'which', 'whose'],
      correct: 2,
    },
    {
      id: 'g6',
      question: 'Identify the correct sentence:',
      options: [
        'She has been working here since five years.',
        'She has been working here for five years.',
        'She is working here since five years.',
        'She works here for five years.',
      ],
      correct: 1,
    },
    {
      id: 'g7',
      question: '"By this time tomorrow, I ___ my exam."',
      options: ['finish', 'will finish', 'will have finished', 'am finishing'],
      correct: 2,
    },
    {
      id: 'g8',
      question: 'Which is the correct passive form: "Someone stole my wallet."',
      options: [
        'My wallet is stolen.',
        'My wallet was stolen.',
        'My wallet has stolen.',
        'My wallet were stolen.',
      ],
      correct: 1,
    },
    {
      id: 'g9',
      question: 'Select the correct article: "___ university is a place of learning."',
      options: ['A', 'An', 'The', 'No article'],
      correct: 0,
    },
    {
      id: 'g10',
      question: 'Which sentence uses the subjunctive mood correctly?',
      options: [
        'I suggest that he goes home.',
        'I suggest that he go home.',
        'I suggest that he went home.',
        'I suggest that he is going home.',
      ],
      correct: 1,
    },
  ],
  vocabulary: [
    {
      id: 'v1',
      question: 'What is the synonym of "ubiquitous"?',
      options: ['Rare', 'Omnipresent', 'Unique', 'Obscure'],
      correct: 1,
    },
    {
      id: 'v2',
      question: '"Ephemeral" means:',
      options: ['Lasting forever', 'Short-lived', 'Spiritual', 'Heavenly'],
      correct: 1,
    },
    {
      id: 'v3',
      question: 'Choose the antonym of "benevolent":',
      options: ['Kind', 'Generous', 'Malevolent', 'Charitable'],
      correct: 2,
    },
    {
      id: 'v4',
      question: 'What does "pragmatic" mean?',
      options: ['Idealistic', 'Practical', 'Dramatic', 'Automatic'],
      correct: 1,
    },
    {
      id: 'v5',
      question: '"Ameliorate" means to:',
      options: ['Make worse', 'Make better', 'Analyze', 'Celebrate'],
      correct: 1,
    },
    {
      id: 'v6',
      question: 'A "gregarious" person is:',
      options: ['Shy and reserved', 'Sociable and outgoing', 'Angry and hostile', 'Sad and depressed'],
      correct: 1,
    },
    {
      id: 'v7',
      question: 'What is the meaning of "cacophony"?',
      options: ['Beautiful music', 'Harsh, discordant sounds', 'A type of dance', 'Perfect harmony'],
      correct: 1,
    },
    {
      id: 'v8',
      question: '"Sycophant" refers to:',
      options: ['A large elephant', 'A flatterer', 'A musical instrument', 'A type of plant'],
      correct: 1,
    },
    {
      id: 'v9',
      question: 'The word "verbose" describes someone who is:',
      options: ['Concise', 'Wordy', 'Silent', 'Angry'],
      correct: 1,
    },
    {
      id: 'v10',
      question: '"Perfunctory" means:',
      options: ['Done with great care', 'Done carelessly or superficially', 'Perfect in every way', 'Related to perfume'],
      correct: 1,
    },
  ],
  listening: [
    {
      id: 'l1',
      type: 'scenario',
      scenario: '🎧 Audio: "The flight to New York has been delayed by two hours due to weather conditions."',
      question: 'What caused the flight delay?',
      options: ['Technical issues', 'Weather conditions', 'Staff shortage', 'Security check'],
      correct: 1,
    },
    {
      id: 'l2',
      type: 'scenario',
      scenario: '🎧 Audio: "Please remember to submit your reports by Friday at 5 PM. Late submissions will not be accepted."',
      question: 'What is the deadline mentioned?',
      options: ['Thursday 5 PM', 'Friday 5 PM', 'Friday 12 PM', 'Monday 5 PM'],
      correct: 1,
    },
    {
      id: 'l3',
      type: 'scenario',
      scenario: '🎧 Audio: "The museum is open from 9 AM to 6 PM on weekdays, and from 10 AM to 8 PM on weekends."',
      question: 'When does the museum close on Saturday?',
      options: ['6 PM', '8 PM', '9 PM', '10 PM'],
      correct: 1,
    },
    {
      id: 'l4',
      type: 'scenario',
      scenario: '🎧 Audio: "For reservations, press 1. For customer support, press 2. To speak with an operator, please hold."',
      question: 'What should you press for customer support?',
      options: ['1', '2', '3', 'Hold'],
      correct: 1,
    },
    {
      id: 'l5',
      type: 'scenario',
      scenario: '🎧 Audio: "The temperature tomorrow will be around 25 degrees Celsius with a slight chance of rain in the afternoon."',
      question: 'What is the expected temperature?',
      options: ['20°C', '22°C', '25°C', '28°C'],
      correct: 2,
    },
    {
      id: 'l6',
      type: 'scenario',
      scenario: '🎧 Audio: "Dr. Smith\'s office hours are Monday and Wednesday from 2 PM to 4 PM."',
      question: 'On which days can you visit Dr. Smith?',
      options: ['Monday and Tuesday', 'Monday and Wednesday', 'Tuesday and Thursday', 'Wednesday and Friday'],
      correct: 1,
    },
    {
      id: 'l7',
      type: 'scenario',
      scenario: '🎧 Audio: "The train on platform 3 will depart in 10 minutes. Please have your tickets ready."',
      question: 'From which platform will the train depart?',
      options: ['Platform 1', 'Platform 2', 'Platform 3', 'Platform 4'],
      correct: 2,
    },
    {
      id: 'l8',
      type: 'scenario',
      scenario: '🎧 Audio: "Our special offer includes a 20% discount on all items purchased before noon."',
      question: 'What is the discount percentage?',
      options: ['10%', '15%', '20%', '25%'],
      correct: 2,
    },
    {
      id: 'l9',
      type: 'scenario',
      scenario: '🎧 Audio: "The conference will be held in the main auditorium on the third floor."',
      question: 'Where is the conference being held?',
      options: ['First floor lobby', 'Second floor meeting room', 'Third floor auditorium', 'Fourth floor hall'],
      correct: 2,
    },
    {
      id: 'l10',
      type: 'scenario',
      scenario: '🎧 Audio: "To enroll in the course, you need to fill out the registration form and pay a fee of $50."',
      question: 'What is the registration fee?',
      options: ['$30', '$40', '$50', '$60'],
      correct: 2,
    },
  ],
};

const sections = [
  { id: 'grammar', name: 'Grammar', icon: '📝', color: 'blue' },
  { id: 'vocabulary', name: 'Vocabulary', icon: '📚', color: 'purple' },
  { id: 'listening', name: 'Listening', icon: '🎧', color: 'green' },
];

const TOTAL_TIME = 30 * 60; // 30 minutes in seconds

const Assessment = () => {
  const navigate = useNavigate();
  const { handleSubmitAssessment, loading: studentLoading } = useStudent();
  
  const [currentSection, setCurrentSection] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(TOTAL_TIME);
  const [isStarted, setIsStarted] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiResult, setApiResult] = useState(null);

  // Timer
  useEffect(() => {
    if (!isStarted || isCompleted) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isStarted, isCompleted]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getCurrentSectionData = () => {
    return sections[currentSection];
  };

  const getCurrentQuestions = () => {
    const sectionId = sections[currentSection].id;
    return assessmentData[sectionId];
  };

  const handleAnswer = (questionId, answerIndex) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answerIndex,
    }));
  };

  const handleNext = () => {
    const questions = getCurrentQuestions();
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else if (currentSection < sections.length - 1) {
      setCurrentSection(currentSection + 1);
      setCurrentQuestion(0);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    } else if (currentSection > 0) {
      setCurrentSection(currentSection - 1);
      const prevQuestions = assessmentData[sections[currentSection - 1].id];
      setCurrentQuestion(prevQuestions.length - 1);
    }
  };

  const handleComplete = useCallback(async () => {
    setIsCompleted(true);
    setIsSubmitting(true);
    
    // Calculate local results
    const results = {};
    let totalCorrect = 0;
    let totalQuestions = 0;

    sections.forEach((section) => {
      const questions = assessmentData[section.id];
      let correct = 0;
      questions.forEach((q) => {
        if (answers[q.id] === q.correct) {
          correct++;
        }
      });
      results[section.id] = {
        correct,
        total: questions.length,
        percentage: Math.round((correct / questions.length) * 100),
      };
      totalCorrect += correct;
      totalQuestions += questions.length;
    });

    const overallPercentage = Math.round((totalCorrect / totalQuestions) * 100);
    
    // Prepare assessment data for API
    const assessmentPayload = {
      language: 'English',
      assessmentType: 'Placement',
      score: overallPercentage,
      breakdown: {
        grammar: {
          score: results.grammar?.percentage || 0,
          correctAnswers: results.grammar?.correct || 0,
          totalQuestions: results.grammar?.total || 0,
          timeSpent: Math.floor((TOTAL_TIME - timeRemaining) / 3),
        },
        vocabulary: {
          score: results.vocabulary?.percentage || 0,
          correctAnswers: results.vocabulary?.correct || 0,
          totalQuestions: results.vocabulary?.total || 0,
          timeSpent: Math.floor((TOTAL_TIME - timeRemaining) / 3),
        },
        listening: {
          score: results.listening?.percentage || 0,
          correctAnswers: results.listening?.correct || 0,
          totalQuestions: results.listening?.total || 0,
          timeSpent: Math.floor((TOTAL_TIME - timeRemaining) / 3),
        },
      },
      totalTimeSpent: TOTAL_TIME - timeRemaining,
      questionsAttempted: Object.keys(answers).length,
      totalQuestions: totalQuestions,
      answers: answers,
    };
    
    try {
      // Submit to API
      const result = await handleSubmitAssessment(assessmentPayload);
      
      if (result.success) {
        setApiResult(result.data);
        console.log('Assessment submitted successfully:', result.data);
      } else {
        console.error('Assessment submission failed:', result.message);
        // Still show local results even if API fails
      }
    } catch (error) {
      console.error('Error submitting assessment:', error);
      // Still show local results even if API fails
    } finally {
      setIsSubmitting(false);
      setShowReport(true);
    }
  }, [answers, timeRemaining, handleSubmitAssessment]);

  const calculateResults = () => {
    const results = {};
    let totalCorrect = 0;
    let totalQuestions = 0;

    sections.forEach((section) => {
      const questions = assessmentData[section.id];
      let correct = 0;
      questions.forEach((q) => {
        if (answers[q.id] === q.correct) {
          correct++;
        }
      });
      results[section.id] = {
        correct,
        total: questions.length,
        percentage: Math.round((correct / questions.length) * 100),
      };
      totalCorrect += correct;
      totalQuestions += questions.length;
    });

    results.overall = {
      correct: totalCorrect,
      total: totalQuestions,
      percentage: Math.round((totalCorrect / totalQuestions) * 100),
    };

    return results;
  };

  const getProficiencyLevel = (percentage) => {
    if (percentage >= 90) return { level: 'C2', name: 'Mastery', color: 'text-purple-600', bg: 'bg-purple-100' };
    if (percentage >= 80) return { level: 'C1', name: 'Advanced', color: 'text-emerald-600', bg: 'bg-emerald-100' };
    if (percentage >= 70) return { level: 'B2', name: 'Upper-Intermediate', color: 'text-green-600', bg: 'bg-green-100' };
    if (percentage >= 60) return { level: 'B1', name: 'Intermediate', color: 'text-yellow-600', bg: 'bg-yellow-100' };
    if (percentage >= 50) return { level: 'A2', name: 'Elementary', color: 'text-orange-600', bg: 'bg-orange-100' };
    return { level: 'A1', name: 'Beginner', color: 'text-red-600', bg: 'bg-red-100' };
  };

  const getTotalAnswered = () => {
    return Object.keys(answers).length;
  };

  const getTotalQuestions = () => {
    return sections.reduce((acc, section) => acc + assessmentData[section.id].length, 0);
  };

  // Start Screen
  if (!isStarted) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-4xl">📊</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Free Language Assessment</h1>
            <p className="text-gray-600">Discover your proficiency level with our comprehensive test</p>
          </div>

          <div className="bg-emerald-50 rounded-xl p-6 mb-6">
            <h2 className="font-semibold text-emerald-800 mb-4">Assessment Overview</h2>
            <div className="grid grid-cols-3 gap-4">
              {sections.map((section) => (
                <div key={section.id} className="text-center">
                  <div className="text-3xl mb-2">{section.icon}</div>
                  <p className="font-medium text-gray-800">{section.name}</p>
                  <p className="text-sm text-gray-500">10 questions</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 mb-8">
            <div className="flex items-center gap-3 text-gray-700">
              <span className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">⏱️</span>
              <span>30 minutes to complete</span>
            </div>
            <div className="flex items-center gap-3 text-gray-700">
              <span className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">📝</span>
              <span>30 questions total</span>
            </div>
            <div className="flex items-center gap-3 text-gray-700">
              <span className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">📈</span>
              <span>Get instant proficiency report</span>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-amber-800">
              <strong>Note:</strong> Once you start, the timer cannot be paused. Make sure you have 30 minutes of uninterrupted time.
            </p>
          </div>

          <button
            onClick={() => setIsStarted(true)}
            className="w-full py-4 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-xl font-semibold text-lg transition-all shadow-md"
          >
            Start Assessment
          </button>
        </div>
      </div>
    );
  }

  // Report Screen
  if (showReport) {
    const results = calculateResults();
    const proficiency = getProficiencyLevel(results.overall.percentage);
    const timeTaken = TOTAL_TIME - timeRemaining;

    return (
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 p-8 text-white text-center">
            <h1 className="text-3xl font-bold mb-2">Proficiency Report</h1>
            <p className="opacity-80">Assessment completed in {formatTime(timeTaken)}</p>
          </div>

          {/* Main Score */}
          <div className="p-8">
            <div className="text-center mb-8">
              <div className={`inline-flex items-center justify-center w-32 h-32 rounded-full ${proficiency.bg} mb-4`}>
                <div className="text-center">
                  <p className={`text-4xl font-bold ${proficiency.color}`}>{proficiency.level}</p>
                  <p className={`text-sm ${proficiency.color}`}>{proficiency.name}</p>
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-800">
                {results.overall.correct}/{results.overall.total} correct ({results.overall.percentage}%)
              </p>
            </div>

            {/* Section Breakdown */}
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Section Breakdown</h2>
            <div className="space-y-4 mb-8">
              {sections.map((section) => {
                const sectionResult = results[section.id];
                const sectionProficiency = getProficiencyLevel(sectionResult.percentage);
                return (
                  <div key={section.id} className="bg-gray-50 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{section.icon}</span>
                        <span className="font-medium text-gray-800">{section.name}</span>
                      </div>
                      <div className="text-right">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${sectionProficiency.bg} ${sectionProficiency.color}`}>
                          {sectionProficiency.level}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            section.color === 'blue'
                              ? 'bg-emerald-500'
                              : section.color === 'purple'
                              ? 'bg-teal-500'
                              : 'bg-green-500'
                          }`}
                          style={{ width: `${sectionResult.percentage}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-600 w-24 text-right">
                        {sectionResult.correct}/{sectionResult.total} ({sectionResult.percentage}%)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* AI Recommendations */}
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-6 mb-8">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <span>🤖</span> AI-Powered Recommendations
              </h3>
              <div className="space-y-3">
                {results.grammar.percentage < 70 && (
                  <div className="flex items-start gap-3">
                    <span className="text-emerald-500">📝</span>
                    <p className="text-sm text-gray-700">
                      Focus on <strong>grammar fundamentals</strong>. We recommend starting with tense usage and sentence structure courses.
                    </p>
                  </div>
                )}
                {results.vocabulary.percentage < 70 && (
                  <div className="flex items-start gap-3">
                    <span className="text-teal-500">📚</span>
                    <p className="text-sm text-gray-700">
                      Expand your <strong>vocabulary</strong> by practicing with flashcards and contextual learning exercises.
                    </p>
                  </div>
                )}
                {results.listening.percentage < 70 && (
                  <div className="flex items-start gap-3">
                    <span className="text-green-500">🎧</span>
                    <p className="text-sm text-gray-700">
                      Improve your <strong>listening skills</strong> through podcasts, audio lessons, and conversation practice.
                    </p>
                  </div>
                )}
                {results.overall.percentage >= 70 && (
                  <div className="flex items-start gap-3">
                    <span className="text-amber-500">⭐</span>
                    <p className="text-sm text-gray-700">
                      Great job! Continue challenging yourself with advanced materials and native speaker conversations.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={() => navigate('/student')}
                className="flex-1 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg font-medium transition-colors"
              >
                Back to Dashboard
              </button>
              <button
                onClick={() => navigate('/student/courses')}
                className="flex-1 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-lg font-medium transition-colors shadow-md"
              >
                Browse Recommended Courses
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Assessment Screen
  const sectionData = getCurrentSectionData();
  const questions = getCurrentQuestions();
  const question = questions[currentQuestion];
  const progress = ((currentSection * 10 + currentQuestion + 1) / getTotalQuestions()) * 100;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Timer Bar */}
      <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-2xl">{sectionData.icon}</span>
            <div>
              <p className="font-semibold text-gray-800">{sectionData.name}</p>
              <p className="text-sm text-gray-500">
                Question {currentQuestion + 1} of {questions.length}
              </p>
            </div>
          </div>
          <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
            timeRemaining < 300 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
          }`}>
            <span>⏱️</span>
            <span className="font-mono font-bold text-lg">{formatTime(timeRemaining)}</span>
          </div>
        </div>
        {/* Progress Bar */}
        <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-xs text-gray-500">
          <span>{getTotalAnswered()} answered</span>
          <span>{getTotalQuestions()} total</span>
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-xl shadow-lg p-8">
        {/* Listening Scenario */}
        {question.scenario && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xl">🎧</span>
              </div>
              <div>
                <p className="text-sm font-medium text-green-800">Audio Transcript</p>
                <p className="text-green-700 italic">{question.scenario.replace('🎧 Audio: ', '')}</p>
              </div>
            </div>
          </div>
        )}

        {/* Question */}
        <h2 className="text-xl font-semibold text-gray-800 mb-6">{question.question}</h2>

        {/* Options */}
        <div className="space-y-3 mb-8">
          {question.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswer(question.id, index)}
              className={`w-full p-4 text-left rounded-xl border-2 transition-all ${
                answers[question.id] === index
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    answers[question.id] === index
                      ? 'bg-emerald-500 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {String.fromCharCode(65 + index)}
                </span>
                <span>{option}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Navigation */}
        <div className="flex justify-between">
          <button
            onClick={handlePrevious}
            disabled={currentSection === 0 && currentQuestion === 0}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              currentSection === 0 && currentQuestion === 0
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            ← Previous
          </button>
          <button
            onClick={handleNext}
            className="px-8 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-lg font-medium transition-all shadow-md"
          >
            {currentSection === sections.length - 1 && currentQuestion === questions.length - 1
              ? 'Complete Assessment'
              : 'Next →'}
          </button>
        </div>
      </div>

      {/* Section Navigation */}
      <div className="mt-6 bg-white rounded-xl shadow-lg p-4">
        <div className="flex items-center justify-center gap-4">
          {sections.map((section, index) => {
            const sectionQuestions = assessmentData[section.id];
            const answeredInSection = sectionQuestions.filter((q) => answers[q.id] !== undefined).length;
            return (
              <div
                key={section.id}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                  currentSection === index
                    ? 'bg-emerald-100 text-emerald-700'
                    : answeredInSection === sectionQuestions.length
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                <span>{section.icon}</span>
                <span className="text-sm font-medium">{section.name}</span>
                <span className="text-xs">
                  ({answeredInSection}/{sectionQuestions.length})
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Assessment;
