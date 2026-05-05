import React, { useEffect, useState } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import InstructionNote from "../shared/InstructionNote";

const COLORS = ["#2563eb","#7c3aed","#059669","#d97706","#db2777"];

export const ProfessorAttendancePage = () => {
  const { prof } = useOutletContext();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleCourseClick = (course) => {
    navigate(`/prof/Attendance/${course.code}/${course.group}`);
  };

  const courseCount = prof?.courses?.length || 0;

  if (!prof) {
    return (
      <div className="min-h-screen bg-[#eef2f7] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
          <p className="text-[#8a99b0] font-medium">Loading professor data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 flex flex-col gap-6" style={{ background: "#eef2f7", minHeight: "100vh" }}>
      {/* Page header */}
  <div className="p-6 rounded-2xl 
  bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 
  shadow-[0_10px_30px_rgba(0,0,0,0.1)] text-white">

  <h1 className="text-2xl font-bold tracking-tight">
    Attendance Repositories
  </h1>

  <p className="text-sm text-white/80 mt-1">
    Select a subject to view detailed attendance logs and analytics
  </p>

</div>

      {/* Instructions */}
      <InstructionNote
        title="Attendance Management Guide"
        instructions={[
          "Select a course to view detailed attendance records",
          "Navigate through different courses to track student participation",
          "Monitor attendance patterns and identify trends",
          "Use this data for grading and performance evaluation"
        ]}
        icon="fas fa-clipboard-check"
      />

      {courseCount === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: "#f7f9fc", border: "1px solid #dde3ed" }}>
            <i className="fa-solid fa-book-open text-2xl" style={{ color: "#8a99b0" }} />
          </div>
          <div className="text-center">
            <p className="text-lg font-semibold" style={{ color: "#0f172a" }}>No courses found</p>
            <p className="text-sm mt-2" style={{ color: "#8a99b0" }}>Add courses from the My Subjects page to manage attendance</p>
            <button 
              onClick={() => navigate('/prof/subjects')}
              className="mt-4 px-6 py-2 text-white text-sm font-bold rounded-xl transition-all active:scale-[0.98] border-none cursor-pointer"
              style={{ background: "linear-gradient(135deg,#2563eb,#4f46e5)", boxShadow: "0 4px 16px rgba(37,99,235,0.25)" }}
            >
              Go to My Subjects
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {prof.courses.map((course, index) => {
            const col = COLORS[index % COLORS.length];
            return (
              <div
                key={index}
                onClick={() => handleCourseClick(course)}
                className="rounded-2xl overflow-hidden cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 group"
                style={{ background: "#ffffff", border: "1px solid #dde3ed", boxShadow: "0 1px 4px rgba(15,23,42,0.07)" }}
              >
                <div className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: `${col}15`, border: `1px solid ${col}25` }}>
                      <i className="fa-solid fa-folder-open text-lg" style={{ color: col }} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold mb-1" style={{ color: "#0f172a" }}>
                        {course.coursename}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono px-2 py-0.5 rounded" style={{ background: `${col}12`, color: col }}>
                          {course.code}
                        </span>
                        <span className="text-xs" style={{ color: "#8a99b0" }}>
                          Group {course.group}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t" style={{ borderColor: "#eef2f7" }}>
                    <div className="px-3 py-1 rounded-full" style={{ background: "#d1fae5", color: "#065f46" }}>
                      <span className="text-[10px] font-bold uppercase tracking-widest">Active Subject</span>
                    </div>
                    <div className="flex items-center gap-1" style={{ color: "#8a99b0" }}>
                      <span className="text-xs">View Attendance</span>
                      <i className="fa-solid fa-chevron-right text-xs group-hover:translate-x-1 transition-all"></i>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
