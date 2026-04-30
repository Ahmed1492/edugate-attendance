import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { studentAPI, attendanceAPI } from "../../services/api";
import Swal from "sweetalert2";

const WEEKS = 14;

export const StudentAttendance = () => {
  const { group: groupId, coursename: courseName } = useParams();
  const [allStudents, setAllStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadStudents = async () => {
    try {
      setLoading(true);
      const response = await studentAPI.getAll();
      if (response.success) {
        const filtered = response.data.filter((std) =>
          std.courses?.some((c) => c.coursename === courseName && c.group === groupId)
        );
        setAllStudents(filtered);
      }
    } catch (error) { console.error("Error loading students:", error); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadStudents(); }, [courseName, groupId]);

  const getWeekAttendance = (student) => {
    const courseIndex = student.courses.findIndex((c) => c.coursename === courseName && c.group === groupId);
    if (courseIndex === -1) return new Array(WEEKS).fill(false);
    const raw = student?.studentAttend;
    if (!raw || !Array.isArray(raw) || !raw[courseIndex]) return new Array(WEEKS).fill(false);
    const weeks = raw[courseIndex];
    const result = new Array(WEEKS).fill(false);
    for (let i = 0; i < WEEKS; i++) result[i] = weeks[i] === true;
    return result;
  };

  const toggleWeek = async (student, weekIndex) => {
    const courseIndex = student.courses.findIndex((c) => c.coursename === courseName && c.group === groupId);
    if (courseIndex === -1) return;
    const currentWeeks = getWeekAttendance(student);
    const newValue = !currentWeeks[weekIndex];
    try {
      await attendanceAPI.update(student._id, courseIndex, weekIndex, newValue);
      setAllStudents((prev) => prev.map((s) => {
        if (s._id === student._id) {
          const newAttend = [...(s.studentAttend || [])];
          if (!newAttend[courseIndex]) newAttend[courseIndex] = new Array(WEEKS).fill(false);
          newAttend[courseIndex][weekIndex] = newValue;
          return { ...s, studentAttend: newAttend };
        }
        return s;
      }));
    } catch (error) {
      Swal.fire({ icon: "error", title: "Error", text: "Failed to update attendance" });
    }
  };

  if (loading) return (
    <div className="min-h-screen t-page flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-[3px] border-blue-200 border-t-blue-500 rounded-full animate-spin"></div>
        <p className="t-text-muted text-sm font-medium">Loading attendance data...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen t-page p-8 pt-24">
      <div className="max-w-[1400px] mx-auto">
        <div className="mb-6">
          <h2 className="text-2xl font-bold t-text-primary mb-1">{courseName}</h2>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-full">
            <i className="fa-solid fa-users text-blue-500 text-xs" />
            <span className="text-blue-600 font-semibold text-sm">Group: {groupId}</span>
          </div>
        </div>

        <div className="t-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="t-table-head">
                  <th className="px-5 py-4 text-left text-xs font-semibold t-text-muted uppercase tracking-wider sticky left-0 t-muted z-10 min-w-[180px]">Student Name</th>
                  <th className="px-4 py-4 text-left text-xs font-semibold t-text-muted uppercase tracking-wider min-w-[80px]">ID</th>
                  {Array.from({ length: WEEKS }, (_, i) => (
                    <th key={i} className="px-2 py-4 text-center text-xs font-semibold t-text-muted uppercase tracking-wider min-w-[40px]">W{i + 1}</th>
                  ))}
                  <th className="px-5 py-4 text-center text-xs font-semibold t-text-muted uppercase tracking-wider min-w-[80px]">Score</th>
                </tr>
              </thead>
              <tbody>
                {allStudents.map((student, i) => {
                  const weeks = getWeekAttendance(student);
                  const presentCount = weeks.filter(Boolean).length;
                  return (
                    <tr key={student._id || i} className="t-table-row">
                      <td className="px-5 py-4 font-semibold text-sm t-text-primary sticky left-0 t-card transition-colors z-10">{student.studentname}</td>
                      <td className="px-4 py-4 font-mono t-text-muted text-xs">{student.accountId?.username || "—"}</td>
                      {weeks.map((attended, wi) => (
                        <td key={wi} className="px-2 py-4 text-center">
                          <div
                            onClick={() => toggleWeek(student, wi)}
                            className={`w-7 h-7 mx-auto rounded-full flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-110 ${attended ? "bg-emerald-100 border-2 border-emerald-400" : "t-muted border-2 t-border hover:border-slate-300"}`}
                          >
                            <div className={`w-2.5 h-2.5 rounded-full ${attended ? "bg-emerald-500" : "bg-slate-300"}`}></div>
                          </div>
                        </td>
                      ))}
                      <td className="px-5 py-4 text-center">
                        <div className="inline-flex flex-col items-center">
                          <span className={`text-sm font-bold ${presentCount > WEEKS / 2 ? "text-emerald-600" : "text-red-500"}`}>{presentCount}</span>
                          <span className="text-xs t-text-muted font-medium">/ {WEEKS}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {allStudents.length === 0 && (
                  <tr>
                    <td colSpan={WEEKS + 3} className="px-8 py-20 text-center">
                      <div className="flex flex-col items-center gap-3 t-text-muted">
                        <i className="fa-solid fa-users-slash text-4xl"></i>
                        <p className="text-base font-medium">No students enrolled in this course/group.</p>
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
