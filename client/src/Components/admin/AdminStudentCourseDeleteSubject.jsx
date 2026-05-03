import React, { useState } from "react";
import Swal from "sweetalert2";
import { studentAPI } from "../../services/api";

export const AdminStudentCourseDeleteSubject = ({
  targetStudent,
  setIsDeleteSubjectMode,
  onCourseDeleted,
}) => {
  const [selectedCode, setSelectedCode] = useState("");
  const [loading, setLoading] = useState(false);

  const deleteSubject = async () => {
    if (!selectedCode) {
      Swal.fire({
        title: "Selection Required",
        text: "Please select a subject to remove from the student",
        icon: "warning",
        background: "#1e293b",
        color: "#f8fafc",
      });
      return;
    }

    try {
      setLoading(true);
      await studentAPI.removeCourse(targetStudent._id, selectedCode);
      await Swal.fire({
        icon: "success",
        title: "Subject Removed!",
        text: "The course assignment has been deleted",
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
    <div className="fixed inset-0 z-[10000] bg-black/80 backdrop-blur-[6px] flex justify-center items-center p-4">
      <div className="w-[32rem] bg-glass-modal backdrop-blur-[24px] rounded-[32px] p-10 border border-white/10 shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="flex justify-between items-center mb-10 border-b border-white/10 pb-6">
          <div className="flex flex-col gap-1">
            <h4 className="text-2xl font-bold text-white tracking-tight">
              Remove Subject
            </h4>
            <p className="text-white/40 text-xs font-medium">
              Unregister {targetStudent.studentname} from a course
            </p>
          </div>
          <div
            onClick={() => setIsDeleteSubjectMode(false)}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-all cursor-pointer text-white/60 hover:text-red-400"
          >
            <i className="fa-solid fa-xmark text-xl"></i>
          </div>
        </div>

        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <label className="text-[10px] font-bold text-red-400 uppercase tracking-[0.2em] ml-1">
              Select Assignment to Delete
            </label>
            <select
              onChange={(e) => setSelectedCode(e.target.value)}
              className="w-full px-5 py-4 bg-slate-900/90 text-white border border-white/10 rounded-lg t-card outline-none focus:border-red-500/50 transition-all appearance-none cursor-pointer shadow-inner"
              disabled={loading}
              value={selectedCode}
            >
              <option value="">Choose an assigned course...</option>
              {targetStudent.courses?.map((course, i) => (
                <option key={i} value={course.code} className="bg-slate-900">
                  {course.coursename} (Grp: {course.group})
                </option>
              ))}
            </select>
          </div>

          <div className="bg-red-500/5 border border-red-500/10 rounded-lg t-card p-5 flex items-start gap-4">
            <div className="w-10 h-10 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 flex-shrink-0">
              <i className="fa-solid fa-triangle-exclamation"></i>
            </div>
            <p className="text-white/40 text-sm leading-relaxed">
              Removing a course assignment will stop the student from
              participating in attendance sessions for this subject. Existing
              attendance records for this student will remain in the database.
            </p>
          </div>

          <button
            onClick={deleteSubject}
            disabled={loading || !selectedCode}
            className="w-full py-4.5 bg-gradient-to-r from-red-600/80 to-red-800/80 hover:from-red-600 hover:to-red-700 text-white rounded-lg t-card font-bold transition-all active:scale-[0.98] shadow-xl shadow-red-900/20 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <i className="fa-solid fa-trash-can text-sm"></i>
            )}
            {loading ? "Processing..." : "Confirm Removal"}
          </button>
        </div>
      </div>
    </div>
  );
};
