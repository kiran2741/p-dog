import { createBrowserRouter, Navigate } from 'react-router-dom';

// Layouts
import StudentLayout from '../layouts/StudentLayout';
import CoachLayout from '../layouts/CoachLayout';
import MentorLayout from '../layouts/MentorLayout';
import AdminLayout from '../layouts/AdminLayout';

// Shared Components
import ProtectedRoute from '../components/shared/ProtectedRoute';

// Auth Pages
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import StudentRegister from '../pages/auth/StudentRegister';
import MentorRegister from '../pages/auth/MentorRegister';
import CoachRegister from '../pages/auth/CoachRegister';
import CoachOnboarding from '../pages/auth/CoachOnboarding';

// Student Pages
import StudentDashboard from '../pages/student/Dashboard';
import StudentCourses from '../pages/student/Courses';
import StudentProgress from '../pages/student/Progress';
import StudentSchedule from '../pages/student/Schedule';
import StudentAssessment from '../pages/student/Assessment';
import FindCoach from '../pages/student/FindCoach';
import AILearningCenter from '../pages/student/AILearningCenter';

// Coach Pages
import CoachDashboard from '../pages/coach/Dashboard';
import CoachSessions from '../pages/coach/Sessions';
import CoachStudents from '../pages/coach/Students';
import CoachMaterials from '../pages/coach/Materials';
import CoachQualification from '../pages/coach/Qualification';

// Mentor Pages
import MentorDashboard from '../pages/mentor/Dashboard';
import MentorMentees from '../pages/mentor/Mentees';
import MentorReviews from '../pages/mentor/Reviews';
import MentorResources from '../pages/mentor/Resources';

// Admin Pages
import AdminDashboard from '../pages/admin/Dashboard';
import AdminUsers from '../pages/admin/Users';
import AdminCourses from '../pages/admin/Courses';
import AdminReports from '../pages/admin/Reports';
import AdminSettings from '../pages/admin/Settings';

// Home Page
import Home from '../pages/Home';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Home />,
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/register',
    element: <Register />,
  },
  {
    path: '/register/student',
    element: <StudentRegister />,
  },
  {
    path: '/register/mentor',
    element: <MentorRegister />,
  },
  {
    path: '/register/coach',
    element: <CoachRegister />,
  },
  {
    path: '/coach/onboarding',
    element: <CoachOnboarding />,
  },
  {
    path: '/coach/qualification',
    element: <CoachQualification />,
  },
  // Student Routes
  {
    element: <ProtectedRoute allowedRoles={['student']} />,
    children: [
      {
        path: '/student',
        element: <StudentLayout />,
        children: [
          { index: true, element: <StudentDashboard /> },
          { path: 'courses', element: <StudentCourses /> },
          { path: 'progress', element: <StudentProgress /> },
          { path: 'schedule', element: <StudentSchedule /> },
          { path: 'assessment', element: <StudentAssessment /> },
          { path: 'find-coach', element: <FindCoach /> },
          { path: 'ai-learning', element: <AILearningCenter /> },
        ],
      },
    ],
  },
  // Coach Routes
  {
    element: <ProtectedRoute allowedRoles={['coach']} />,
    children: [
      {
        path: '/coach',
        element: <CoachLayout />,
        children: [
          { index: true, element: <CoachDashboard /> },
          { path: 'sessions', element: <CoachSessions /> },
          { path: 'students', element: <CoachStudents /> },
          { path: 'materials', element: <CoachMaterials /> },
        ],
      },
    ],
  },
  // Mentor Routes
  {
    element: <ProtectedRoute allowedRoles={['mentor']} />,
    children: [
      {
        path: '/mentor',
        element: <MentorLayout />,
        children: [
          { index: true, element: <MentorDashboard /> },
          { path: 'mentees', element: <MentorMentees /> },
          { path: 'reviews', element: <MentorReviews /> },
          { path: 'resources', element: <MentorResources /> },
        ],
      },
    ],
  },
  // Admin Routes
  {
    element: <ProtectedRoute allowedRoles={['admin']} />,
    children: [
      {
        path: '/admin',
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminDashboard /> },
          { path: 'users', element: <AdminUsers /> },
          { path: 'courses', element: <AdminCourses /> },
          { path: 'reports', element: <AdminReports /> },
          { path: 'settings', element: <AdminSettings /> },
        ],
      },
    ],
  },
]);

export default router;
