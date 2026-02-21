import { useState } from 'react';

// Generate calendar days for current month
const generateCalendarDays = (year, month) => {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDay = firstDay.getDay();
  
  const days = [];
  
  // Add empty slots for days before the 1st
  for (let i = 0; i < startingDay; i++) {
    days.push(null);
  }
  
  // Add days of the month
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }
  
  return days;
};

const timeSlots = [
  '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', 
  '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'
];

const upcomingSessions = [
  {
    id: 1,
    student: 'Emma Watson',
    avatar: '👩',
    topic: 'Business English - Interview Prep',
    date: 'Today',
    time: '10:00 AM',
    duration: '60 min',
    status: 'starting-soon',
  },
  {
    id: 2,
    student: 'James Chen',
    avatar: '👨',
    topic: 'IELTS Speaking Practice',
    date: 'Today',
    time: '2:00 PM',
    duration: '45 min',
    status: 'upcoming',
  },
  {
    id: 3,
    student: 'Maria Garcia',
    avatar: '👩',
    topic: 'Conversation Practice - Travel',
    date: 'Today',
    time: '4:30 PM',
    duration: '30 min',
    status: 'upcoming',
  },
  {
    id: 4,
    student: 'Ahmed Hassan',
    avatar: '👨',
    topic: 'Grammar Fundamentals',
    date: 'Tomorrow',
    time: '9:00 AM',
    duration: '60 min',
    status: 'scheduled',
  },
  {
    id: 5,
    student: 'Sophie Miller',
    avatar: '👩',
    topic: 'Academic Writing',
    date: 'Tomorrow',
    time: '11:00 AM',
    duration: '60 min',
    status: 'scheduled',
  },
];

const payoutHistory = [
  { id: 1, date: 'Feb 15, 2026', amount: 850.00, status: 'completed', sessions: 17 },
  { id: 2, date: 'Feb 1, 2026', amount: 1120.00, status: 'completed', sessions: 22 },
  { id: 3, date: 'Jan 15, 2026', amount: 975.00, status: 'completed', sessions: 19 },
  { id: 4, date: 'Jan 1, 2026', amount: 1250.00, status: 'completed', sessions: 25 },
];

const earningsData = [
  { month: 'Sep', amount: 2100 },
  { month: 'Oct', amount: 2450 },
  { month: 'Nov', amount: 2800 },
  { month: 'Dec', amount: 3200 },
  { month: 'Jan', amount: 3100 },
  { month: 'Feb', amount: 1970 },
];

