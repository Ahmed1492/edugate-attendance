import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { professorAPI, courseAPI } from "../../services/api";

export const AdminSelectSubjectToDoctor = ({
  setIsAddSubjectMode,
  targetProfToAddCourses,
  onCourseAdded,
}) => {
  const [allCourses, setAllCourses] = useState([]);
  const [allGroups, setAllGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedData, setSelectedData] = useState({
    coursename: "",
    group: "",
    code: "",
  });

  const addNewCourseToDoctor = async () => {
    if (!selectedData.coursename || !selectedData.group || !selectedData.code) {
      Swal.fire({
        title: "Incomplete Data",
        text: "Please select both a course and a specific group",
        icon: "warning",
        background: "#1e293b",
        color: "#f8fafc",
      });
      return;
    }

    try {
      setLoading(true);
      await professorAPI.addCourse(targetProfToAddCourses._id, selectedData);

      await Swal.fire({
        icon: "success",
        title: "Assignment Successful",
        text: "Course has been linked to the professor",
        showConfirmButton: false,
        timer: 1500,
        background: "#1e293b",
        color: "#f8fafc",
      });

      setIsAddSubjectMode(false);
      if (onCourseAdded) onCourseAdded();
    } catch (error) {
      console.error("Error adding course:", error);
      Swal.fire({
        icon: "error",
        title: "Assignment Failed",
        text: error.message || "Failed to link course to professor",
        background: "#1e293b",
        color: "#f8fafc",
      });
    } finally {
      setLoading(false);
    }
  };

  const getSelectedData = async (e) => {
    const value = e.target.value;
    const key = e.target.id;
    const name = e.target.name;
    const newObj = { ...selectedData };

    const selectedOption = e.target.options[e.target.selectedIndex];
    const code = selectedOption.getAttribute("data-id");

    newObj[key] = value;
    if (name === "code") {
      newObj[name] = code;
    }

    setSelectedData(newObj);

    if (key === "coursename" && code) {
      newObj.group = "";
      setSelectedData({ ...newObj });
      const course = allCourses.find((c) => c.code === code);
      setAllGroups(course?.groups || []);
    }
  };

  const getAllCourses = async () => {
    try {
      const response = await courseAPI.getAll();
      if (response.success) {
        setAllCourses(response.data);
      }
    } catch (error) {
      console.error("Error fetching courses:", error);
    }
  };

  useEffect(() => {
    getAllCourses();
  }, []);

  return (
    <div className="fixed top-0 left-0 w-screen h-screen z-[10000] bg-[#020617]/80 backdrop-blur-[8px] flex justify-center items-center p-6">
      <div className="w-full max-w-[520px] bg-slate-900/90 backdrop-blur-[40px] rounded-[40px] p-10 border border-white/10 shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="flex justify-between items-center mb-10 border-b border-white/5 pb-8">
          <div className="flex flex-col gap-1.5">
            <h4 className="text-2xl font-bold text-white tracking-tight">
              Assign Subject
            </h4>
            <p className="text-white/30 text-[10px] font-bold uppercase tracking-widest">
              Link Curriculum Segment
            </p>
          </div>
          <button
            onClick={() => setIsAddSubjectMode(false)}
            className="w-10 h-10 flex items-center justify-center rounded-lg t-card bg-white/5 text-white/40 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
          >
            <i className="fa-solid fa-xmark text-lg"></i>
          </button>
        </div>

        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <label className="text-[10px] font-bold text-violet-400 uppercase tracking-[0.2em] ml-1">
                Academic Course
              </label>
              <div className="relative group">
                <select
                  className="w-full px-6 py-4.5 bg-white/5 text-white border border-white/10 rounded-lg t-card outline-none focus:border-violet-500/50 transition-all appearance-none cursor-pointer shadow-inner"
                  onChange={getSelectedData}
                  name="code"
                  id="coursename"
                  disabled={loading}
                  value={selectedData.coursename}
                >
                  <option value="" className="bg-slate-950">
                    Choose a course...
                  </option>
                  {allCourses.map((subject, index) => (
                    <option
                      key={subject._id || index}
                      value={subject?.courseName}
                      data-id={subject?.code}
                      className="bg-slate-950 text-white"
                    >
                      {subject?.courseName} ({subject?.code})
                    </option>
                  ))}
                </select>
                <i className="fa-solid fa-chevron-down absolute right-6 top-1/2 -translate-y-1/2 text-white/20 pointer-events-none group-hover:text-white/40 transition-colors"></i>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <label className="text-[10px] font-bold text-violet-400 uppercase tracking-[0.2em] ml-1">
                Specific Group
              </label>
              <div className="relative group">
                <select
                  className="w-full px-6 py-4.5 bg-white/5 text-white border border-white/10 rounded-lg t-card outline-none focus:border-violet-500/50 transition-all appearance-none cursor-pointer shadow-inner disabled:opacity-30 disabled:cursor-not-allowed"
                  onChange={getSelectedData}
                  id="group"
                  disabled={loading || !selectedData.code}
                  value={selectedData.group}
                >
                  <option value="" className="bg-slate-950">
                    {!selectedData.code
                      ? "Select a course first"
                      : "Choose a group..."}
                  </option>
                  {allGroups.map((group, index) => (
                    <option
                      key={index}
                      value={group}
                      className="bg-slate-950 text-white"
                    >
                      Group: {group}
                    </option>
                  ))}
                </select>
                <i className="fa-solid fa-chevron-down absolute right-6 top-1/2 -translate-y-1/2 text-white/20 pointer-events-none group-hover:text-white/40 transition-colors"></i>
              </div>
            </div>
          </div>

          <div className="bg-violet-500/5 border border-violet-500/10 rounded-lg t-card p-6 flex items-start gap-4">
            <div className="w-10 h-10 bg-violet-500/10 rounded-xl flex items-center justify-center text-violet-400 flex-shrink-0 border border-violet-500/20">
              <i className="fa-solid fa-graduation-cap"></i>
            </div>
            <p className="text-white/40 text-xs leading-relaxed font-medium">
              Assigned subjects will appear on the professor's dashboard,
              enabling them to generate QR codes and manage attendance for that
              group.
            </p>
          </div>

          <button
            onClick={addNewCourseToDoctor}
            disabled={loading || !selectedData.group}
            className="w-full py-5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-lg t-card font-bold transition-all active:scale-[0.98] shadow-xl shadow-violet-900/20 disabled:opacity-20 disabled:cursor-not-allowed flex items-center justify-center gap-3"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <i className="fa-solid fa-link text-sm"></i>
            )}
            <span className="uppercase tracking-widest text-xs">
              {loading ? "Processing..." : "Link to Professor"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
