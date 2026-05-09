import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { studentAPI, attendanceAPI } from "../../services/api";
import Swal from "sweetalert2";
import InstructionNote from "../shared/InstructionNote";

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

export const StudentAttendance = () => {
  const { group: groupId, coursename: courseName } = useParams();
  const [allStudents, setAllStudents] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);
  const [sortKey, setSortKey]         = useState("name");
  const [sortDir, setSortDir]         = useState("asc");
  const [search, setSearch]           = useState("");
  const navigate = useNavigate();

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };

  const loadStudents = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await studentAPI.getByCourseAndGroup(courseName, groupId);
      if (response.success) {
        setAllStudents(response.data);
        console.log(`Found ${response.data.length} students for course ${courseName}, group ${groupId}`);
      } else {
        setError("Failed to load students.");
      }
    } catch (err) {
      console.error("Error loading students:", err);
      setError("Could not connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadStudents(); }, [courseName, groupId]);

  const getWeekAttendance = (student) => {
    const idx = student.courses.findIndex(c => 
      (c.coursename === courseName || c.code === courseName) && c.group === groupId
    );
    if (idx === -1) return new Array(WEEKS).fill(false);
    const raw = student?.studentAttend;
    if (!raw || !Array.isArray(raw) || !raw[idx]) return new Array(WEEKS).fill(false);
    const result = new Array(WEEKS).fill(false);
    for (let i = 0; i < WEEKS; i++) result[i] = raw[idx][i] === true;
    return result;
  };

  const toggleWeek = async (student, weekIndex) => {
    const idx = student.courses.findIndex(c => 
      (c.coursename === courseName || c.code === courseName) && c.group === groupId
    );
    if (idx === -1) return;

    const weeks = getWeekAttendance(student);
    const newValue = !weeks[weekIndex];

    try {
      await attendanceAPI.update(student._id, idx, weekIndex, newValue);
      setAllStudents(prev => prev.map(s => {
        if (s._id !== student._id) return s;
        const newAttend = [...(s.studentAttend || [])];
        if (!newAttend[idx]) newAttend[idx] = new Array(WEEKS).fill(false);
        newAttend[idx][weekIndex] = newValue;
        return { ...s, studentAttend: newAttend };
      }));

      // Toast alert — top-right, auto-dismiss, no click needed
      Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 1800,
        timerProgressBar: true,
        didOpen: (toast) => {
          toast.onmouseenter = Swal.stopTimer;
          toast.onmouseleave = Swal.resumeTimer;
        },
      }).fire({
        icon: newValue ? "success" : "info",
        title: newValue
          ? `<span style="font-size:13px"><b>${student.studentname}</b> marked <span style="color:#059669">Present</span> — Week ${weekIndex + 1}</span>`
          : `<span style="font-size:13px"><b>${student.studentname}</b> marked <span style="color:#6b7280">Absent</span> — Week ${weekIndex + 1}</span>`,
      });
    } catch (error) {
      console.error('Failed to update attendance:', error);
      Swal.fire({ icon: "error", title: "Error", text: "Failed to update attendance" });
    }
  };

  // ── Loading ──
  if (loading) return (
    <div className="flex items-center justify-center h-full min-h-screen" style={{ background: "#eef2f7" }}>
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-[3px] border-blue-200 border-t-blue-500 rounded-full animate-spin" />
        <p className="text-sm font-medium" style={{ color: "#8a99b0" }}>Loading attendance data…</p>
      </div>
    </div>
  );

  // ── Error ──
  if (error) return (
    <div className="flex items-center justify-center h-full min-h-screen" style={{ background: "#eef2f7" }}>
      <div className="flex flex-col items-center gap-4 text-center max-w-sm px-6">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: "#fee2e2", border: "1px solid #fca5a5" }}>
          <i className="fa-solid fa-triangle-exclamation text-2xl text-red-500" />
        </div>
        <div>
          <p className="text-base font-bold" style={{ color: "#0f172a" }}>Something went wrong</p>
          <p className="text-sm mt-1" style={{ color: "#8a99b0" }}>{error}</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => navigate(-1)}
            className="px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer border-none transition-all"
            style={{ background: "#eef2f7", color: "#3d5068" }}>
            ← Go Back
          </button>
          <button onClick={loadStudents}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-white cursor-pointer border-none transition-all"
            style={{ background: "linear-gradient(135deg,#2563eb,#4f46e5)" }}>
            Try Again
          </button>
        </div>
      </div>
    </div>
  );

  // ── Stats ──
  const totalPresent  = allStudents.reduce((sum, s) => sum + getWeekAttendance(s).filter(Boolean).length, 0);
  const totalPossible = allStudents.length * WEEKS;
  const overallPct    = totalPossible > 0 ? Math.round((totalPresent / totalPossible) * 100) : 0;
  const oc            = scoreColor(overallPct / 100);

  return (
    <div className="min-h-screen p-6 md:p-8 flex flex-col gap-5" style={{ background: "#eef2f7" }}>

      {/* ── Page header ── */}
      <div className="rounded-2xl px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{ background: "#ffffff", border: "1px solid #dde3ed", boxShadow: "0 1px 4px rgba(15,23,42,0.07)" }}>
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer border-none transition-all flex-shrink-0"
            style={{ background: "#eef2f7", color: "#3d5068" }}
            onMouseEnter={e => e.currentTarget.style.background = "#dde3ed"}
            onMouseLeave={e => e.currentTarget.style.background = "#eef2f7"}>
            <i className="fa-solid fa-arrow-left text-sm" />
          </button>
          <div>
            <h2 className="text-lg md:text-xl font-bold leading-tight" style={{ color: "#0f172a" }}>{courseName}</h2>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold"
                style={{ background: "#dbeafe", color: "#1e40af" }}>
                <i className="fa-solid fa-users text-[10px]" /> Group: {groupId}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold"
                style={{ background: "#eef2f7", color: "#3d5068" }}>
                <i className="fa-solid fa-user-graduate text-[10px]" /> {allStudents.length} students
              </span>
            </div>
          </div>
        </div>

        {/* Overall stat */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-medium" style={{ color: "#8a99b0" }}>Overall Attendance</p>
            <p className="text-2xl font-bold" style={{ color: oc.text }}>{overallPct}%</p>
          </div>
          <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: "linear-gradient(135deg,#2563eb,#4f46e5)", boxShadow: "0 4px 14px rgba(37,99,235,0.3)" }}>
            <i className="fa-solid fa-chart-line text-white text-sm" />
          </div>
        </div>
      </div>
      {/* Instructions */}
      <InstructionNote
        title="Student Attendance Management"
        instructions={[
          "View attendance records for all students in this course",
          "Click on attendance checkboxes to mark student presence",
          "Toggle individual week attendance for each student",
          "Monitor overall attendance statistics and trends"
        ]}
        icon="fas fa-clipboard-user"
      />
      {/* ── Summary stats ── */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Students",    value: allStudents.length, icon: "fa-users",          color: "#2563eb" },
          { label: "Present",     value: totalPresent,       icon: "fa-circle-check",   color: "#059669" },
          { label: "Attendance",  value: `${overallPct}%`,   icon: "fa-chart-pie",      color: oc.text   },
        ].map(({ label, value, icon, color }) => (
          <div key={label} className="rounded-2xl p-4 flex items-center gap-3"
            style={{ background: "#ffffff", border: "1px solid #dde3ed", boxShadow: "0 1px 4px rgba(15,23,42,0.07)" }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
              <i className={`fa-solid ${icon} text-sm`} style={{ color }} />
            </div>
            <div>
              <p className="text-xl font-bold leading-none" style={{ color: "#0f172a" }}>{value}</p>
              <p className="text-xs mt-0.5" style={{ color: "#8a99b0" }}>{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Attendance table ── */}
      <div className="rounded-2xl overflow-hidden"
        style={{ background: "#ffffff", border: "1px solid #dde3ed", boxShadow: "0 1px 4px rgba(15,23,42,0.07)" }}>

        {/* Table toolbar */}
        <div className="px-5 py-3 flex items-center justify-between" style={{ borderBottom: "1px solid #eef2f7" }}>
          <p className="text-xs font-semibold" style={{ color: "#8a99b0" }}>
            {search
              ? `${allStudents.filter(s => s.studentname?.toLowerCase().includes(search.toLowerCase())).length} of ${allStudents.length} students`
              : `${allStudents.length} students`}
          </p>
          <div className="flex items-center gap-2">
            {/* Search */}
            <div className="relative">
              <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-xs pointer-events-none" style={{ color: "#8a99b0" }} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                type="text"
                placeholder="Search student..."
                className="pl-8 pr-4 py-1.5 rounded-xl text-xs outline-none transition-all"
                style={{ background: "#f7f9fc", border: "1px solid #dde3ed", color: "#0f172a", width: "180px" }}
                onFocus={e => e.currentTarget.style.borderColor = "#2563eb"}
                onBlur={e => e.currentTarget.style.borderColor = "#dde3ed"}
              />
              {search && (
                <button onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 border-none bg-transparent cursor-pointer p-0"
                  style={{ color: "#8a99b0" }}>
                  <i className="fa-solid fa-xmark text-[10px]" />
                </button>
              )}
            </div>
            {/* Sort */}
            <div className="flex items-center gap-1 p-1 rounded-xl" style={{ background: "#f7f9fc", border: "1px solid #dde3ed" }}>
              {[
                { key: "name",  label: "Name",  icon: "fa-arrow-down-a-z" },
                { key: "score", label: "Score", icon: "fa-chart-pie" },
              ].map(({ key, label, icon }) => (
                <button key={key} onClick={() => toggleSort(key)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border-none"
                  style={{ background: sortKey === key ? "#ffffff" : "transparent", color: sortKey === key ? "#0f172a" : "#8a99b0", boxShadow: sortKey === key ? "0 1px 3px rgba(15,23,42,0.08)" : "none" }}>
                  <i className={`fa-solid ${icon} text-[10px]`} />
                  {label}
                  {sortKey === key && <i className={`fa-solid fa-arrow-${sortDir === "asc" ? "up" : "down"} text-[9px]`} style={{ color: "#2563eb" }} />}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr style={{ background: "#f7f9fc", borderBottom: "1px solid #eef2f7" }}>
                <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider sticky left-0 z-20 min-w-[180px]"
                  style={{ background: "#f7f9fc", color: "#8a99b0" }}>
                  Student
                </th>
                <th className="px-4 py-4 text-left text-xs font-bold uppercase tracking-wider min-w-[90px]"
                  style={{ color: "#8a99b0" }}>ID</th>
                {Array.from({ length: WEEKS }, (_, i) => (
                  <th key={i} className="py-4 text-center text-xs font-bold uppercase tracking-wider min-w-[38px]"
                    style={{ color: "#8a99b0" }}>W{i + 1}</th>
                ))}
                <th className="px-5 py-4 text-center text-xs font-bold uppercase tracking-wider min-w-[90px]"
                  style={{ color: "#8a99b0" }}>Score</th>
              </tr>
            </thead>
            <tbody>
              {allStudents.length === 0 ? (
                <tr>
                  <td colSpan={WEEKS + 3} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                        style={{ background: "#f7f9fc", border: "1px solid #dde3ed" }}>
                        <i className="fa-solid fa-users-slash text-2xl" style={{ color: "#8a99b0" }} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold" style={{ color: "#0f172a" }}>No students enrolled</p>
                        <p className="text-xs mt-1" style={{ color: "#8a99b0" }}>No students found for this course and group</p>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                [...allStudents]
                  .filter(s => !search || s.studentname?.toLowerCase().includes(search.toLowerCase()))
                  .sort((a, b) => {
                    if (sortKey === "name") {
                      const valA = a.studentname?.toLowerCase() || "";
                      const valB = b.studentname?.toLowerCase() || "";
                      return sortDir === "asc" ? valA.localeCompare(valB) : valB.localeCompare(valA);
                    } else {
                      const scoreA = getWeekAttendance(a).filter(Boolean).length;
                      const scoreB = getWeekAttendance(b).filter(Boolean).length;
                      return sortDir === "asc" ? scoreA - scoreB : scoreB - scoreA;
                    }
                  })
                  .map((student, i) => {
                  const weeks        = getWeekAttendance(student);
                  const presentCount = weeks.filter(Boolean).length;
                  const sc           = scoreColor(presentCount);
                  const avatarColor  = AVATAR_COLORS[i % AVATAR_COLORS.length];
                  const initials     = student.studentname?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();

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

                      {/* ID */}
                      <td className="px-4 py-3 font-mono text-xs" style={{ color: "#8a99b0" }}>
                        {student.accountId?.username || "—"}
                      </td>

                      {/* Week toggles */}
                      {weeks.map((attended, wi) => (
                        <td key={wi} className="py-3 text-center">
                          <button onClick={() => toggleWeek(student, wi)}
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
