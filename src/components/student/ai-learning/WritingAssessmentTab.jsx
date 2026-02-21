import { useState } from 'react';

const WritingAssessmentTab = () => {
  const [essayText, setEssayText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const sampleEssays = [
    `Learning a new language is one of the most rewarding experiences a person can have. It opens doors to new cultures, opportunities, and ways of thinking. When I started learning Spanish two years ago, I had no idea how much it would change my life.

At first, the grammar rules seemed overwhelming. The verb conjugations, the gendered nouns, and the subjunctive mood were all completely foreign to me. However, with consistent practice and patience, I began to understand the patterns and logic behind the language.

The most enjoyable part of my language learning journey has been the conversations I've had with native speakers. Each interaction teaches me something new about the culture and helps me improve my pronunciation.`,
  ];

  const analyzeFeedback = {
    overallScore: 78,
    level: 'B2 - Upper Intermediate',
    grammar: {
      score: 82,
      strengths: [
        'Good use of past tense throughout the essay',
        'Correct subject-verb agreement in most sentences',
        'Proper use of articles (a, an, the)',
      ],
      improvements: [
        'Consider varying sentence structure to avoid repetition',
        'Review the use of commas in complex sentences',
        'The phrase "completely foreign to me" could be rephrased as "entirely new to me"',
      ],
      examples: [
        {
          original: 'The verb conjugations, the gendered nouns, and the subjunctive mood were all completely foreign to me.',
          suggestion: 'The verb conjugations, gendered nouns, and subjunctive mood were entirely new to me.',
          reason: 'Removing repeated articles improves flow; "entirely new" is more natural.',
        },
      ],
    },
    vocabulary: {
      score: 75,
      strengths: [
        'Good variety of vocabulary for describing experiences',
        'Appropriate use of academic language (e.g., "rewarding," "overwhelming")',
        'Effective use of transition words',
      ],
      improvements: [
        'Try using more sophisticated synonyms (e.g., "commenced" instead of "started")',
        'Include more idiomatic expressions to sound more natural',
        'Expand vocabulary related to emotions and feelings',
      ],
      suggestedWords: [
        { word: 'commenced', meaning: 'began or started', example: 'When I commenced my Spanish studies...' },
        { word: 'enriching', meaning: 'improving quality of life', example: 'It has been an enriching experience.' },
        { word: 'daunting', meaning: 'intimidating', example: 'The grammar rules seemed daunting at first.' },
      ],
    },
    style: {
      score: 76,
      strengths: [
        'Clear and logical organization of ideas',
        'Good use of personal anecdotes',
        'Engaging introduction that hooks the reader',
      ],
      improvements: [
        'Add a stronger conclusion that summarizes key points',
        'Consider using rhetorical questions to engage readers',
        'Vary paragraph lengths for better rhythm',
      ],
      tips: [
        'Start some sentences with adverbs (e.g., "Interestingly," "Surprisingly") for variety',
        'Use the "power of three" technique for impactful lists',
        'Consider ending with a thought-provoking statement or call to action',
      ],
    },
  };

  const handleAnalyze = async () => {
    if (!essayText.trim() || essayText.trim().split(/\s+/).length < 50) {
      alert('Please write at least 50 words for a meaningful analysis.');
      return;
    }

    setIsAnalyzing(true);
    setFeedback(null);

    // Simulate analysis delay
    await new Promise((resolve) => setTimeout(resolve, 3000));

    setFeedback(analyzeFeedback);
    setIsAnalyzing(false);
  };

  const loadSampleEssay = () => {
    setEssayText(sampleEssays[0]);
    setFeedback(null);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const wordCount = essayText.trim() ? essayText.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="bg-gradient-to-r from-green-50 to-teal-50 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-teal-500 rounded-full flex items-center justify-center text-white text-2xl">
            ✍️
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-800">Writing Assessment</h3>
            <p className="text-sm text-gray-600 mt-1">
              Submit your essay or writing sample and receive detailed AI feedback on grammar, 
              vocabulary, and writing style. Aim for at least 100 words for the best analysis.
            </p>
          </div>
        </div>
      </div>

      {/* Writing Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-gray-800">Your Essay</h4>
            <button
              onClick={loadSampleEssay}
              className="text-sm text-emerald-600 hover:text-emerald-700"
            >
              Load sample essay
            </button>
          </div>
          <textarea
            value={essayText}
            onChange={(e) => setEssayText(e.target.value)}
            placeholder="Write your essay here... Start by introducing your topic, develop your ideas in body paragraphs, and conclude with a summary of your main points."
            className="w-full h-80 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none resize-none"
          />
          <div className="flex items-center justify-between">
            <p className={`text-sm ${wordCount < 50 ? 'text-red-500' : 'text-gray-500'}`}>
              {wordCount} words {wordCount < 50 && '(minimum 50 required)'}
            </p>
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || wordCount < 50}
              className={`px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2 ${
                isAnalyzing || wordCount < 50
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Analyzing...
                </>
              ) : (
                <>
                  🔍 Analyze Writing
                </>
              )}
            </button>
          </div>
        </div>

        {/* Feedback Section */}
        <div>
          {!feedback && !isAnalyzing && (
            <div className="h-full flex items-center justify-center bg-gray-50 rounded-xl p-8">
              <div className="text-center">
                <div className="text-6xl mb-4">📝</div>
                <h4 className="font-semibold text-gray-700 mb-2">Ready to Analyze</h4>
                <p className="text-sm text-gray-500">
                  Write your essay and click "Analyze Writing" to receive detailed feedback
                </p>
              </div>
            </div>
          )}

          {isAnalyzing && (
            <div className="h-full flex items-center justify-center bg-gray-50 rounded-xl p-8">
              <div className="text-center">
                <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <h4 className="font-semibold text-gray-700 mb-2">Analyzing Your Writing...</h4>
                <p className="text-sm text-gray-500">
                  Our AI is reviewing grammar, vocabulary, and style
                </p>
              </div>
            </div>
          )}

          {feedback && (
            <div className="space-y-4">
              {/* Overall Score */}
              <div className="bg-white border border-gray-200 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold text-gray-800">Overall Assessment</h4>
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-sm rounded-full">
                    {feedback.level}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center ${getScoreBgColor(feedback.overallScore)}`}>
                    <span className={`text-2xl font-bold ${getScoreColor(feedback.overallScore)}`}>
                      {feedback.overallScore}
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="grid grid-cols-3 gap-2">
                      <div className="text-center p-2 bg-gray-50 rounded-lg">
                        <p className={`text-lg font-bold ${getScoreColor(feedback.grammar.score)}`}>
                          {feedback.grammar.score}
                        </p>
                        <p className="text-xs text-gray-500">Grammar</p>
                      </div>
                      <div className="text-center p-2 bg-gray-50 rounded-lg">
                        <p className={`text-lg font-bold ${getScoreColor(feedback.vocabulary.score)}`}>
                          {feedback.vocabulary.score}
                        </p>
                        <p className="text-xs text-gray-500">Vocabulary</p>
                      </div>
                      <div className="text-center p-2 bg-gray-50 rounded-lg">
                        <p className={`text-lg font-bold ${getScoreColor(feedback.style.score)}`}>
                          {feedback.style.score}
                        </p>
                        <p className="text-xs text-gray-500">Style</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Detailed Feedback Sections */}
      {feedback && (
        <div className="space-y-6">
          {/* Grammar Feedback */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="bg-emerald-50 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">📝</span>
                <h4 className="font-semibold text-gray-800">Grammar Analysis</h4>
              </div>
              <span className={`text-lg font-bold ${getScoreColor(feedback.grammar.score)}`}>
                {feedback.grammar.score}/100
              </span>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <h5 className="text-sm font-semibold text-green-700 mb-2">✓ Strengths</h5>
                <ul className="space-y-1">
                  {feedback.grammar.strengths.map((item, i) => (
                    <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h5 className="text-sm font-semibold text-amber-700 mb-2">→ Areas for Improvement</h5>
                <ul className="space-y-1">
                  {feedback.grammar.improvements.map((item, i) => (
                    <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                      <span className="text-amber-500 mt-0.5">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              {feedback.grammar.examples.length > 0 && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h5 className="text-sm font-semibold text-gray-700 mb-2">💡 Example Correction</h5>
                  {feedback.grammar.examples.map((ex, i) => (
                    <div key={i} className="text-sm">
                      <p className="text-red-600 line-through">{ex.original}</p>
                      <p className="text-green-600 mt-1">{ex.suggestion}</p>
                      <p className="text-gray-500 text-xs mt-1">{ex.reason}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Vocabulary Feedback */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="bg-purple-50 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">📚</span>
                <h4 className="font-semibold text-gray-800">Vocabulary Analysis</h4>
              </div>
              <span className={`text-lg font-bold ${getScoreColor(feedback.vocabulary.score)}`}>
                {feedback.vocabulary.score}/100
              </span>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <h5 className="text-sm font-semibold text-green-700 mb-2">✓ Strengths</h5>
                <ul className="space-y-1">
                  {feedback.vocabulary.strengths.map((item, i) => (
                    <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h5 className="text-sm font-semibold text-amber-700 mb-2">→ Areas for Improvement</h5>
                <ul className="space-y-1">
                  {feedback.vocabulary.improvements.map((item, i) => (
                    <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                      <span className="text-amber-500 mt-0.5">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-purple-50 rounded-lg p-4">
                <h5 className="text-sm font-semibold text-purple-700 mb-3">📖 Suggested Vocabulary</h5>
                <div className="space-y-2">
                  {feedback.vocabulary.suggestedWords.map((word, i) => (
                    <div key={i} className="bg-white rounded p-3">
                      <p className="font-medium text-purple-700">{word.word}</p>
                      <p className="text-xs text-gray-500">{word.meaning}</p>
                      <p className="text-sm text-gray-600 italic mt-1">"{word.example}"</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Style Feedback */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="bg-teal-50 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🎨</span>
                <h4 className="font-semibold text-gray-800">Style Analysis</h4>
              </div>
              <span className={`text-lg font-bold ${getScoreColor(feedback.style.score)}`}>
                {feedback.style.score}/100
              </span>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <h5 className="text-sm font-semibold text-green-700 mb-2">✓ Strengths</h5>
                <ul className="space-y-1">
                  {feedback.style.strengths.map((item, i) => (
                    <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h5 className="text-sm font-semibold text-amber-700 mb-2">→ Areas for Improvement</h5>
                <ul className="space-y-1">
                  {feedback.style.improvements.map((item, i) => (
                    <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                      <span className="text-amber-500 mt-0.5">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-teal-50 rounded-lg p-4">
                <h5 className="text-sm font-semibold text-teal-700 mb-2">💡 Writing Tips</h5>
                <ul className="space-y-1">
                  {feedback.style.tips.map((tip, i) => (
                    <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                      <span className="text-teal-500">→</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WritingAssessmentTab;
