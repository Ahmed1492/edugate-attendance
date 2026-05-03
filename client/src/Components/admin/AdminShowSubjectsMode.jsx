import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { courseAPI } from "../../services/api";

export const AdminShowSubjectsMode = ({
  addNewSubject,
  allCourses,
  getAllCourses,
}) => {
  const [searchedCourse, setSearchedCourse] = useState(null);
  const [isConfirmed, setIsConfirmed] = useState(null);
  const [isImpty, setIsImpty] = useState(true);
  const [openOptionsId, setOpenOptionsId] = useState(null);

  const toggleOptions = (id) => {
    setOpenOptionsId(openOptionsId === id ? null : id);
  };

  const handleDeleteClick = (index) => {
    setOpenOptionsId(null);
    setIsConfirmed(index);
  };

  const deleteFromSystem = async (targetCourse) => {
    try {
      await courseAPI.delete(targetCourse.code);
      setIsConfirmed(null);
      setIsImpty(true);
      getAllCourses();

      Swal.fire({
        icon: "success",
        title: "Subject Purged",
        text: "Course and associated data removed from system",
        showConfirmButton: false,
        timer: 1500,
        background: "#1e293b",
        color: "#f8fafc",
      });
    } catch (error) {
      console.error("Delete error:", error);
      Swal.fire({
        icon: "error",
        title: "Purge Failed",
        text: error.message || "Failed to delete course",
        background: "#1e293b",
        color: "#f8fafc",
      });
    }
  };

  const handleSearch = (e) => {
    const val = e.target.value;
    val === "" ? setIsImpty(true) : setIsImpty(false);
    const searchValue = val.toLowerCase();
    const filteredCourses = allCourses.filter(
      (course) =>
        course.courseName.toLowerCase().includes(searchValue) ||
        course.code.toLowerCase().includes(searchValue),
    );
    setSearchedCourse(filteredCourses);
  };

  useEffect(() => {
    getAllCourses();
  }, []);

  const displayedCourses = isImpty ? allCourses : searchedCourse;

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_right,_#1e293b_0%,_#0f172a_50%,_#020617_100%)] p-8 pt-24 text-[#f8fafc]">
      <div className="max-w-[1200px] mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-12">
          <div className="flex flex-col gap-2">
            <h2 className="text-4xl font-bold text-white tracking-tight">
              Academic Catalog
            </h2>
            <p className="text-white/40 text-sm font-medium">
              Manage course subjects, groups, and academic identifiers
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative group">
              <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-white/20 group-focus-within:text-violet-500 transition-colors">
                <i className="fa-solid fa-magnifying-glass"></i>
              </div>
              <input
                onChange={handleSearch}
                type="text"
                placeholder="Search catalog..."
                className="w-64 md:w-80 pl-12 pr-6 py-3.5 bg-slate-900/90 border border-white/10 rounded-lg t-card text-white outline-none focus:border-violet-500/50 transition-all placeholder:text-white/20 shadow-2xl"
              />
            </div>
            <button
              onClick={addNewSubject}
              className="flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-lg t-card font-bold transition-all active:scale-95 shadow-xl shadow-violet-900/20"
            >
              <i className="fa-solid fa-plus text-xs"></i>
              Add Subject
            </button>
          </div>
        </div>

        {allCourses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-40 bg-white/5 rounded-[40px] border border-dashed border-white/10 opacity-30">
            <i className="fa-solid fa-spinner fa-3x fa-spin text-violet-500"></i>
            <p className="mt-6 text-xl font-medium tracking-widest uppercase">
              Initializing Catalog...
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {displayedCourses &&
              displayedCourses.map((singleCourse, index) => (
                <div
                  key={singleCourse._id || index}
                  className="group bg-glass-dark backdrop-blur-xl rounded-[32px] border border-white/5 shadow-2xl overflow-hidden hover:border-white/10 transition-all duration-300"
                >
                  <div className="p-8 flex justify-between items-center">
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 bg-white/5 rounded-lg t-card flex items-center justify-center border border-white/10 group-hover:bg-violet-500/10 group-hover:border-violet-500/30 transition-all">
                        <i className="fa-brands fa-readme text-white/40 group-hover:text-violet-400 text-2xl transition-colors"></i>
                      </div>
                      <div className="flex flex-col gap-1">
                        <h5 className="text-2xl font-bold text-white/90 group-hover:text-white transition-colors">
                          {singleCourse.courseName}
                        </h5>
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] font-mono font-bold text-white/20 uppercase tracking-[0.2em]">
                            {singleCourse.code}
                          </span>
                          <div className="h-1 w-1 rounded-full bg-white/10"></div>
                          <span className="text-[10px] font-bold text-violet-400 uppercase tracking-widest">
                            {singleCourse.groups?.length || 0} Active Groups
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="relative">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex items-center gap-2 transition-all duration-300 ${openOptionsId === index ? "opacity-100 translate-x-0" : "opacity-0 translate-x-10 pointer-events-none"}`}
                        >
                          <button className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-bold text-white/60 hover:bg-white/10 hover:text-white transition-all">
                            Modify
                          </button>
                          <button
                            onClick={() => handleDeleteClick(index)}
                            className="px-4 py-2 bg-red-500/10 border border-red-500/20 rounded-xl text-xs font-bold text-red-400 hover:bg-red-500 hover:text-white transition-all"
                          >
                            Delete
                          </button>
                        </div>
                        <div
                          onClick={() => toggleOptions(index)}
                          className={`w-12 h-12 flex items-center justify-center rounded-lg t-card transition-all cursor-pointer ${openOptionsId === index ? "bg-violet-600 text-white" : "bg-white/5 text-white/20 hover:text-white hover:bg-white/10"}`}
                        >
                          <i
                            className={`fa-solid ${openOptionsId === index ? "fa-xmark" : "fa-ellipsis"} text-lg`}
                          ></i>
                        </div>
                      </div>
                    </div>
                  </div>

                  {isConfirmed === index && (
                    <div className="bg-red-500/5 border-t border-white/5 p-8 flex items-center justify-between animate-in slide-in-from-top duration-300">
                      <div className="flex items-center gap-5">
                        <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center text-red-500">
                          <i className="fa-solid fa-triangle-exclamation"></i>
                        </div>
                        <p className="text-white/60 font-medium">
                          Are you sure you want to permanently delete{" "}
                          <span className="text-white font-bold">
                            "{singleCourse.courseName}"
                          </span>
                          ?
                        </p>
                      </div>
                      <div className="flex gap-4">
                        <button
                          onClick={() => setIsConfirmed(null)}
                          className="px-6 py-2.5 rounded-xl text-xs font-bold text-white/40 hover:text-white transition-all"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => deleteFromSystem(singleCourse)}
                          className="px-8 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold shadow-xl shadow-red-900/20 transition-all active:scale-95"
                        >
                          Delete Permanently
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
};
