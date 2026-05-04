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

import { ProfessorLayout } from "./Components/professor/ProfessorLayout";
import { ProfessorDashboard } from "./Components/professor/ProfessorDashboard";
import { ProfessorSubjectsPage } from "./Components/professor/ProfessorSubjectsPage";
import { ProfessorGeneratePage } from "./Components/professor/ProfessorGeneratePage";
import { ProfessorAttendancePage } from "./Components/professor/ProfessorAttendancePage";
import { StudentAttendance } from "./Components/professor/StudentAttendance";

import authService from "./services/authService";
import { edugateSystem } from "./data";

// ── localStorage init / migration ─────────────────────────────────────────
const existing = localStorage.getItem("edugateSystem");
if (!existing) {
  localStorage.setItem("edugateSystem", JSON.stringify(edugateSystem));
} else {
  try {
    const stored = JSON.parse(existing);
    let changed = false;

    edugateSystem.admin_prof_accounts.forEach(account => {
      if (!stored.admin_prof_accounts.some(a => a.id === account.id)) {
        stored.admin_prof_accounts.push(account);
        changed = true;
      }
    });
    edugateSystem.student_accounts.forEach(account => {
      if (!stored.student_accounts.some(a => a.id === account.id)) {
        stored.student_accounts.push(account);
        changed = true;
      }
    });

    stored.student?.forEach(student => {
      const numCourses = student.courses?.length || 0;
      const raw = student.studentAttend;
      let attend2D;
      if (!raw || !Array.isArray(raw)) {
        attend2D = Array.from({ length: numCourses }, () => new Array(14).fill(false));
        changed = true;
      } else if (numCourses > 0 && !Array.isArray(raw[0])) {
        attend2D = Array.from({ length: numCourses }, (_, i) =>
          i === 0
            ? raw.slice(0, 14).concat(new Array(Math.max(0, 14 - raw.length)).fill(false))
            : new Array(14).fill(false)
        );
        changed = true;
      } else {
        attend2D = (raw || []).map(row =>
          Array.isArray(row)
            ? row.slice(0, 14).concat(new Array(Math.max(0, 14 - row.length)).fill(false))
            : new Array(14).fill(false)
        );
        while (attend2D.length < numCourses) {
          attend2D.push(new Array(14).fill(false));
          changed = true;
        }
      }
      student.studentAttend = attend2D;
    });

    if (changed) localStorage.setItem("edugateSystem", JSON.stringify(stored));
  } catch (e) {
    localStorage.setItem("edugateSystem", JSON.stringify(edugateSystem));
  }
}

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
        <Route path="/admin" element={<ProtectedRoute roles="Admin"><AdminDashboard auth={auth} baseUrl={baseUrl} /></ProtectedRoute>} />
        <Route path="/admin/profAccount" element={<ProtectedRoute roles="Admin"><AdminProfessorsAccount baseUrl={baseUrl} /></ProtectedRoute>} />
        <Route path="/admin/profStatus" element={<ProtectedRoute roles="Admin"><AdminProfessorStatus baseUrl={baseUrl} /></ProtectedRoute>} />
        <Route path="/admin/stdAccount" element={<ProtectedRoute roles="Admin"><AdminStudentAccount baseUrl={baseUrl} /></ProtectedRoute>} />
        <Route path="/admin/stdCourse" element={<ProtectedRoute roles="Admin"><AdminStudentCourse baseUrl={baseUrl} /></ProtectedRoute>} />
        <Route path="/admin/stdList" element={<ProtectedRoute roles="Admin"><AdminStudentList baseUrl={baseUrl} /></ProtectedRoute>} />
        <Route path="/admin/profile/:userId" element={<ProtectedRoute roles="Admin"><UserProfilePage /></ProtectedRoute>} />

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
