import { useState } from 'react';

const initialUsers = [
  { id: 1, name: 'Emma Watson', email: 'emma@example.com', role: 'student', joinDate: 'Jan 15, 2026', status: 'active' },
  { id: 2, name: 'James Chen', email: 'james@example.com', role: 'student', joinDate: 'Jan 18, 2026', status: 'active' },
  { id: 3, name: 'Maria Garcia', email: 'maria@example.com', role: 'coach', joinDate: 'Dec 10, 2025', status: 'active' },
  { id: 4, name: 'Ahmed Hassan', email: 'ahmed@example.com', role: 'student', joinDate: 'Feb 1, 2026', status: 'suspended' },
  { id: 5, name: 'Sophie Miller', email: 'sophie@example.com', role: 'mentor', joinDate: 'Nov 25, 2025', status: 'active' },
  { id: 6, name: 'David Kim', email: 'david@example.com', role: 'student', joinDate: 'Feb 10, 2026', status: 'active' },
  { id: 7, name: 'Lisa Thompson', email: 'lisa@example.com', role: 'coach', joinDate: 'Jan 5, 2026', status: 'banned' },
  { id: 8, name: 'Michael Brown', email: 'michael@example.com', role: 'student', joinDate: 'Feb 12, 2026', status: 'active' },
];

const initialCoachApplicants = [
  { 
    id: 1, 
    name: 'Robert Wilson', 
    email: 'robert@example.com', 
    appliedDate: 'Feb 10, 2026',
    specialization: 'Business English',
    backgroundCheck: 'pending',
    interview: 'pending',
    status: 'pending'
  },
  { 
    id: 2, 
    name: 'Jennifer Lee', 
    email: 'jennifer@example.com', 
    appliedDate: 'Feb 8, 2026',
    specialization: 'IELTS Preparation',
    backgroundCheck: 'approved',
    interview: 'pending',
    status: 'in-review'
  },
  { 
    id: 3, 
    name: 'Carlos Rodriguez', 
    email: 'carlos@example.com', 
    appliedDate: 'Feb 5, 2026',
    specialization: 'Conversation',
    backgroundCheck: 'approved',
    interview: 'passed',
    status: 'qualified'
  },
  { 
    id: 4, 
    name: 'Anna Kowalski', 
    email: 'anna@example.com', 
    appliedDate: 'Feb 12, 2026',
    specialization: 'Grammar Fundamentals',
    backgroundCheck: 'pending',
    interview: 'pending',
    status: 'pending'
  },
  { 
    id: 5, 
    name: 'Thomas Anderson', 
    email: 'thomas@example.com', 
    appliedDate: 'Feb 3, 2026',
    specialization: 'Academic Writing',
    backgroundCheck: 'approved',
    interview: 'pending',
    status: 'in-review'
  },
];

