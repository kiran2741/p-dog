import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
  const { userRole, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(userRole)) {
    // Redirect to appropriate dashboard based on role
    const redirectPaths = {
      student: '/student',
      coach: '/coach',
      mentor: '/mentor',
      admin: '/admin',
    };
    return <Navigate to={redirectPaths[userRole] || '/login'} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
