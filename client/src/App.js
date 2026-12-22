import { useState } from "react";
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

import { Login } from "./Components/auth/Login";
import ProtectedRoute from "./Components/auth/ProtectedRoute";
import { Navbar } from "./Components/Navbar";
import { NotFoundPage } from "./Components/NotFoundPage";

import { AdminDashboard } from "./Components/admin/AdminDashboard";
import { AdminProfessorsAccount } from "./Components/admin/AdminProfessorsAccount";
import { AdminStudentAccount } from "./Components/admin/AdminStudentAccount";
import { AdminStudentCourse } from "./Components/admin/AdminStudentCourse";
import { AdminStudentList } from "./Components/admin/AdminStudentList";
import { AdminProfessorStatus } from "./Components/admin/AdminProfessorStatus";
import { UserProfilePage } from "./Components/admin/UserProfilePage";
import { AdminLayout } from "./Components/admin/editorial/AdminLayout";

import { ProfessorLayout } from "./Components/professor/ProfessorLayout";
import { ProfessorDashboard } from "./Components/professor/ProfessorDashboard";
import { ProfessorSubjectsPage } from "./Components/professor/ProfessorSubjectsPage";
import { ProfessorGeneratePage } from "./Components/professor/ProfessorGeneratePage";
import { ProfessorAttendancePage } from "./Components/professor/ProfessorAttendancePage";
import { StudentAttendance } from "./Components/professor/StudentAttendance";

import authService from "./services/authService";
// The old localStorage mock database (src/data.js, with plain-text passwords)
// is no longer seeded: all data now comes from the API. Clear any old copy.
localStorage.removeItem("edugateSystem");

// ── Smart root redirect based on role ─────────────────────────────────────
const RootRedirect = () => {
  const user = authService.getCurrentUser();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "Admin") return <Navigate to="/admin" replace />;
  if (user.role === "Doctor") return <Navigate to="/prof" replace />;
  return <Navigate to="/login" replace />;
};

const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// ── Conditional Navbar ─────────────────────────────────────────────────────
const ConditionalNavbar = () => {
  const location = useLocation();

  const hideNavbarPaths = ["/login", "/", "/admin", "/prof", "/student", "/prof/generate", "/prof/subjects", "/prof/attendance"];

  // Check if current path should hide navbar
  const shouldHideNavbar = () => {
    // Check exact matches first
    if (hideNavbarPaths.includes(location.pathname)) return true;

    // Admin pages have their own header (AdminLayout)
    if (location.pathname.startsWith("/admin")) return true;

    // Check for attendance pattern: /prof/Attendance/{coursename}/{group}
    if (location.pathname.startsWith("/prof/Attendance/") && location.pathname.split("/").length === 4) {
      return true;
    }

    return false;
  };

  if (shouldHideNavbar()) return null;

  return <Navbar />;
};

// ── App ────────────────────────────────────────────────────────────────────
function App() {
  const [auth, setAuth] = useState();

  return (
    <>
      <ConditionalNavbar />
      <Routes>
        {/* Root — redirects based on role */}
        <Route path="/" element={<RootRedirect />} />

        {/* Public */}
        <Route path="/login" element={<Login setAuth={setAuth} />} />

        {/* Admin only */}
        {/* Every admin page shares the Editorial layout (header + theme) */}
        <Route path="/admin" element={<ProtectedRoute roles="Admin"><AdminLayout /></ProtectedRoute>}>
          <Route index element={<AdminDashboard auth={auth} baseUrl={baseUrl} />} />
          <Route path="profAccount" element={<AdminProfessorsAccount baseUrl={baseUrl} />} />
          <Route path="profStatus" element={<AdminProfessorStatus baseUrl={baseUrl} />} />
          <Route path="stdAccount" element={<AdminStudentAccount baseUrl={baseUrl} />} />
          <Route path="stdCourse" element={<AdminStudentCourse baseUrl={baseUrl} />} />
          <Route path="stdList" element={<AdminStudentList baseUrl={baseUrl} />} />
          <Route path="profile/:userId" element={<UserProfilePage />} />
        </Route>

        {/* Professor only */}
        <Route path="/prof" element={<ProtectedRoute roles="Doctor"><ProfessorLayout /></ProtectedRoute>}>
          <Route index element={<ProfessorDashboard />} />
          <Route path="subjects" element={<ProfessorSubjectsPage />} />
          <Route path="generate" element={<ProfessorGeneratePage />} />
          <Route path="attendance" element={<ProfessorAttendancePage baseUrl={baseUrl} />} />
          <Route path="Attendance/:coursename/:group" element={<StudentAttendance baseUrl={baseUrl} />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

export default App;