const AdminDashboard = () => {
  const [users, setUsers] = useState(initialUsers);
  const [coachApplicants, setCoachApplicants] = useState(initialCoachApplicants);
  const [activeTab, setActiveTab] = useState('users');
  const [userFilter, setUserFilter] = useState('all');

  const handleUserAction = (userId, action) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.id === userId
          ? { ...user, status: action === 'ban' ? 'banned' : action === 'suspend' ? 'suspended' : 'active' }
          : user
      )
    );
  };

  const handleApproveBackgroundCheck = (applicantId) => {
    setCoachApplicants((prev) =>
      prev.map((applicant) => {
        if (applicant.id === applicantId) {
          const newBackgroundCheck = 'approved';
          const newStatus = applicant.interview === 'passed' ? 'qualified' : 'in-review';
          return { ...applicant, backgroundCheck: newBackgroundCheck, status: newStatus };
        }
        return applicant;
      })
    );
  };

  const handlePassInterview = (applicantId) => {
    setCoachApplicants((prev) =>
      prev.map((applicant) => {
        if (applicant.id === applicantId) {
          const newInterview = 'passed';
          const newStatus = applicant.backgroundCheck === 'approved' ? 'qualified' : 'in-review';
          return { ...applicant, interview: newInterview, status: newStatus };
        }
        return applicant;
      })
    );
  };

  const filteredUsers = userFilter === 'all' 
    ? users 
    : users.filter((user) => user.role === userFilter);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">Active</span>;
      case 'suspended':
        return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full">Suspended</span>;
      case 'banned':
        return <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full">Banned</span>;
      default:
        return null;
    }
  };

  const getApplicantStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">Pending</span>;
      case 'in-review':
        return <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs rounded-full">In Review</span>;
      case 'qualified':
        return <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-semibold">✓ Qualified</span>;
      default:
        return null;
    }
  };

  const getRoleBadge = (role) => {
    const colors = {
      student: 'bg-emerald-100 text-emerald-700',
      coach: 'bg-green-100 text-green-700',
      mentor: 'bg-purple-100 text-purple-700',
      admin: 'bg-red-100 text-red-700',
    };
    return (
      <span className={`px-2 py-1 text-xs rounded-full capitalize ${colors[role]}`}>
        {role}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Manage users and coach applications</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Users</p>
              <p className="text-2xl font-bold text-gray-800">1,247</p>
            </div>
            <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-2xl">
              👥
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Coaches</p>
              <p className="text-2xl font-bold text-gray-800">86</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-2xl">
              🎓
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending Approvals</p>
              <p className="text-2xl font-bold text-yellow-600">
                {coachApplicants.filter((a) => a.status !== 'qualified').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center text-2xl">
              ⏳
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Revenue</p>
              <p className="text-2xl font-bold text-green-600">$45.2K</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-2xl">
              💰
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('users')}
            className={`flex-1 py-4 px-6 text-sm font-medium transition-colors ${
              activeTab === 'users'
                ? 'text-red-600 border-b-2 border-red-600 bg-red-50'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            👥 User Management
          </button>
          <button
            onClick={() => setActiveTab('coaches')}
            className={`flex-1 py-4 px-6 text-sm font-medium transition-colors ${
              activeTab === 'coaches'
                ? 'text-red-600 border-b-2 border-red-600 bg-red-50'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            🎓 Coach Approvals
            {coachApplicants.filter((a) => a.status !== 'qualified').length > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-yellow-500 text-white text-xs rounded-full">
                {coachApplicants.filter((a) => a.status !== 'qualified').length}
              </span>
            )}
          </button>
        </div>

        <div className="p-6">
          {/* User Management Tab */}
          {activeTab === 'users' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-800">All Users</h2>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500">Filter:</span>
                  <select
                    value={userFilter}
                    onChange={(e) => setUserFilter(e.target.value)}
                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                  >
                    <option value="all">All Roles</option>
                    <option value="student">Students</option>
                    <option value="coach">Coaches</option>
                    <option value="mentor">Mentors</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">User</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Role</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Join Date</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Status</th>
                      <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full flex items-center justify-center text-white font-medium">
                              {user.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-medium text-gray-800">{user.name}</p>
                              <p className="text-sm text-gray-500">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">{getRoleBadge(user.role)}</td>
                        <td className="py-3 px-4 text-sm text-gray-600">{user.joinDate}</td>
                        <td className="py-3 px-4">{getStatusBadge(user.status)}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-end gap-2">
                            {user.status === 'active' && (
                              <>
                                <button
                                  onClick={() => handleUserAction(user.id, 'suspend')}
                                  className="px-3 py-1.5 bg-yellow-100 hover:bg-yellow-200 text-yellow-700 text-sm rounded-lg transition-colors"
                                >
                                  Suspend
                                </button>
                                <button
                                  onClick={() => handleUserAction(user.id, 'ban')}
                                  className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 text-sm rounded-lg transition-colors"
                                >
                                  Ban
                                </button>
                              </>
                            )}
                            {user.status === 'suspended' && (
                              <>
                                <button
                                  onClick={() => handleUserAction(user.id, 'activate')}
                                  className="px-3 py-1.5 bg-green-100 hover:bg-green-200 text-green-700 text-sm rounded-lg transition-colors"
                                >
                                  Reactivate
                                </button>
                                <button
                                  onClick={() => handleUserAction(user.id, 'ban')}
                                  className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 text-sm rounded-lg transition-colors"
                                >
                                  Ban
                                </button>
                              </>
                            )}
                            {user.status === 'banned' && (
                              <button
                                onClick={() => handleUserAction(user.id, 'activate')}
                                className="px-3 py-1.5 bg-green-100 hover:bg-green-200 text-green-700 text-sm rounded-lg transition-colors"
                              >
                                Unban
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Coach Approvals Tab */}
          {activeTab === 'coaches' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-800">Coach Applications</h2>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-gray-300 rounded-full" />
                    <span className="text-gray-600">Pending</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-emerald-500 rounded-full" />
                    <span className="text-gray-600">In Review</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 bg-green-500 rounded-full" />
                    <span className="text-gray-600">Qualified</span>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Applicant</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Specialization</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Applied</th>
                      <th className="text-center py-3 px-4 text-sm font-semibold text-gray-600">Background Check</th>
                      <th className="text-center py-3 px-4 text-sm font-semibold text-gray-600">Interview</th>
                      <th className="text-center py-3 px-4 text-sm font-semibold text-gray-600">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {coachApplicants.map((applicant) => (
                      <tr 
                        key={applicant.id} 
                        className={`transition-colors ${
                          applicant.status === 'qualified' ? 'bg-green-50' : 'hover:bg-gray-50'
                        }`}
                      >
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-teal-500 rounded-full flex items-center justify-center text-white font-medium">
                              {applicant.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-medium text-gray-800">{applicant.name}</p>
                              <p className="text-sm text-gray-500">{applicant.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-sm text-gray-600">{applicant.specialization}</td>
                        <td className="py-4 px-4 text-sm text-gray-600">{applicant.appliedDate}</td>
                        <td className="py-4 px-4 text-center">
                          {applicant.backgroundCheck === 'approved' ? (
                            <span className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full">
                              ✓ Approved
                            </span>
                          ) : (
                            <button
                              onClick={() => handleApproveBackgroundCheck(applicant.id)}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm rounded-lg transition-colors shadow-sm"
                            >
                              Approve Check
                            </button>
                          )}
                        </td>
                        <td className="py-4 px-4 text-center">
                          {applicant.interview === 'passed' ? (
                            <span className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full">
                              ✓ Passed
                            </span>
                          ) : (
                            <button
                              onClick={() => handlePassInterview(applicant.id)}
                              className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-sm rounded-lg transition-colors"
                            >
                              Pass Interview
                            </button>
                          )}
                        </td>
                        <td className="py-4 px-4 text-center">
                          {getApplicantStatusBadge(applicant.status)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Info Box */}
              <div className="bg-emerald-50 rounded-lg p-4 mt-4">
                <p className="text-sm text-emerald-700">
                  <span className="font-medium">ℹ️ Note:</span> When both Background Check is approved and Interview is passed, 
                  the applicant's status will automatically update to "Qualified" and they can begin coaching.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
