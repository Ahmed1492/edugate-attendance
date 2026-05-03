import React, { useState } from "react";
import Swal from "sweetalert2";
import { professorAPI } from "../../services/api";

export const AdminProfessorCourseDeleteSubject = ({
  targetProfToDeleteCourses,
  setIsDeleteSubjectMode,
  onCourseDeleted,
}) => {
  const [selectedCode, setSelectedCode] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCourseSelect = (e) => {
    setSelectedCode(e.target.value);
  };

  const deleteSubject = async () => {
    if (!selectedCode) {
      Swal.fire({
        title: "Selection Required",
        text: "Please select a subject to remove from this professor",
        icon: "warning",
        background: "#1e293b",
        color: "#f8fafc",
      });
      return;
    }

    try {
      setLoading(true);
      await professorAPI.removeCourse(
        targetProfToDeleteCourses._id,
        selectedCode,
      );
      await Swal.fire({
        icon: "success",
        title: "Subject Removed",
        text: "The professor's assignment has been deleted",
        showConfirmButton: false,
        timer: 1500,
        background: "#1e293b",
        color: "#f8fafc",
      });
      setIsDeleteSubjectMode(false);
      if (onCourseDeleted) onCourseDeleted();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Operation Failed",
        text: error.message || "Failed to remove course assignment",
        background: "#1e293b",
        color: "#f8fafc",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed top-0 left-0 w-screen h-screen z-[10000] bg-[#020617]/80 backdrop-blur-[8px] flex justify-center items-center p-6">
      <div className="w-full max-w-[480px] bg-slate-900/90 backdrop-blur-[40px] rounded-[40px] p-10 border border-white/10 shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="flex justify-between items-center mb-8 border-b border-white/5 pb-8">
          <div className="flex flex-col gap-1.5">
            <h4 className="text-2xl font-bold text-white tracking-tight">
              Remove Assignment
            </h4>
            <p className="text-white/30 text-[10px] font-bold uppercase tracking-widest">
              Unassign Subject Mapping
            </p>
          </div>
          <button
            onClick={() => setIsDeleteSubjectMode(false)}
            className="w-10 h-10 flex items-center justify-center rounded-lg t-card bg-white/5 text-white/40 hover:text-white hover:bg-red-500/20 transition-all cursor-pointer"
          >
            <i className="fa-solid fa-xmark text-lg"></i>
          </button>
        </div>

        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <label className="text-[10px] font-bold text-red-400 uppercase tracking-[0.2em] ml-1">
              Select Target Course
            </label>
            <div className="relative group">
              <select
                onChange={handleCourseSelect}
                className="w-full px-6 py-4.5 bg-white/5 text-white border border-white/10 rounded-lg t-card outline-none focus:border-red-500/50 transition-all appearance-none cursor-pointer shadow-inner"
                disabled={loading}
                value={selectedCode}
              >
                <option value="" className="bg-slate-950">
                  Choose an assigned course...
                </option>
                {targetProfToDeleteCourses?.courses?.map((course, index) => (
                  <option
                    key={index}
                    value={course.code}
                    className="bg-slate-950 text-white"
                  >
                    {course.coursename} (Grp: {course.group})
                  </option>
                ))}
              </select>
              <i className="fa-solid fa-chevron-down absolute right-6 top-1/2 -translate-y-1/2 text-white/20 pointer-events-none group-hover:text-white/40 transition-colors"></i>
            </div>
          </div>

          <div className="bg-red-500/5 border border-red-500/10 rounded-lg t-card p-6 flex items-start gap-4">
            <div className="w-10 h-10 bg-red-500/10 rounded-xl flex items-center justify-center text-red-500 flex-shrink-0 border border-red-500/20">
              <i className="fa-solid fa-triangle-exclamation"></i>
            </div>
            <p className="text-white/40 text-xs leading-relaxed font-medium">
              This action will revoke the professor's access to this subject
              group. Attendance records previously synchronized will remain in
              the database.
            </p>
          </div>

          <button
            onClick={deleteSubject}
            disabled={loading || !selectedCode}
            className="w-full py-5 bg-gradient-to-r from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 text-white rounded-lg t-card font-bold transition-all active:scale-[0.98] shadow-xl shadow-red-900/20 disabled:opacity-20 disabled:cursor-not-allowed flex items-center justify-center gap-3"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <i className="fa-solid fa-trash-can text-sm"></i>
            )}
            <span className="uppercase tracking-widest text-xs">
              {loading ? "Processing..." : "Confirm Removal"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
