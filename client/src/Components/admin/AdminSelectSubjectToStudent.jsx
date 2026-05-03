import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { courseAPI, studentAPI } from "../../services/api";

export const AdminSelectSubjectToStudent = ({
  currentStudent,
  SetIsSelectSubjectToStudent,
  onCourseAdded,
}) => {
  const [allCourses, setAllCourses] = useState([]);
  const [allGroups, setAllGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedData, setSelectedData] = useState({
    coursename: "",
    code: "",
    group: "",
  });

  const fetchCourses = async () => {
    try {
      const response = await courseAPI.getAll();
      if (response.success) setAllCourses(response.data);
    } catch (error) {
      console.error("Error fetching courses:", error);
    }
  };

  const handleCourseChange = (e) => {
    const selectedOption = e.target.options[e.target.selectedIndex];
    const code = selectedOption.getAttribute("data-code") || "";
    const coursename = e.target.value;
    setSelectedData({ coursename, code, group: "" });

    const course = allCourses.find((c) => c.code === code);
    setAllGroups(course?.groups || []);
  };

  const handleGroupChange = (e) => {
    setSelectedData((prev) => ({ ...prev, group: e.target.value }));
  };

  const addCourseToStudent = async () => {
    if (!selectedData.coursename || !selectedData.group) {
      Swal.fire({
        title: "Selection Required",
        text: "Please select both a course and a group",
        icon: "warning",
        background: "#1e293b",
        color: "#f8fafc",
      });
      return;
    }

    try {
      setLoading(true);
      await studentAPI.addCourse(currentStudent._id, selectedData);
      await Swal.fire({
        icon: "success",
        title: "Course Assigned!",
        text: "The student is now registered in the selected course group",
        showConfirmButton: false,
        timer: 1500,
        background: "#1e293b",
        color: "#f8fafc",
      });
      SetIsSelectSubjectToStudent(false);
      if (onCourseAdded) onCourseAdded();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Registration Failed",
        text: error.message || "Failed to add course to student profile",
        background: "#1e293b",
        color: "#f8fafc",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  return (
    <div className="fixed inset-0 z-[10000] bg-black/80 backdrop-blur-[6px] flex justify-center items-center p-4">
      <div className="w-[32rem] bg-glass-modal backdrop-blur-[24px] rounded-[32px] p-10 border border-white/10 shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="flex justify-between items-center mb-10 border-b border-white/10 pb-6">
          <div className="flex flex-col gap-1">
            <h4 className="text-2xl font-bold text-white tracking-tight">
              Assign Subject
            </h4>
            <p className="text-white/40 text-xs font-medium">
              Link a course group to {currentStudent.studentname}
            </p>
          </div>
          <div
            onClick={() => SetIsSelectSubjectToStudent(false)}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-all cursor-pointer text-white/60 hover:text-red-400"
          >
            <i className="fa-solid fa-xmark text-xl"></i>
          </div>
        </div>

        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <label className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.2em] ml-1">
                Academic Course
              </label>
              <select
                className="w-full px-5 py-4 bg-slate-900/90 text-white border border-white/10 rounded-lg t-card outline-none focus:border-blue-500/50 transition-all appearance-none cursor-pointer shadow-inner"
                onChange={handleCourseChange}
                disabled={loading}
                value={selectedData.coursename}
              >
                <option value="">Choose a course...</option>
                {allCourses.map((c, i) => (
                  <option
                    key={i}
                    value={c.courseName}
                    data-code={c.code}
                    className="bg-slate-900"
                  >
                    {c.courseName} ({c.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-3">
              <label className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.2em] ml-1">
                Specific Group
              </label>
              <select
                className="w-full px-5 py-4 bg-slate-900/90 text-white border border-white/10 rounded-lg t-card outline-none focus:border-blue-500/50 transition-all appearance-none cursor-pointer shadow-inner disabled:opacity-30 disabled:cursor-not-allowed"
                onChange={handleGroupChange}
                disabled={loading || !selectedData.code}
                value={selectedData.group}
              >
                <option value="">
                  {!selectedData.code
                    ? "Select a course first"
                    : "Choose a group..."}
                </option>
                {allGroups.map((g, i) => (
                  <option key={i} value={g} className="bg-slate-900">
                    Group: {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-blue-500/5 border border-blue-500/10 rounded-lg t-card p-5 flex items-start gap-4">
            <div className="w-10 h-10 bg-blue-500/10 rounded-full flex items-center justify-center text-blue-400 flex-shrink-0">
              <i className="fa-solid fa-user-graduate"></i>
            </div>
            <p className="text-white/40 text-sm leading-relaxed">
              Once assigned, the student will be able to mark their attendance
              for this subject when the professor generates a session QR code.
            </p>
          </div>

          <button
            onClick={addCourseToStudent}
            disabled={loading || !selectedData.group}
            className="w-full py-4.5 bg-gradient-to-r from-blue-600/80 to-indigo-600/80 hover:from-blue-600 hover:to-indigo-600 text-white rounded-lg t-card font-bold transition-all active:scale-[0.98] shadow-xl shadow-blue-900/20 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <i className="fa-solid fa-plus text-sm"></i>
            )}
            {loading ? "Assigning..." : "Assign Subject"}
          </button>
        </div>
      </div>
    </div>
  );
};
