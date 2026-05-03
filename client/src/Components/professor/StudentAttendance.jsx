import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { studentAPI, attendanceAPI } from "../../services/api";
import Swal from "sweetalert2";

const WEEKS = 14;

export const StudentAttendance = () => {
  const { group: groupId, coursename: courseName } = useParams();
  const [allStudents, setAllStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadStudents = async () => {
    try {
      setLoading(true);
      const response = await studentAPI.getAll();
      if (response.success) {
        const filtered = response.data.filter((std) =>
          std.courses?.some(
            (c) => c.coursename === courseName && c.group === groupId,
          ),
        );
        setAllStudents(filtered);
      }
    } catch (error) {
      console.error("Error loading students:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, [courseName, groupId]);

  const getWeekAttendance = (student) => {
    const courseIndex = student.courses.findIndex(
      (c) => c.coursename === courseName && c.group === groupId,
    );
    if (courseIndex === -1) return new Array(WEEKS).fill(false);
    const raw = student?.studentAttend;
    if (!raw || !Array.isArray(raw) || !raw[courseIndex])
      return new Array(WEEKS).fill(false);
    const weeks = raw[courseIndex];
    const result = new Array(WEEKS).fill(false);
    for (let i = 0; i < WEEKS; i++) result[i] = weeks[i] === true;
    return result;
  };

  const toggleWeek = async (student, weekIndex) => {
    const courseIndex = student.courses.findIndex(
      (c) => c.coursename === courseName && c.group === groupId,
    );
    if (courseIndex === -1) return;
    const currentWeeks = getWeekAttendance(student);
    const newValue = !currentWeeks[weekIndex];
    try {
      await attendanceAPI.update(student._id, courseIndex, weekIndex, newValue);
      setAllStudents((prev) =>
        prev.map((s) => {
          if (s._id === student._id) {
            const newAttend = [...(s.studentAttend || [])];
            if (!newAttend[courseIndex])
              newAttend[courseIndex] = new Array(WEEKS).fill(false);
            newAttend[courseIndex][weekIndex] = newValue;
            return { ...s, studentAttend: newAttend };
          }
          return s;
        }),
      );
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to update attendance",
      });
    }
  };

  const getScoreColor = (count) => {
    const pct = count / WEEKS;
    if (pct >= 0.75)
      return {
        text: "text-emerald-600",
        bg: "bg-emerald-50 border-emerald-200",
      };
    if (pct >= 0.5)
      return { text: "text-amber-600", bg: "bg-amber-50 border-amber-200" };
    return { text: "text-red-500", bg: "bg-red-50 border-red-200" };
  };

  if (loading)
    return (
      <div className="min-h-screen t-page flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-[3px] border-blue-200 border-t-blue-500 rounded-full animate-spin" />
          <p className="t-text-muted text-sm font-medium">
            Loading attendance data…
          </p>
        </div>
      </div>
    );

  const totalPresent = allStudents.reduce(
    (sum, s) => sum + getWeekAttendance(s).filter(Boolean).length,
    0,
  );
  const totalPossible = allStudents.length * WEEKS;
  const overallPct =
    totalPossible > 0 ? Math.round((totalPresent / totalPossible) * 100) : 0;
  const overallColor = getScoreColor(overallPct / 100);

  return (
    <div className="min-h-screen t-page">
      <div className="max-w-[1500px] mx-auto px-4 md:px-8 py-6 pt-20 flex flex-col gap-5">
        {/* Header */}
        <div className=" rounded-lg t-card px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="w-9 h-9 rounded-xl t-icon-btn flex items-center justify-center t-text-muted transition-all cursor-pointer border-none flex-shrink-0"
            >
              <i className="fa-solid fa-arrow-left text-sm" />
            </button>
            <div>
              <h2 className="text-lg md:text-xl font-bold  leading-tight">
                {courseName}
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-blue-50 border border-blue-200 rounded-full">
                  <i className="fa-solid fa-users text-blue-500 text-[10px]" />
                  <span className="text-blue-600 font-semibold text-xs">
                    Group: {groupId}
                  </span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 t-muted rounded-full">
                  <i className="fa-solid fa-user-graduate t-text-muted text-[10px]" />
                  <span className="t-text-muted font-semibold text-xs">
                    {allStudents.length} students
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Overall stat */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs t-text-muted font-medium">
                Overall Attendance
              </p>
              <p className={`text-2xl font-bold ${overallColor.text}`}>
                {overallPct}%
              </p>
            </div>
            <div
              className="w-12 h-12 rounded-lg t-card flex items-center justify-center flex-shrink-0"
              style={{
                background: "linear-gradient(135deg,#2563eb,#4f46e5)",
                boxShadow: "0 4px 14px rgba(37,99,235,0.3)",
              }}
            >
              <i className="fa-solid fa-chart-line text-white text-sm" />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className=" rounded-lg t-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="t-table-head">
                  {/* Sticky header cell — must use t-table-head to match row bg */}
                  <th className="px-5 py-4 text-left text-xs font-semibold t-text-muted uppercase tracking-wider sticky left-0 z-20 t-table-head min-w-[180px]">
                    Student
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-semibold t-text-muted uppercase tracking-wider min-w-[90px]">
                    ID
                  </th>
                  {Array.from({ length: WEEKS }, (_, i) => (
                    <th
                      key={i}
                      className="py-4 text-center text-xs font-semibold t-text-muted uppercase tracking-wider min-w-[38px]"
                    >
                      W{i + 1}
                    </th>
                  ))}
                  <th className="px-5 py-4 text-center text-xs font-semibold t-text-muted uppercase tracking-wider min-w-[90px]">
                    Score
                  </th>
                </tr>
              </thead>
              <tbody>
                {allStudents.map((student, i) => {
                  const weeks = getWeekAttendance(student);
                  const presentCount = weeks.filter(Boolean).length;
                  const scoreColor = getScoreColor(presentCount);
                  const initials = student.studentname
                    ?.split(" ")
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();

                  return (
                    <tr key={student._id || i} className="t-table-row">
                      {/* Sticky body cell — must use t-table-row to match row bg */}
                      <td className="px-5 py-3 sticky left-0 z-10 t-table-row">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-7 h-7 rounded-lg t-card flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-white"
                            style={{
                              background: `hsl(${(i * 47) % 360}, 60%, 55%)`,
                            }}
                          >
                            {initials}
                          </div>
                          <span className="text-sm font-semibold  truncate max-w-[130px]">
                            {student.studentname}
                          </span>
                        </div>
                      </td>

                      {/* ID */}
                      <td className="px-4 py-3 font-mono t-text-muted text-xs">
                        {student.accountId?.username || "—"}
                      </td>

                      {/* Week toggles */}
                      {weeks.map((attended, wi) => (
                        <td key={wi} className="py-3 text-center">
                          <button
                            onClick={() => toggleWeek(student, wi)}
                            className={`w-7 h-7 mx-auto rounded-lg t-card flex items-center justify-center cursor-pointer transition-all duration-150 hover:scale-110 border-none ${
                              attended
                                ? "bg-emerald-500 shadow-sm shadow-emerald-200"
                                : "t-muted t-border hover:border-slate-300"
                            }`}
                          >
                            {attended ? (
                              <i className="fa-solid fa-check text-white text-[9px]" />
                            ) : (
                              <i className="fa-solid fa-minus t-text-muted text-[9px]" />
                            )}
                          </button>
                        </td>
                      ))}

                      {/* Score */}
                      <td className="px-5 py-3 text-center">
                        <div
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg t-card border text-xs font-bold ${scoreColor.bg} ${scoreColor.text}`}
                        >
                          {presentCount}
                          <span className="font-normal opacity-60">
                            / {WEEKS}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {allStudents.length === 0 && (
                  <tr>
                    <td colSpan={WEEKS + 3} className="px-8 py-20 text-center">
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-16 h-16 rounded-lg t-card bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                          <i className="fa-solid fa-users-slash text-2xl text-slate-400" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold ">
                            No students enrolled
                          </p>
                          <p className="text-xs t-text-muted mt-1">
                            No students found for this course and group
                          </p>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
