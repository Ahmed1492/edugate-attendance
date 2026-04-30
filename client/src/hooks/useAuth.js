/**
 * React Hook for Authentication
 * Provides authentication state and methods
 */

import { useState, useEffect, useCallback, useContext, createContext } from 'react';
import authService from '../services/authService';

// Create Auth Context
const AuthContext = createContext();

/**
 * Auth Provider Component
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check authentication status on mount
  useEffect(() => {
    const checkAuth = () => {
      try {
        const authenticated = authService.isAuthenticated();
        const currentUser = authService.getCurrentUser();

        setIsAuthenticated(authenticated);
        setUser(currentUser);
        setLoading(false);
      } catch (error) {
        console.error('Auth check error:', error);
        setIsAuthenticated(false);
        setUser(null);
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Login function
  const login = useCallback(async (emailOrUsername, password) => {
    try {
      setLoading(true);
      const result = await authService.login(emailOrUsername, password);

      if (result.success) {
        setUser(result.user);
        setIsAuthenticated(true);
      }

      setLoading(false);
      return result;
    } catch (error) {
      console.error('Login error:', error);
      setLoading(false);
      return {
        success: false,
        message: 'An error occurred during login'
      };
    }
  }, []);

  // Logout function
  const logout = useCallback(() => {
    try {
      const result = authService.logout();
      setUser(null);
      setIsAuthenticated(false);
      return result;
    } catch (error) {
      console.error('Logout error:', error);
      return {
        success: false,
        message: 'An error occurred during logout'
      };
    }
  }, []);

  // Change password function
  const changePassword = useCallback(async (currentPassword, newPassword) => {
    return await authService.changePassword(currentPassword, newPassword);
  }, []);

  // Check if user has specific role
  const hasRole = useCallback((role) => {
    return authService.hasRole(role);
  }, []);

  // Extend session
  const extendSession = useCallback(() => {
    const success = authService.extendSession();
    if (success) {
      const updatedUser = authService.getCurrentUser();
      setUser(updatedUser);
    }
    return success;
  }, []);

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    logout,
    changePassword,
    hasRole,
    extendSession,
    // Utility getters
    isAdmin: user?.role === 'Admin',
    isDoctor: user?.role === 'Doctor',
    isStudent: user?.role === 'Student',
    userRole: user?.role || null
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Hook to use authentication context
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

/**
 * Hook for authentication without context (standalone)
 */
export const useAuthStandalone = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      const authenticated = authService.isAuthenticated();
      const currentUser = authService.getCurrentUser();

      setIsAuthenticated(authenticated);
      setUser(currentUser);
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = useCallback(async (emailOrUsername, password) => {
    setLoading(true);
    const result = await authService.login(emailOrUsername, password);

    if (result.success) {
      setUser(result.user);
      setIsAuthenticated(true);
    }

    setLoading(false);
    return result;
  }, []);

  const logout = useCallback(() => {
    const result = authService.logout();
    setUser(null);
    setIsAuthenticated(false);
    return result;
  }, []);

  const changePassword = useCallback(async (currentPassword, newPassword) => {
    return await authService.changePassword(currentPassword, newPassword);
  }, []);

  const hasRole = useCallback((role) => {
    return authService.hasRole(role);
  }, []);

  return {
    user,
    loading,
    isAuthenticated,
    login,
    logout,
    changePassword,
    hasRole,
    isAdmin: user?.role === 'Admin',
    isDoctor: user?.role === 'Doctor',
    isStudent: user?.role === 'Student',
    userRole: user?.role || null
  };
};

export default useAuth;