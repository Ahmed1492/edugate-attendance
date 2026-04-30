import { ProfessorHomePage } from "./Components/professor/ProfessorHomePage";
import { Routes, Route } from 'react-router-dom';
import { StudentAttendance } from "./Components/professor/StudentAttendance";
import { NotFoundPage } from "./Components/NotFoundPage";
import { AdminDashboard } from "./Components/admin/AdminDashboard";
import { AdminProfessorsAccount } from "./Components/admin/AdminProfessorsAccount";
import { AdminStudentAccount } from "./Components/admin/AdminStudentAccount";
import { AdminStudentCourse } from "./Components/admin/AdminStudentCourse";
import { AdminStudentList } from "./Components/admin/AdminStudentList";
import { AdminProfessorStatus } from "./Components/admin/AdminProfessorStatus";
import { Navbar } from "./Components/Navbar";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { Login } from "./Components/auth/Login";
import { useState } from "react";
import ProtectedRoute from "./Components/auth/ProtectedRoute";
import { edugateSystem } from "./data";

// Only initialize if localStorage is empty.
// If it already exists, merge new accounts and migrate stale data.
const existing = localStorage.getItem("edugateSystem");
if (!existing) {
  localStorage.setItem("edugateSystem", JSON.stringify(edugateSystem));
} else {
  try {
    const stored = JSON.parse(existing);
    let changed = false;

    // Merge new accounts from data.js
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

    // Migrate studentAttend: ensure every student has a proper 2D array
    // with exactly 14 weeks per course
    stored.student?.forEach(student => {
      const numCourses = student.courses?.length || 0;
      const raw = student.studentAttend;

      let attend2D;
      if (!raw || !Array.isArray(raw)) {
        // no attendance data at all
        attend2D = Array.from({ length: numCourses }, () => new Array(14).fill(false));
        changed = true;
      } else if (numCourses > 0 && !Array.isArray(raw[0])) {
        // flat array — was for a single course, migrate to 2D
        attend2D = Array.from({ length: numCourses }, (_, i) =>
          i === 0 ? raw.slice(0, 14).concat(new Array(Math.max(0, 14 - raw.length)).fill(false))
            : new Array(14).fill(false)
        );
        changed = true;
      } else {
        // already 2D — just ensure each row has 14 entries
        attend2D = (raw || []).map(row =>
          Array.isArray(row)
            ? row.slice(0, 14).concat(new Array(Math.max(0, 14 - row.length)).fill(false))
            : new Array(14).fill(false)
        );
        // ensure we have a row for every course
        while (attend2D.length < numCourses) {
          attend2D.push(new Array(14).fill(false));
          changed = true;
        }
      }

      student.studentAttend = attend2D;
    });

    if (changed) {
      localStorage.setItem("edugateSystem", JSON.stringify(stored));
    }
  } catch (e) {
    localStorage.setItem("edugateSystem", JSON.stringify(edugateSystem));
  }
}

const baseUrl = 'https://localhost:7130/api/';

function App() {
  const [auth, setAuth] = useState();

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<ProtectedRoute><AdminDashboard baseUrl={baseUrl} /></ProtectedRoute>} />
        <Route path="/login" element={<Login setAuth={setAuth} />} />
        <Route path="/admin" element={<ProtectedRoute><AdminDashboard auth={auth} baseUrl={baseUrl} /></ProtectedRoute>} />
        <Route path="/admin/profAccount" element={<ProtectedRoute><AdminProfessorsAccount baseUrl={baseUrl} /></ProtectedRoute>} />
        <Route path="/admin/profStatus" element={<ProtectedRoute><AdminProfessorStatus baseUrl={baseUrl} /></ProtectedRoute>} />
        <Route path="/admin/stdAccount" element={<ProtectedRoute><AdminStudentAccount baseUrl={baseUrl} /></ProtectedRoute>} />
        <Route path="/admin/stdCourse" element={<ProtectedRoute><AdminStudentCourse baseUrl={baseUrl} /></ProtectedRoute>} />
        <Route path="/admin/stdList" element={<ProtectedRoute><AdminStudentList baseUrl={baseUrl} /></ProtectedRoute>} />
        <Route path="/prof" element={<ProtectedRoute><ProfessorHomePage setStudentAttendanceCourse={() => { }} baseUrl={baseUrl} /></ProtectedRoute>} />
        <Route path="/prof/Attendance/:coursename/:group" element={<ProtectedRoute><StudentAttendance baseUrl={baseUrl} /></ProtectedRoute>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

export default App;

