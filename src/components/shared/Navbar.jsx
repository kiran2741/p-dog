import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import logoPng from '../../logo.png';

const navConfig = {
  student: {
    title: 'Student Portal',
    color: 'bg-white border-b border-gray-200',
    textColor: 'text-gray-800',
    links: [
      { path: '/student', label: 'Dashboard' },
      { path: '/student/find-coach', label: 'Find a Coach' },
      { path: '/student/ai-learning', label: 'AI Learning' },
      { path: '/student/courses', label: 'My Courses' },
      { path: '/student/schedule', label: 'Schedule' },
    ],
  },
  coach: {
    title: 'Coach Portal',
    color: 'bg-gray-50 border-b border-gray-200',
    textColor: 'text-gray-800',
    links: [
      { path: '/coach', label: 'Dashboard' },
      { path: '/coach/sessions', label: 'Sessions' },
      { path: '/coach/students', label: 'My Students' },
      { path: '/coach/materials', label: 'Materials' },
    ],
  },
  mentor: {
    title: 'Mentor Portal',
    color: 'bg-white border-b border-gray-200',
    textColor: 'text-gray-800',
    links: [
      { path: '/mentor', label: 'Dashboard' },
      { path: '/mentor/mentees', label: 'Mentees' },
      { path: '/mentor/reviews', label: 'Reviews' },
      { path: '/mentor/resources', label: 'Resources' },
    ],
  },
  admin: {
    title: 'Admin Portal',
    color: 'bg-gray-100 border-b border-gray-200',
    textColor: 'text-gray-800',
    links: [
      { path: '/admin', label: 'Dashboard' },
      { path: '/admin/users', label: 'Users' },
      { path: '/admin/courses', label: 'Courses' },
      { path: '/admin/reports', label: 'Reports' },
      { path: '/admin/settings', label: 'Settings' },
    ],
  },
};

const Navbar = () => {
  const { userRole, logout, switchRole } = useAuth();
  const location = useLocation();

  const config = navConfig[userRole] || navConfig.student;

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className={`${config.color} ${config.textColor} shadow-sm`}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Title */}
          <div className="flex items-center space-x-4">
            <Link to="/" className="flex items-center">
              <img src={logoPng} alt="Logo" className="h-12 w-auto object-contain" />
            </Link>
            <span className="text-sm text-emerald-600 font-medium">{config.title}</span>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-1">
            {config.links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors
                  ${isActive(link.path)
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Role Switcher (for demo) and Logout */}
          <div className="flex items-center space-x-4">
            <select
              value={userRole}
              onChange={(e) => switchRole(e.target.value)}
              className="bg-gray-100 text-gray-700 text-sm rounded-md px-2 py-1 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="student">Student</option>
              <option value="coach">Coach</option>
              <option value="mentor">Mentor</option>
              <option value="admin">Admin</option>
            </select>
            <button
              onClick={logout}
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-1.5 rounded-md text-sm font-medium transition-colors"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden pb-3">
          <div className="flex flex-wrap gap-2">
            {config.links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors
                  ${isActive(link.path)
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
