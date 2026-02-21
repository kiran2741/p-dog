import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStudent } from '../../context/StudentContext';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { 
    credits, 
    upcomingLessons: contextLessons, 
    loading, 
    error,
    fetchUpcomingLessons,
    fetchCredits,
    clearError 
  } = useStudent();

  // Local state for fallback/mock data
  const [displayLessons, setDisplayLessons] = useState([
    {
      id: 1,
      title: 'Spanish Conversation Practice',
      coach: 'Maria Garcia',
      date: 'Feb 18, 2026',
      time: '10:00 AM',
      duration: '45 min',
      type: 'conversation',
    },
    {
      id: 2,
      title: 'French Grammar Basics',
      coach: 'Pierre Dubois',
      date: 'Feb 19, 2026',
      time: '2:00 PM',
      duration: '60 min',
      type: 'grammar',
    },
    {
      id: 3,
      title: 'Japanese Writing Workshop',
      coach: 'Yuki Tanaka',
      date: 'Feb 21, 2026',
      time: '9:00 AM',
      duration: '45 min',
      type: 'writing',
    },
  ]);

  // Use context lessons if available, otherwise use mock data
  const upcomingLessons = contextLessons.length > 0 ? contextLessons : displayLessons;
  const creditBalance = credits;

  // Fetch data on mount
  useEffect(() => {
    // Uncomment when backend is ready
    // fetchCredits();
    // fetchUpcomingLessons();
  }, []);

  const aiProgress = {
    overallLevel: 'Intermediate',
    skillsBreakdown: [
      { skill: 'Speaking', level: 65, trend: 'up' },
      { skill: 'Listening', level: 72, trend: 'up' },
      { skill: 'Reading', level: 80, trend: 'stable' },
      { skill: 'Writing', level: 58, trend: 'up' },
      { skill: 'Grammar', level: 70, trend: 'stable' },
      { skill: 'Vocabulary', level: 68, trend: 'up' },
    ],
    weeklyGoal: 5,
    weeklyCompleted: 3,
    streak: 12,
    totalXP: 4850,
  };

  const getLessonIcon = (type) => {
    const icons = {
      conversation: '💬',
      grammar: '📝',
      writing: '✍️',
      listening: '🎧',
      vocabulary: '📚',
    };
    return icons[type] || '📖';
  };

  const getTrendIcon = (trend) => {
    if (trend === 'up') return <span className="text-green-500">↑</span>;
    if (trend === 'down') return <span className="text-red-500">↓</span>;
    return <span className="text-gray-400">→</span>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Welcome back, Student! 👋</h1>
          <p className="text-gray-600 mt-1">Continue your professional development journey</p>
        </div>
        <Link
          to="/student/assessment"
          className="mt-4 md:mt-0 inline-flex items-center px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-lg font-medium hover:from-emerald-700 hover:to-emerald-800 transition-all shadow-lg hover:shadow-xl"
        >
          <span className="mr-2">📊</span>
          Free Language Assessment
        </Link>
      </div>

      {/* Top Widgets Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Credit Balance Widget */}
        <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold opacity-90">Credit Balance</h2>
            <span className="text-3xl">💰</span>
          </div>
          <p className="text-4xl font-bold mb-2">{creditBalance}</p>
          <p className="text-sm opacity-80">Credits available</p>
          <div className="mt-4 flex gap-2">
            <button className="flex-1 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition-colors">
              Buy Credits
            </button>
            <button className="flex-1 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition-colors">
              History
            </button>
          </div>
        </div>

        {/* Weekly Progress Widget */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Weekly Goal</h2>
            <span className="text-2xl">🎯</span>
          </div>
          <div className="flex items-center gap-4 mb-4">
            <div className="relative w-20 h-20">
              <svg className="w-20 h-20 transform -rotate-90">
                <circle
                  cx="40"
                  cy="40"
                  r="35"
                  stroke="#e5e7eb"
                  strokeWidth="6"
                  fill="none"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="35"
                  stroke="#10b981"
                  strokeWidth="6"
                  fill="none"
                  strokeDasharray={`${(aiProgress.weeklyCompleted / aiProgress.weeklyGoal) * 220} 220`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-bold text-gray-800">
                  {aiProgress.weeklyCompleted}/{aiProgress.weeklyGoal}
                </span>
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-600">Lessons this week</p>
              <p className="text-2xl font-bold text-emerald-600">{aiProgress.streak} day streak 🔥</p>
            </div>
          </div>
          <div className="bg-emerald-50 rounded-lg p-3">
            <p className="text-sm text-emerald-700">
              <span className="font-semibold">{aiProgress.totalXP} XP</span> earned total
            </p>
          </div>
        </div>

        {/* Quick Stats Widget */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Current Level</h2>
            <span className="text-2xl">🏆</span>
          </div>
          <div className="text-center mb-4">
            <span className="inline-block px-4 py-2 bg-emerald-100 text-emerald-800 rounded-full text-lg font-bold">
              {aiProgress.overallLevel}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-gray-50 rounded-lg p-2">
              <p className="text-lg font-bold text-gray-800">4</p>
              <p className="text-xs text-gray-500">Courses</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-2">
              <p className="text-lg font-bold text-gray-800">24</p>
              <p className="text-xs text-gray-500">Hours</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-2">
              <p className="text-lg font-bold text-gray-800">12</p>
              <p className="text-xs text-gray-500">Badges</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Lessons */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-800">📅 Upcoming Lessons</h2>
            <Link to="/student/schedule" className="text-emerald-600 hover:text-emerald-700 text-sm font-medium">
              View All →
            </Link>
          </div>
          <div className="space-y-4">
            {upcomingLessons.map((lesson) => (
              <div
                key={lesson.id}
                className="flex items-center gap-4 p-4 bg-gray-50 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
              >
                <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center text-2xl">
                  {getLessonIcon(lesson.type)}
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-800">{lesson.title}</h3>
                  <p className="text-sm text-gray-500">with {lesson.coach}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-800">{lesson.date}</p>
                  <p className="text-xs text-gray-500">{lesson.time} • {lesson.duration}</p>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors shadow-md">
            Book New Lesson
          </button>
        </div>

        {/* AI Learning Progress */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-800">🤖 AI Learning Progress</h2>
            <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
              AI-Powered
            </span>
          </div>
          <div className="space-y-4">
            {aiProgress.skillsBreakdown.map((item) => (
              <div key={item.skill}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">{item.skill}</span>
                  <span className="flex items-center gap-1 text-sm text-gray-600">
                    {item.level}% {getTrendIcon(item.trend)}
                  </span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500"
                    style={{ width: `${item.level}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
            <h3 className="font-medium text-gray-800 mb-2">💡 AI Recommendation</h3>
            <p className="text-sm text-gray-600">
              Focus on <span className="font-semibold text-purple-600">Writing</span> skills this week. 
              Book a writing workshop to improve faster!
            </p>
          </div>
        </div>
      </div>

      {/* Assessment CTA Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-xl shadow-lg p-8 text-white">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-4xl">
              📊
            </div>
            <div>
              <h2 className="text-2xl font-bold">Take Your Free Assessment</h2>
              <p className="text-white/80 mt-1">
                Get a personalized proficiency report and AI-powered learning recommendations
              </p>
            </div>
          </div>
          <Link
            to="/student/assessment"
            className="px-8 py-4 bg-white text-purple-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors whitespace-nowrap"
          >
            Start 30-Min Assessment
          </Link>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
