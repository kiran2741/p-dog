const MentorDashboard = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-purple-800">Mentor Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-purple-700 mb-2">🎯 Active Mentees</h2>
          <p className="text-3xl font-bold text-purple-600">15</p>
          <p className="text-sm text-gray-500 mt-2">Under guidance</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-purple-700 mb-2">📝 Reviews Pending</h2>
          <p className="text-3xl font-bold text-purple-600">8</p>
          <p className="text-sm text-gray-500 mt-2">Awaiting review</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-purple-700 mb-2">✅ Completed</h2>
          <p className="text-3xl font-bold text-purple-600">142</p>
          <p className="text-sm text-gray-500 mt-2">Total mentorships</p>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-purple-700 mb-4">Recent Activity</h2>
        <p className="text-gray-600">Track your mentorship activities and progress.</p>
      </div>
    </div>
  );
};

export default MentorDashboard;
