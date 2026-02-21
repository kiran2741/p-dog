import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

// Valid roles: 'student', 'coach', 'mentor', 'admin'
export const AuthProvider = ({ children }) => {
  // Dummy userRole state - starts as null (unauthenticated)
  const [userRole, setUserRole] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  const login = (role, userData = {}) => {
    setUserRole(role);
    setIsAuthenticated(true);
    setUser({ role, ...userData });
  };

  const logout = () => {
    setUserRole(null);
    setIsAuthenticated(false);
    setUser(null);
  };

  const switchRole = (role) => {
    setUserRole(role);
    if (user) {
      setUser({ ...user, role });
    }
  };

  return (
    <AuthContext.Provider value={{ 
      userRole, 
      isAuthenticated, 
      user,
      login, 
      logout, 
      switchRole 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
