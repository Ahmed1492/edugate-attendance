import React from "react";
import { Navigate } from "react-router-dom";
import authService from "../../services/authService";

/**
 * ProtectedRoute
 * @param {string|string[]} roles - allowed roles e.g. "Admin" or ["Admin","Doctor"]
 *                                  if omitted, any authenticated user is allowed
 */
const ProtectedRoute = ({ children, roles }) => {
  const isAuthenticated = authService.isAuthenticated();
  const user = authService.getCurrentUser();

  // Not logged in → go to login
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // Role check — if roles specified, user must have one of them
  if (roles) {
    const allowed = Array.isArray(roles) ? roles : [roles];
    if (!allowed.includes(user.role)) {
      // Redirect to their own home page instead of showing a blank/error page
      if (user.role === "Admin")        return <Navigate to="/admin" replace />;
      if (user.role === "Doctor")       return <Navigate to="/prof"  replace />;
      if (user.role === "Student")      return <Navigate to="/"      replace />;
      return <Navigate to="/login" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
