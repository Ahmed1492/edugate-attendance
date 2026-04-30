/**
 * Authentication Service - Now using Backend API
 */

import { authAPI } from './api';

class AuthService {
  constructor() {
    this.tokenKey = 'edugate_auth_token';
    this.userKey = 'edugate_current_user';
    this.sessionKey = 'edugate_session';
  }

  /**
   * Authenticate user with email/username and password
   */
  async login(emailOrUsername, password) {
    try {
      const response = await authAPI.login(emailOrUsername, password);

      if (response.success) {
        // Store token and user data
        localStorage.setItem(this.tokenKey, response.token);
        localStorage.setItem(this.userKey, JSON.stringify(response.user));
        localStorage.setItem(this.sessionKey, Date.now().toString());

        return {
          success: true,
          user: response.user,
          token: response.token,
          message: response.message
        };
      }

      return {
        success: false,
        message: response.message || 'Login failed'
      };

    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        message: error.message || 'An error occurred during login'
      };
    }
  }

  /**
   * Logout user and clear session data
   */
  logout() {
    try {
      localStorage.removeItem(this.tokenKey);
      localStorage.removeItem(this.userKey);
      localStorage.removeItem(this.sessionKey);

      return {
        success: true,
        message: 'Logout successful'
      };
    } catch (error) {
      console.error('Logout error:', error);
      return {
        success: false,
        message: 'An error occurred during logout'
      };
    }
  }

  /**
   * Check if user is currently authenticated
   */
  async isAuthenticated() {
    try {
      const token = localStorage.getItem(this.tokenKey);
      if (!token) return false;

      // Verify token with backend
      const response = await authAPI.verifyToken();
      return response.success;
    } catch (error) {
      this.logout();
      return false;
    }
  }

  /**
   * Get current authenticated user
   */
  getCurrentUser() {
    try {
      const userData = localStorage.getItem(this.userKey);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Get current user error:', error);
      return null;
    }
  }

  /**
   * Get current user's role
   */
  getUserRole() {
    const user = this.getCurrentUser();
    return user ? user.role : null;
  }

  /**
   * Check if current user has specific role
   */
  hasRole(role) {
    const userRole = this.getUserRole();
    return userRole === role;
  }

  /**
   * Update user password
   */
  async changePassword(currentPassword, newPassword) {
    try {
      const response = await authAPI.changePassword(currentPassword, newPassword);
      return response;
    } catch (error) {
      console.error('Change password error:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while changing password'
      };
    }
  }

  /**
   * Get session information
   */
  getSessionInfo() {
    const user = this.getCurrentUser();
    if (!user) return null;

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      sessionId: localStorage.getItem(this.sessionKey),
      isAuthenticated: !!localStorage.getItem(this.tokenKey)
    };
  }

  /**
   * Get auth token
   */
  getToken() {
    return localStorage.getItem(this.tokenKey);
  }
}

// Create and export singleton instance
const authService = new AuthService();
export default authService;
