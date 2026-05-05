import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { adminProfAccountAPI, professorAPI, studentAPI, studentAccountAPI, attendanceAPI, courseAPI } from "../../services/api";
import Swal from "sweetalert2";
import InstructionNote from "../shared/InstructionNote";

const COLORS = ["#2563eb","#7c3aed","#059669","#d97706","#db2777","#0ea5e9","#6366f1"];
const WEEKS = 14;

const scoreColor = (count) => {
  const pct = count / WEEKS;
  if (pct >= 0.75) return { text: "#059669", bg: "#d1fae5", border: "#a7f3d0" };
  if (pct >= 0.5)  return { text: "#d97706", bg: "#fef3c7", border: "#fde68a" };
  return              { text: "#ef4444", bg: "#fee2e2", border: "#fca5a5" };
};

const AVATAR_COLORS = [
  "#2563eb","#7c3aed","#059669","#d97706","#db2777",
  "#0ea5e9","#6366f1","#10b981","#f59e0b","#ec4899",
];

export const UserProfilePage = () => {
  const { userId } = useParams();
  const navigate   = useNavigate();

  const [user, setUser]               = useState(null);
  const [profData, setProfData]       = useState(null);
  const [studentData, setStudentData] = useState(null);
  const [studentsMap, setStudentsMap] = useState({});
  const [loading, setLoading]         = useState(true);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [error, setError]             = useState(null);

  // New states for assign students modal
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [allStudentAccounts, setAllStudentAccounts] = useState([]);
  const [assignSearch, setAssignSearch] = useState("");
  const [assigningStudentId, setAssigningStudentId] = useState(null);

  // New states for assign courses modal
  const [showAssignCourseModal, setShowAssignCourseModal] = useState(false);
  const [allCourses, setAllCourses] = useState([]);
  const [courseSearch, setCourseSearch] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("");
  const [assigningCourseId, setAssigningCourseId] = useState(null);

  // New states for attendance panel
  const [showAttendance, setShowAttendance] = useState(false);
  const [attendanceCourse, setAttendanceCourse] = useState(null);
  const [attendanceStudents, setAttendanceStudents] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);

        // Find account
        let foundUser = null;
        const apRes = await adminProfAccountAPI.getAll();
        if (apRes.success) foundUser = apRes.data.find(u => u._id === userId);

        if (!foundUser) {
          const stRes = await studentAccountAPI.getAll();
          if (stRes.success) {
            foundUser = stRes.data.find(u => u._id === userId);
            if (foundUser) foundUser = { ...foundUser, role: "Student" };
          }
        }

        if (!foundUser) { setError("User not found"); return; }
        setUser(foundUser);

        if (foundUser.role === "Doctor") {
          try {
            const profRes = await professorAPI.getByAccountId(userId);
            if (profRes.success) {
              const prof = profRes.data;
              setProfData(prof);

              if (prof?.courses?.length) {
                setCoursesLoading(true);
                const results = await Promise.all(
                  prof.courses.map(async c => {
                    try {
                      const r = await studentAPI.getByCourseAndGroup(c.code, c.group);
                      return { key: `${c.code}_${c.group}`, students: r.success ? r.data : [] };
                    } catch {
                      return { key: `${c.code}_${c.group}`, students: [] };
                    }
                  })
                );
                const map = {};
                results.forEach(r => { map[r.key] = r.students; });
                setStudentsMap(map);
                setCoursesLoading(false);
              }
            }
          } catch {
            // Professor profile not linked yet — that's OK
            setProfData(null);
          }
        } else if (foundUser.role === "Student") {
          try {
            const stRes = await studentAPI.getByAccountId(userId);
            if (stRes.success) setStudentData(stRes.data);
          } catch {
            // Student profile not linked yet — that's OK
            setStudentData(null);
          }
        }
      } catch (err) {
        console.error(err);
        setError("Could not load user data");
      } finally {
        setLoading(false);
      }
    };
    if (userId) load();
  }, [userId]);

  const toggleStatus = async () => {
    if (!profData) return;
    try {
      await professorAPI.updateStatus(profData._id, !profData.isActive);
      setProfData(p => ({ ...p, isActive: !p.isActive }));
      Swal.fire({ icon: "success", title: "Status updated", showConfirmButton: false, timer: 1200 });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Failed", text: err.message });
    }
  };

  // Load all student accounts for assignment modal
  const loadStudentAccounts = async () => {
    try {
      const res = await studentAccountAPI.getAll();
      if (res.success) setAllStudentAccounts(res.data);
    } catch (err) {
      console.error("Failed to load student accounts:", err);
    }
  };

  // Open assign students modal
  const openAssignModal = (course) => {
    setSelectedCourse(course);
    setShowAssignModal(true);
    loadStudentAccounts();
  };

  // Load all courses for assignment modal
  const loadCourses = async () => {
    try {
      const res = await courseAPI.getAll();
      if (res.success) setAllCourses(res.data);
    } catch (err) {
      console.error("Failed to load courses:", err);
    }
  };

  // Open assign courses modal
  const openAssignCourseModal = () => {
    setShowAssignCourseModal(true);
    loadCourses();
  };

  // Assign course to professor
  const assignCourse = async (course) => {
    if (!profData || !selectedGroup) {
      Swal.fire({ icon: "warning", title: "Select Group", text: "Please select a group for this course" });
      return;
    }

    try {
      setAssigningCourseId(course.code);
      
      await professorAPI.addCourse(profData._id, {
        coursename: course.courseName, // Map courseName to coursename
        code: course.code,
        group: selectedGroup
      });

      // Refresh professor data
      const profRes = await professorAPI.getByAccountId(userId);
      if (profRes.success) {
        setProfData(profRes.data);
        
        // Reload students for all courses
        if (profRes.data?.courses?.length) {
          const results = await Promise.all(
            profRes.data.courses.map(async c => {
              try {
                const r = await studentAPI.getByCourseAndGroup(c.code, c.group);
                return { key: `${c.code}_${c.group}`, students: r.success ? r.data : [] };
              } catch {
                return { key: `${c.code}_${c.group}`, students: [] };
              }
            })
          );
          const map = {};
          results.forEach(r => { map[r.key] = r.students; });
          setStudentsMap(map);
        }
      }

      Swal.fire({ icon: "success", title: "Course assigned", showConfirmButton: false, timer: 1200 });
      setSelectedGroup("");
    } catch (err) {
      Swal.fire({ icon: "error", title: "Failed", text: err.message });
    } finally {
      setAssigningCourseId(null);
    }
  };

  // Assign student to course
  const assignStudent = async (studentAccount) => {
    if (!selectedCourse || !profData) return;
    
    try {
      setAssigningStudentId(studentAccount._id);
      
      // First, find or create student profile
      let studentProfile = null;
      try {
        const stRes = await studentAPI.getByAccountId(studentAccount._id);
        if (stRes.success) studentProfile = stRes.data;
      } catch {
        // Student profile doesn't exist, create it
        const createRes = await studentAPI.create({
          studentname: studentAccount.name,
          accountId: studentAccount._id,
          courses: [],
          studentAttend: []
        });
        if (createRes.success) studentProfile = createRes.data;
      }

      if (!studentProfile) {
        throw new Error("Failed to create student profile");
      }

      // Add course to student
      await studentAPI.addCourse(studentProfile._id, {
        coursename: selectedCourse.coursename,
        code: selectedCourse.code,
        group: selectedCourse.group
      });

      // Refresh students for this course
      const key = `${selectedCourse.code}_${selectedCourse.group}`;
      const r = await studentAPI.getByCourseAndGroup(selectedCourse.code, selectedCourse.group);
      setStudentsMap(prev => ({ ...prev, [key]: r.success ? r.data : [] }));

      Swal.fire({ icon: "success", title: "Student assigned", showConfirmButton: false, timer: 1200 });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Failed", text: err.message });
    } finally {
      setAssigningStudentId(null);
    }
  };

  // Open attendance panel
  const openAttendance = async (course) => {
    setAttendanceCourse(course);
    setShowAttendance(true);
    
    try {
      const r = await studentAPI.getByCourseAndGroup(course.code, course.group);
      setAttendanceStudents(r.success ? r.data : []);
    } catch (err) {
      console.error("Failed to load attendance:", err);
      setAttendanceStudents([]);
    }
  };

  // Attendance helper functions
  const getWeekAttendance = (student, course) => {
    const idx = student.courses.findIndex(c => 
      (c.coursename === course.coursename || c.code === course.code) && c.group === course.group
    );
    if (idx === -1) return new Array(WEEKS).fill(false);
    const raw = student?.studentAttend;
    if (!raw || !Array.isArray(raw) || !raw[idx]) return new Array(WEEKS).fill(false);
    const result = new Array(WEEKS).fill(false);
    for (let i = 0; i < WEEKS; i++) result[i] = raw[idx][i] === true;
    return result;
  };

  const toggleWeek = async (student, course, weekIndex) => {
    const idx = student.courses.findIndex(c => 
      (c.coursename === course.coursename || c.code === course.code) && c.group === course.group
    );
    if (idx === -1) return;
    
    const weeks = getWeekAttendance(student, course);
    const newValue = !weeks[weekIndex];
    
    try {
      await attendanceAPI.update(student._id, idx, weekIndex, newValue);
      setAttendanceStudents(prev => prev.map(s => {
        if (s._id !== student._id) return s;
        const newAttend = [...(s.studentAttend || [])];
        if (!newAttend[idx]) newAttend[idx] = new Array(WEEKS).fill(false);
        newAttend[idx][weekIndex] = newValue;
        return { ...s, studentAttend: newAttend };
      }));
    } catch (error) {
      console.error('Failed to update attendance:', error);
      Swal.fire({ icon: "error", title: "Error", text: "Failed to update attendance" });
    }
  };

  // ── Loading ──
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "#eef2f7" }}>
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-[3px] border-blue-200 border-t-blue-500 rounded-full animate-spin" />
        <p className="text-sm font-medium" style={{ color: "#8a99b0" }}>Loading profile…</p>
      </div>
    </div>
  );

  // ── Error ──
  if (error || !user) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "#eef2f7" }}>
      <div className="flex flex-col items-center gap-4 text-center max-w-sm px-6">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: "#fee2e2", border: "1px solid #fca5a5" }}>
          <i className="fa-solid fa-user-slash text-2xl text-red-500" />
        </div>
        <div>
          <p className="text-base font-bold" style={{ color: "#0f172a" }}>{error || "User not found"}</p>
        </div>
        <button onClick={() => navigate(-1)}
          className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer border-none"
          style={{ background: "linear-gradient(135deg,#2563eb,#4f46e5)" }}>
          ← Go Back
        </button>
      </div>
    </div>
  );

  const roleLabel = user.role === "Doctor" ? "Professor" : user.role;
  const roleColor = user.role === "Admin" ? "#d97706" : user.role === "Doctor" ? "#2563eb" : "#059669";
  const roleIcon  = user.role === "Admin" ? "fa-crown" : user.role === "Doctor" ? "fa-chalkboard-user" : "fa-user-graduate";
  const courseCount = profData?.courses?.length || studentData?.courses?.length || 0;

  // Get already assigned student IDs for selected course
  const assignedStudentIds = selectedCourse ? 
    (studentsMap[`${selectedCourse.code}_${selectedCourse.group}`] || [])
      .map(s => s.accountId?._id || s.accountId)
      .filter(Boolean) : [];

  // Filter students for assignment modal - exclude already assigned students
  const filteredStudentAccounts = allStudentAccounts.filter(acc => {
    const q = assignSearch.toLowerCase();
    const matchesSearch = !q || acc.name?.toLowerCase().includes(q) || acc.email?.toLowerCase().includes(q);
    const isNotAssigned = !assignedStudentIds.includes(acc._id);
    return matchesSearch && isNotAssigned;
  });

  // Assign Students Modal
  const AssignStudentsModal = () => (
    <div className="fixed inset-0 z-[10000] bg-black/40 backdrop-blur-sm flex justify-center items-center p-4">
      <div className="w-[600px] max-h-[80vh] rounded-2xl overflow-hidden" style={{ background: "#ffffff", border: "1px solid #dde3ed", boxShadow: "0 20px 60px rgba(15,23,42,0.15)" }}>
        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between" style={{ background: "#f7f9fc", borderBottom: "1px solid #eef2f7" }}>
          <div>
            <h4 className="text-lg font-bold" style={{ color: "#0f172a" }}>Assign Students</h4>
            <p className="text-sm mt-0.5" style={{ color: "#8a99b0" }}>
              {selectedCourse?.coursename} - Group {selectedCourse?.group}
            </p>
          </div>
          <button onClick={() => setShowAssignModal(false)}
            className="w-9 h-9 flex items-center justify-center rounded-xl transition-all border-none bg-transparent cursor-pointer"
            style={{ color: "#8a99b0" }}
            onMouseEnter={e => e.currentTarget.style.background = "#eef2f7"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
            <i className="fa-solid fa-xmark text-lg" />
          </button>
        </div>

        {/* Search */}
        <div className="p-6 pb-4">
          <div className="relative">
            <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-sm pointer-events-none" style={{ color: "#8a99b0" }} />
            <input
              value={assignSearch}
              onChange={(e) => setAssignSearch(e.target.value)}
              type="text"
              placeholder="Search students by name or email..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm outline-none transition-all"
              style={{ background: "#f7f9fc", border: "1px solid #eef2f7", color: "#0f172a" }}
              onFocus={e => e.currentTarget.style.borderColor = "#2563eb"}
              onBlur={e => e.currentTarget.style.borderColor = "#eef2f7"}
            />
          </div>
        </div>

        {/* Students list */}
        <div className="px-6 pb-6 max-h-[400px] overflow-y-auto">
          {filteredStudentAccounts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: "#f7f9fc", border: "1px solid #dde3ed" }}>
                <i className="fa-solid fa-users-slash text-xl" style={{ color: "#8a99b0" }} />
              </div>
              <p className="text-sm font-semibold" style={{ color: "#0f172a" }}>No students found</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {filteredStudentAccounts.map((acc, i) => (
                <div key={acc._id} className="flex items-center gap-3 p-3 rounded-xl transition-all"
                  style={{ background: "#f7f9fc", border: "1px solid #eef2f7" }}>
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                    style={{ background: AVATAR_COLORS[i % AVATAR_COLORS.length] }}>
                    {acc.name?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color: "#0f172a" }}>{acc.name}</p>
                    <p className="text-xs truncate" style={{ color: "#8a99b0" }}>{acc.email}</p>
                  </div>
                  <button
                    onClick={() => assignStudent(acc)}
                    disabled={assigningStudentId === acc._id}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white cursor-pointer border-none transition-all disabled:opacity-50"
                    style={{ background: "linear-gradient(135deg,#2563eb,#4f46e5)" }}>
                    {assigningStudentId === acc._id ? "..." : "Assign"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // Assign Courses Modal
  const AssignCoursesModal = () => {
    const filteredCourses = allCourses.filter(c => {
      const q = courseSearch.toLowerCase();
      return !q || c.coursename?.toLowerCase().includes(q) || c.code?.toLowerCase().includes(q);
    });

    console.log('filteredCourses ',filteredCourses);
    

    const groups = ["A", "B", "C"];

    return (
      <div className="fixed inset-0 z-[10000] bg-black/40 backdrop-blur-sm flex justify-center items-center p-4">
        <div className="w-[600px] max-h-[80vh] rounded-2xl overflow-hidden" style={{ background: "#ffffff", border: "1px solid #dde3ed", boxShadow: "0 20px 60px rgba(15,23,42,0.15)" }}>
          {/* Header */}
          <div className="px-6 py-4 flex items-center justify-between" style={{ background: "#f7f9fc", borderBottom: "1px solid #eef2f7" }}>
            <div>
              <h4 className="text-lg font-bold" style={{ color: "#0f172a" }}>Assign Courses</h4>
              <p className="text-sm mt-0.5" style={{ color: "#8a99b0" }}>
                {user.name}
              </p>
            </div>
            <button onClick={() => setShowAssignCourseModal(false)}
              className="w-9 h-9 flex items-center justify-center rounded-xl transition-all border-none bg-transparent cursor-pointer"
              style={{ color: "#8a99b0" }}
              onMouseEnter={e => e.currentTarget.style.background = "#eef2f7"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
              <i className="fa-solid fa-xmark text-lg" />
            </button>
          </div>

          {/* Group selector */}
          <div className="px-6 py-4 border-b" style={{ borderColor: "#eef2f7" }}>
            <label className="text-xs font-bold uppercase tracking-widest mb-2 block" style={{ color: "#8a99b0" }}>Select Group</label>
            <div className="flex gap-2">
              {groups.map(g => (
                <button
                  key={g}
                  onClick={() => setSelectedGroup(g)}
                  className="px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer border-none transition-all"
                  style={{
                    background: selectedGroup === g ? "#2563eb" : "#f7f9fc",
                    color: selectedGroup === g ? "#fff" : "#0f172a",
                    border: selectedGroup === g ? "none" : "1px solid #eef2f7"
                  }}>
                  Group {g}
                </button>
              ))}
            </div>
          </div>

          {/* Search */}
          <div className="p-6 pb-4">
            <div className="relative">
              <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-sm pointer-events-none" style={{ color: "#8a99b0" }} />
              <input
                value={courseSearch}
                onChange={(e) => setCourseSearch(e.target.value)}
                type="text"
                placeholder="Search courses..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm outline-none transition-all"
                style={{ background: "#f7f9fc", border: "1px solid #eef2f7", color: "#0f172a" }}
                onFocus={e => e.currentTarget.style.borderColor = "#2563eb"}
                onBlur={e => e.currentTarget.style.borderColor = "#eef2f7"}
              />
            </div>
          </div>

          {/* Courses list */}
          <div className="px-6 pb-6 max-h-[400px] overflow-y-auto">
            {filteredCourses.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: "#f7f9fc", border: "1px solid #dde3ed" }}>
                  <i className="fa-solid fa-book-open text-xl" style={{ color: "#8a99b0" }} />
                </div>
                <p className="text-sm font-semibold" style={{ color: "#0f172a" }}>No courses found</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {filteredCourses.map((course, i) => {
                  const col = COLORS[i % COLORS.length];
                  return (
                    <div key={course.code} className="flex items-center gap-3 p-3 rounded-xl transition-all"
                      style={{ background: "#f7f9fc", border: "1px solid #eef2f7" }}>
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: `${col}15`, border: `1px solid ${col}25` }}>
                        <i className="fa-solid fa-book text-sm" style={{ color: col }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate" style={{ color: "#0f172a" }}>{course.coursename}</p>
                        <p className="text-xs truncate" style={{ color: "#8a99b0" }}>{`${ course.courseName } (${ course.code })`}</p>
                      </div>
                      <button
                        onClick={() => assignCourse(course)}
                        disabled={assigningCourseId === course.code || !selectedGroup}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white cursor-pointer border-none transition-all disabled:opacity-50"
                        style={{ background: "linear-gradient(135deg,#2563eb,#4f46e5)" }}>
                        {assigningCourseId === course.code ? "..." : "Assign"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Attendance Panel
  const AttendancePanel = () => {
    if (!attendanceCourse) return null;

    const totalPresent = attendanceStudents.reduce((sum, s) => 
      sum + getWeekAttendance(s, attendanceCourse).filter(Boolean).length, 0);
    const totalPossible = attendanceStudents.length * WEEKS;
    const overallPct = totalPossible > 0 ? Math.round((totalPresent / totalPossible) * 100) : 0;
    const oc = scoreColor(overallPct / 100);

    return (
      <div className="fixed inset-0 z-[10000] bg-black/40 backdrop-blur-sm flex justify-center items-center p-4">
        <div className="w-[95vw] max-w-[1200px] max-h-[90vh] rounded-2xl overflow-hidden" style={{ background: "#ffffff", border: "1px solid #dde3ed", boxShadow: "0 20px 60px rgba(15,23,42,0.15)" }}>
          {/* Header */}
          <div className="px-6 py-4 flex items-center justify-between" style={{ background: "#f7f9fc", borderBottom: "1px solid #eef2f7" }}>
            <div className="flex items-center gap-4">
              <div>
                <h4 className="text-lg font-bold" style={{ color: "#0f172a" }}>Attendance - {attendanceCourse.coursename}</h4>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full" style={{ background: "#dbeafe", color: "#1e40af" }}>
                    Group: {attendanceCourse.group}
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full" style={{ background: "#eef2f7", color: "#3d5068" }}>
                    {attendanceStudents.length} students
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs font-medium" style={{ color: "#8a99b0" }}>Overall</p>
                <p className="text-xl font-bold" style={{ color: oc.text }}>{overallPct}%</p>
              </div>
              <button onClick={() => setShowAttendance(false)}
                className="w-9 h-9 flex items-center justify-center rounded-xl transition-all border-none bg-transparent cursor-pointer"
                style={{ color: "#8a99b0" }}
                onMouseEnter={e => e.currentTarget.style.background = "#eef2f7"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                <i className="fa-solid fa-xmark text-lg" />
              </button>
            </div>
          </div>

          {/* Attendance table */}
          <div className="overflow-auto max-h-[calc(90vh-120px)]">
            <table className="w-full border-collapse">
              <thead>
                <tr style={{ background: "#f7f9fc", borderBottom: "1px solid #eef2f7" }}>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider sticky left-0 z-20 min-w-[180px]"
                    style={{ background: "#f7f9fc", color: "#8a99b0" }}>
                    Student
                  </th>
                  {Array.from({ length: WEEKS }, (_, i) => (
                    <th key={i} className="py-4 text-center text-xs font-bold uppercase tracking-wider min-w-[38px]"
                      style={{ color: "#8a99b0" }}>W{i + 1}</th>
                  ))}
                  <th className="px-5 py-4 text-center text-xs font-bold uppercase tracking-wider min-w-[90px]"
                    style={{ color: "#8a99b0" }}>Score</th>
                </tr>
              </thead>
              <tbody>
                {attendanceStudents.length === 0 ? (
                  <tr>
                    <td colSpan={WEEKS + 2} className="px-8 py-20 text-center">
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                          style={{ background: "#f7f9fc", border: "1px solid #dde3ed" }}>
                          <i className="fa-solid fa-users-slash text-2xl" style={{ color: "#8a99b0" }} />
                        </div>
                        <p className="text-sm font-semibold" style={{ color: "#0f172a" }}>No students enrolled</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  attendanceStudents.map((student, i) => {
                    const weeks = getWeekAttendance(student, attendanceCourse);
                    const presentCount = weeks.filter(Boolean).length;
                    const sc = scoreColor(presentCount);
                    const avatarColor = AVATAR_COLORS[i % AVATAR_COLORS.length];
                    const initials = student.studentname?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();

                    return (
                      <tr key={student._id || i}
                        style={{ borderBottom: "1px solid #f1f5f9" }}
                        onMouseEnter={e => e.currentTarget.style.background = "#f7f9fc"}
                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}>

                        {/* Name — sticky */}
                        <td className="px-5 py-3 sticky left-0 z-10"
                          style={{ background: "inherit" }}>
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-white"
                              style={{ background: avatarColor }}>
                              {initials}
                            </div>
                            <span className="text-sm font-semibold truncate max-w-[130px]" style={{ color: "#0f172a" }}>
                              {student.studentname}
                            </span>
                          </div>
                        </td>

                        {/* Week toggles */}
                        {weeks.map((attended, wi) => (
                          <td key={wi} className="py-3 text-center">
                            <button onClick={() => toggleWeek(student, attendanceCourse, wi)}
                              className="w-7 h-7 mx-auto rounded-lg flex items-center justify-center cursor-pointer transition-all duration-150 hover:scale-110 border-none"
                              style={{
                                background: attended ? "#059669" : "#f1f5f9",
                                border: attended ? "none" : "1px solid #dde3ed",
                                boxShadow: attended ? "0 2px 6px rgba(5,150,105,0.3)" : "none",
                              }}>
                              {attended
                                ? <i className="fa-solid fa-check text-white text-[9px]" />
                                : <i className="fa-solid fa-minus text-[9px]" style={{ color: "#c4cfe0" }} />}
                            </button>
                          </td>
                        ))}

                        {/* Score */}
                        <td className="px-5 py-3 text-center">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold"
                            style={{ background: sc.bg, border: `1px solid ${sc.border}`, color: sc.text }}>
                            {presentCount}
                            <span style={{ opacity: 0.6, fontWeight: 400 }}>/ {WEEKS}</span>
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen" style={{ background: "#eef2f7" }}>
      {/* Modals */}
      {showAssignModal && <AssignStudentsModal />}
      {showAssignCourseModal && <AssignCoursesModal />}
      {showAttendance && <AttendancePanel />}

      {/* ── Hero header ── */}
      <div className="relative overflow-hidden" style={{ background: "linear-gradient(135deg,#2563eb 0%,#4f46e5 60%,#7c3aed 100%)" }}>
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "radial-gradient(circle,#fff 1px,transparent 1px)", backgroundSize: "28px 28px" }} />
        <div className="relative z-10 max-w-[1400px] mx-auto px-6 py-8">
          <button onClick={() => navigate(-1)}
            className="flex items-center gap-2 mb-6 text-white/70 hover:text-white transition-colors cursor-pointer border-none bg-transparent text-sm font-medium">
            <i className="fa-solid fa-arrow-left text-xs" /> Back
          </button>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              {/* Avatar */}
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-bold text-white flex-shrink-0"
                style={{ background: "rgba(255,255,255,0.2)", border: "2px solid rgba(255,255,255,0.3)", backdropFilter: "blur(8px)" }}>
                {user.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-white">{user.name}</h1>
                <p className="text-white/70 text-sm mt-0.5">{user.email}</p>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
                    style={{ background: "rgba(255,255,255,0.15)", color: "#fff", border: "1px solid rgba(255,255,255,0.25)" }}>
                    <i className={`fa-solid ${roleIcon} text-[10px]`} /> {roleLabel}
                  </span>
                  {profData && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
                      style={{
                        background: profData.isActive ? "rgba(16,185,129,0.2)" : "rgba(239,68,68,0.2)",
                        color: profData.isActive ? "#6ee7b7" : "#fca5a5",
                        border: `1px solid ${profData.isActive ? "rgba(16,185,129,0.3)" : "rgba(239,68,68,0.3)"}`,
                      }}>
                      <span className={`w-1.5 h-1.5 rounded-full ${profData.isActive ? "bg-emerald-400" : "bg-red-400"} animate-pulse`} />
                      {profData.isActive ? "Active" : "Inactive"}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
                    style={{ background: "rgba(255,255,255,0.1)", color: "#fff", border: "1px solid rgba(255,255,255,0.15)" }}>
                    <i className="fa-solid fa-book text-[10px]" /> {courseCount} course{courseCount !== 1 ? "s" : ""}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            {profData && (
              <button onClick={toggleStatus}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white cursor-pointer border-none transition-all"
                style={{ background: profData.isActive ? "rgba(239,68,68,0.3)" : "rgba(16,185,129,0.3)", border: "1px solid rgba(255,255,255,0.2)" }}>
                <i className={`fa-solid ${profData.isActive ? "fa-pause" : "fa-play"} text-xs`} />
                {profData.isActive ? "Deactivate" : "Activate"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="max-w-[1400px] mx-auto px-6 py-4">
        <InstructionNote
          title="User Profile Management"
          instructions={[
            "View detailed user information and account status",
            "Manage assigned courses for professors",
            "Track student attendance records and statistics",
            "Use action buttons to activate/deactivate professors"
          ]}
          icon="fas fa-user-circle"
        />
      </div>

      {/* ── Content ── */}
      <div className="max-w-[1400px] mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── Left: Account info ── */}
          <div className="lg:col-span-1">
            <div className="rounded-2xl p-6" style={{ background: "#ffffff", border: "1px solid #dde3ed", boxShadow: "0 1px 4px rgba(15,23,42,0.07)" }}>
              <h3 className="text-sm font-bold uppercase tracking-widest mb-5" style={{ color: "#8a99b0" }}>Account Info</h3>
              <div className="flex flex-col gap-4">
                {[
                  { label: "Full Name",    value: user.name,                              icon: "fa-user"          },
                  { label: "Username",     value: user.username,                          icon: "fa-at"            },
                  { label: "Email",        value: user.email,                             icon: "fa-envelope"      },
                  { label: "Phone",        value: user.phoneNumber || "Not provided",     icon: "fa-phone"         },
                  { label: "Role",         value: roleLabel,                              icon: roleIcon           },
                ].map(({ label, value, icon }) => (
                  <div key={label} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{ background: "#eef2f7" }}>
                      <i className={`fa-solid ${icon} text-xs`} style={{ color: "#8a99b0" }} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "#8a99b0" }}>{label}</p>
                      <p className="text-sm font-semibold mt-0.5" style={{ color: "#0f172a" }}>{value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right: Courses ── */}
          <div className="lg:col-span-2">

            {/* Professor courses */}
            {user.role === "Doctor" && (
              <div className="rounded-2xl overflow-hidden" style={{ background: "#ffffff", border: "1px solid #dde3ed", boxShadow: "0 1px 4px rgba(15,23,42,0.07)" }}>
                <div className="px-6 py-4 flex items-center justify-between" style={{ background: "linear-gradient(135deg,#eff6ff,#f5f3ff)", borderBottom: "1px solid #dde3ed" }}>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg,#2563eb,#4f46e5)" }}>
                      <i className="fa-solid fa-chalkboard-user text-white text-sm" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold" style={{ color: "#0f172a" }}>Assigned Courses</h3>
                      <p className="text-xs" style={{ color: "#8a99b0" }}>{profData?.courses?.length || 0} courses</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ background: "#dbeafe", color: "#1e40af" }}>
                    {profData?.courses?.length || 0} total
                  </span>
                </div>

                <div className="p-5">
                  {!profData ? (
                    <div className="flex flex-col items-center justify-center py-12 gap-3">
                      <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: "#f7f9fc", border: "1px solid #dde3ed" }}>
                        <i className="fa-solid fa-user-slash text-xl" style={{ color: "#8a99b0" }} />
                      </div>
                      <p className="text-sm font-semibold" style={{ color: "#0f172a" }}>Professor profile not found</p>
                      <p className="text-xs text-center" style={{ color: "#8a99b0" }}>This account hasn't been linked to a professor profile yet.</p>
                    </div>
                  ) : coursesLoading ? (
                    <div className="flex flex-col gap-4">
                      {[1, 2].map(i => (
                        <div key={i} className="rounded-xl p-4 animate-pulse" style={{ background: "#f7f9fc", border: "1px solid #eef2f7" }}>
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 rounded-xl bg-slate-200" />
                            <div className="flex-1">
                              <div className="h-4 bg-slate-200 rounded w-1/2 mb-2" />
                              <div className="h-3 bg-slate-200 rounded w-1/3" />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            {[1,2,3,4].map(j => <div key={j} className="h-12 bg-slate-200 rounded-lg" />)}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : !profData.courses?.length ? (
                    <div className="flex flex-col items-center justify-center py-12 gap-3">
                      <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: "#f7f9fc", border: "1px solid #dde3ed" }}>
                        <i className="fa-solid fa-book-open text-xl" style={{ color: "#8a99b0" }} />
                      </div>
                      <p className="text-sm font-semibold" style={{ color: "#0f172a" }}>No courses assigned</p>
                      <p className="text-xs" style={{ color: "#8a99b0" }}>Assign courses to this professor.</p>
                      <button onClick={openAssignCourseModal}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-white cursor-pointer border-none"
                        style={{ background: "linear-gradient(135deg,#2563eb,#4f46e5)" }}>
                        Assign Courses
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4">
                      {profData.courses.map((course, i) => {
                        const col = COLORS[i % COLORS.length];
                        const key = `${course.code}_${course.group}`;
                        const students = studentsMap[key] || [];
                        return (
                          <div key={i} className="rounded-xl overflow-hidden" style={{ border: "1px solid #dde3ed" }}>
                            {/* Course header */}
                            <div className="px-4 py-3 flex items-center gap-3" style={{ background: "#f7f9fc", borderBottom: "1px solid #eef2f7" }}>
                              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                                style={{ background: `${col}15`, border: `1px solid ${col}25` }}>
                                <i className="fa-solid fa-book text-sm" style={{ color: col }} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <button
                                  onClick={() => openAttendance(course)}
                                  className="text-sm font-bold truncate cursor-pointer border-none bg-transparent p-0 text-left hover:underline transition-colors"
                                  style={{ color: "#0f172a" }}>
                                  {course.coursename}
                                </button>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-[10px] font-mono px-2 py-0.5 rounded" style={{ background: `${col}12`, color: col }}>{course.code}</span>
                                  <span className="text-[10px]" style={{ color: "#8a99b0" }}>Group {course.group}</span>
                                  <span className="text-[10px] font-semibold" style={{ color: "#059669" }}>{students.length} students</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => openAssignModal(course)}
                                  className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer border-none transition-all"
                                  style={{ background: "#dbeafe", color: "#1e40af" }}
                                  onMouseEnter={e => e.currentTarget.style.background = "#bfdbfe"}
                                  onMouseLeave={e => e.currentTarget.style.background = "#dbeafe"}
                                  title="Assign Students">
                                  <i className="fa-solid fa-user-plus text-xs" />
                                </button>
                                <button
                                  onClick={() => openAttendance(course)}
                                  className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer border-none transition-all"
                                  style={{ background: "#d1fae5", color: "#065f46" }}
                                  onMouseEnter={e => e.currentTarget.style.background = "#a7f3d0"}
                                  onMouseLeave={e => e.currentTarget.style.background = "#d1fae5"}
                                  title="View Attendance">
                                  <i className="fa-solid fa-chart-line text-xs" />
                                </button>
                              </div>
                            </div>

                            {/* Students grid */}
                            <div className="p-4">
                              {students.length === 0 ? (
                                <div className="flex items-center gap-3 py-3">
                                  <i className="fa-solid fa-users-slash text-sm" style={{ color: "#c4cfe0" }} />
                                  <p className="text-xs" style={{ color: "#8a99b0" }}>No students enrolled in this group yet.</p>
                                  <button onClick={() => navigate("/admin/stdCourse")}
                                    className="ml-auto text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer border-none"
                                    style={{ background: "#dbeafe", color: "#1e40af" }}>
                                    Assign Students
                                  </button>
                                </div>
                              ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {students.slice(0, 8).map((std, si) => (
                                    <div key={std._id || si} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all"
                                      style={{ background: "#f7f9fc", border: "1px solid #eef2f7" }}>
                                      <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0"
                                        style={{ background: COLORS[si % COLORS.length] }}>
                                        {(std.accountId?.name || std.studentname || "S")?.[0]?.toUpperCase()}
                                      </div>
                                      <div className="min-w-0">
                                        <p className="text-xs font-semibold truncate" style={{ color: "#0f172a" }}>
                                          {std.accountId?.name || std.studentname || "Unknown"}
                                        </p>
                                        <p className="text-[10px] truncate" style={{ color: "#8a99b0" }}>
                                          {std.accountId?.email || "—"}
                                        </p>
                                      </div>
                                    </div>
                                  ))}
                                  {students.length > 8 && (
                                    <div className="flex items-center justify-center px-3 py-2.5 rounded-xl"
                                      style={{ background: "#f7f9fc", border: "1px solid #eef2f7" }}>
                                      <p className="text-xs font-semibold" style={{ color: "#8a99b0" }}>+{students.length - 8} more</p>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Student courses */}
            {user.role === "Student" && (
              <div className="rounded-2xl overflow-hidden" style={{ background: "#ffffff", border: "1px solid #dde3ed", boxShadow: "0 1px 4px rgba(15,23,42,0.07)" }}>
                <div className="px-6 py-4 flex items-center justify-between" style={{ background: "linear-gradient(135deg,#f0fdf4,#ecfdf5)", borderBottom: "1px solid #dde3ed" }}>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg,#059669,#0ea5e9)" }}>
                      <i className="fa-solid fa-graduation-cap text-white text-sm" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold" style={{ color: "#0f172a" }}>Enrolled Courses</h3>
                      <p className="text-xs" style={{ color: "#8a99b0" }}>{studentData?.courses?.length || 0} courses</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ background: "#d1fae5", color: "#065f46" }}>
                    {studentData?.courses?.length || 0} enrolled
                  </span>
                </div>

                <div className="p-5">
                  {!studentData?.courses?.length ? (
                    <div className="flex flex-col items-center justify-center py-12 gap-3">
                      <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: "#f7f9fc", border: "1px solid #dde3ed" }}>
                        <i className="fa-solid fa-book-open text-xl" style={{ color: "#8a99b0" }} />
                      </div>
                      <p className="text-sm font-semibold" style={{ color: "#0f172a" }}>No courses enrolled</p>
                      <button onClick={() => navigate("/admin/stdCourse")}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-white cursor-pointer border-none"
                        style={{ background: "linear-gradient(135deg,#059669,#0ea5e9)" }}>
                        Enroll in Courses
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {studentData.courses.map((c, i) => {
                        const col = COLORS[i % COLORS.length];
                        return (
                          <div key={i} className="rounded-xl p-4" style={{ background: "#f7f9fc", border: "1px solid #eef2f7" }}>
                            <div className="flex items-start gap-3">
                              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                                style={{ background: `${col}15`, border: `1px solid ${col}25` }}>
                                <i className="fa-solid fa-book text-sm" style={{ color: col }} />
                              </div>
                              <div>
                                <p className="text-sm font-bold" style={{ color: "#0f172a" }}>{c.coursename}</p>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-[10px] font-mono px-2 py-0.5 rounded" style={{ background: `${col}12`, color: col }}>{c.code}</span>
                                  <span className="text-[10px]" style={{ color: "#8a99b0" }}>Group {c.group}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Admin */}
            {user.role === "Admin" && (
              <div className="rounded-2xl p-8 flex flex-col items-center justify-center text-center"
                style={{ background: "#ffffff", border: "1px solid #dde3ed", boxShadow: "0 1px 4px rgba(15,23,42,0.07)" }}>
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                  style={{ background: "#fef3c7", border: "1px solid #fde68a" }}>
                  <i className="fa-solid fa-crown text-2xl text-amber-500" />
                </div>
                <h3 className="text-base font-bold mb-1" style={{ color: "#0f172a" }}>System Administrator</h3>
                <p className="text-sm" style={{ color: "#8a99b0" }}>This user has full administrative access to the system.</p>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};