const CoachDashboard = () => {
  const [currentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(currentDate.getDate());
  const [availability, setAvailability] = useState({});
  const [activeTab, setActiveTab] = useState('availability');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const calendarDays = generateCalendarDays(year, month);
  const monthName = currentDate.toLocaleString('default', { month: 'long' });

  const toggleSlot = (day, time) => {
    const key = `${year}-${month}-${day}-${time}`;
    setAvailability((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const isSlotAvailable = (day, time) => {
    const key = `${year}-${month}-${day}-${time}`;
    return availability[key] || false;
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'starting-soon':
        return (
          <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full animate-pulse">
            Starting Soon
          </span>
        );
      case 'upcoming':
        return (
          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
            Upcoming
          </span>
        );
      case 'scheduled':
        return (
          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
            Scheduled
          </span>
        );
      default:
        return null;
    }
  };

  const maxEarning = Math.max(...earningsData.map((d) => d.amount));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-green-800">Coach Dashboard</h1>
          <p className="text-gray-500 mt-1">Manage your availability and sessions</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-gray-500">Today's Date</p>
            <p className="font-semibold text-gray-800">
              {currentDate.toLocaleDateString('en-US', { 
                weekday: 'long', 
                month: 'short', 
                day: 'numeric' 
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Students</p>
              <p className="text-2xl font-bold text-gray-800">28</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-2xl">
              👥
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Sessions Today</p>
              <p className="text-2xl font-bold text-gray-800">5</p>
            </div>
            <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-2xl">
              📅
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">This Month</p>
              <p className="text-2xl font-bold text-green-600">$1,970</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-2xl">
              💰
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Rating</p>
              <p className="text-2xl font-bold text-yellow-600">4.9 ⭐</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center text-2xl">
              🏆
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('availability')}
            className={`flex-1 py-4 px-6 text-sm font-medium transition-colors ${
              activeTab === 'availability'
                ? 'text-green-600 border-b-2 border-green-600 bg-green-50'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            📅 Availability Setter
          </button>
          <button
            onClick={() => setActiveTab('sessions')}
            className={`flex-1 py-4 px-6 text-sm font-medium transition-colors ${
              activeTab === 'sessions'
                ? 'text-green-600 border-b-2 border-green-600 bg-green-50'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            🎥 Upcoming Sessions
          </button>
          <button
            onClick={() => setActiveTab('earnings')}
            className={`flex-1 py-4 px-6 text-sm font-medium transition-colors ${
              activeTab === 'earnings'
                ? 'text-green-600 border-b-2 border-green-600 bg-green-50'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            💵 Earnings
          </button>
        </div>

        <div className="p-6">
          {/* Availability Tab */}
          {activeTab === 'availability' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-800">
                  {monthName} {year}
                </h2>
                <p className="text-sm text-gray-500">
                  Click on time slots to toggle availability
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Calendar */}
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="grid grid-cols-7 gap-1 mb-2">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                      <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
                        {day}
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {calendarDays.map((day, index) => (
                      <button
                        key={index}
                        onClick={() => day && setSelectedDate(day)}
                        disabled={!day || day < currentDate.getDate()}
                        className={`aspect-square rounded-lg text-sm font-medium transition-all ${
                          !day
                            ? 'invisible'
                            : day === selectedDate
                            ? 'bg-green-600 text-white'
                            : day < currentDate.getDate()
                            ? 'text-gray-300 cursor-not-allowed'
                            : 'hover:bg-green-100 text-gray-700'
                        }`}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Time Slots */}
                <div>
                  <h3 className="font-medium text-gray-700 mb-3">
                    Available slots for {monthName} {selectedDate}
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    {timeSlots.map((time) => (
                      <button
                        key={time}
                        onClick={() => toggleSlot(selectedDate, time)}
                        className={`py-3 px-4 rounded-lg text-sm font-medium transition-all ${
                          isSlotAvailable(selectedDate, time)
                            ? 'bg-green-500 text-white hover:bg-green-600'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {time}
                        {isSlotAvailable(selectedDate, time) && (
                          <span className="ml-1">✓</span>
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-green-500 rounded" />
                      <span className="text-gray-600">Available</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-gray-100 rounded border border-gray-300" />
                      <span className="text-gray-600">Unavailable</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Save Button */}
              <div className="flex justify-end">
                <button className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors">
                  Save Availability
                </button>
              </div>
            </div>
          )}

          {/* Sessions Tab */}
          {activeTab === 'sessions' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-800">Upcoming Sessions</h2>
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                  {upcomingSessions.length} sessions
                </span>
              </div>

              <div className="space-y-3">
                {upcomingSessions.map((session) => (
                  <div
                    key={session.id}
                    className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                      session.status === 'starting-soon'
                        ? 'border-red-200 bg-red-50'
                        : 'border-gray-200 hover:border-green-200 hover:bg-green-50'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-teal-500 rounded-full flex items-center justify-center text-2xl text-white">
                        {session.avatar}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">{session.student}</h3>
                        <p className="text-sm text-gray-500">{session.topic}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="font-medium text-gray-800">{session.date}</p>
                        <p className="text-sm text-gray-500">
                          {session.time} • {session.duration}
                        </p>
                      </div>
                      {getStatusBadge(session.status)}
                      <button
                        className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                          session.status === 'starting-soon'
                            ? 'bg-green-600 hover:bg-green-700 text-white animate-pulse'
                            : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                        }`}
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
                        </svg>
                        Join Video Room
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-center pt-4">
                <button className="text-green-600 hover:text-green-700 font-medium">
                  View All Sessions →
                </button>
              </div>
            </div>
          )}

          {/* Earnings Tab */}
          {activeTab === 'earnings' && (
            <div className="space-y-6">
              {/* Earnings Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-green-500 to-teal-600 rounded-xl p-6 text-white">
                  <p className="text-green-100 text-sm">Total Earnings</p>
                  <p className="text-4xl font-bold mt-1">$15,720</p>
                  <p className="text-green-200 text-sm mt-2">All time</p>
                </div>
                <div className="bg-white border border-gray-200 rounded-xl p-6">
                  <p className="text-gray-500 text-sm">This Month</p>
                  <p className="text-3xl font-bold text-gray-800 mt-1">$1,970</p>
                  <p className="text-green-600 text-sm mt-2">↑ 12% from last month</p>
                </div>
                <div className="bg-white border border-gray-200 rounded-xl p-6">
                  <p className="text-gray-500 text-sm">Pending Payout</p>
                  <p className="text-3xl font-bold text-gray-800 mt-1">$850</p>
                  <p className="text-gray-500 text-sm mt-2">Next payout: Feb 28</p>
                </div>
              </div>

              {/* Earnings Chart */}
              <div className="bg-white border border-gray-200 rounded-xl p-6">
                <h3 className="font-semibold text-gray-800 mb-4">Earnings Overview</h3>
                <div className="h-64 flex items-end justify-between gap-4">
                  {earningsData.map((data, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div className="w-full flex flex-col items-center">
                        <span className="text-sm font-medium text-gray-700 mb-2">
                          ${(data.amount / 1000).toFixed(1)}k
                        </span>
                        <div
                          className={`w-full rounded-t-lg transition-all ${
                            index === earningsData.length - 1
                              ? 'bg-gradient-to-t from-green-500 to-green-400'
                              : 'bg-gradient-to-t from-gray-300 to-gray-200'
                          }`}
                          style={{
                            height: `${(data.amount / maxEarning) * 180}px`,
                          }}
                        />
                      </div>
                      <span className="text-xs text-gray-500 mt-2">{data.month}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payout History */}
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                  <h3 className="font-semibold text-gray-800">Payout History</h3>
                </div>
                <div className="divide-y divide-gray-100">
                  {payoutHistory.map((payout) => (
                    <div key={payout.id} className="flex items-center justify-between p-4 hover:bg-gray-50">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <span className="text-green-600">💵</span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{payout.date}</p>
                          <p className="text-sm text-gray-500">{payout.sessions} sessions</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-semibold text-gray-800">${payout.amount.toFixed(2)}</span>
                        <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                          {payout.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-4 bg-gray-50 text-center">
                  <button className="text-green-600 hover:text-green-700 font-medium text-sm">
                    View Complete History →
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CoachDashboard;
