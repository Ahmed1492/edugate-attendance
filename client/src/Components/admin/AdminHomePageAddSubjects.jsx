import React, { useEffect, useState } from "react";
import { AdminAddNewSubjectMode } from "./AdminAddNewSubjectMode";
import { courseAPI } from "../../services/api";
import Swal from "sweetalert2";

export const AdminHomePageAddSubjects = ({ baseUrl }) => {
  const [allCourses, setAllCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddNewSubjectMode, setIsAddNewSubjectMode] = useState(false);
  const [openMenuIndex, setOpenMenuIndex] = useState(null);

  const getAllCourses = async () => {
    try {
      setLoading(true);
      const response = await courseAPI.getAll();
      if (response.success) setAllCourses(response.data);
    } catch (error) {
      console.error("Error fetching courses:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (course) => {
    const result = await Swal.fire({
      title: "Delete Course?",
      text: `"${course.courseName}" will be permanently deleted.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it",
    });

    if (!result.isConfirmed) return;

    try {
      await courseAPI.delete(course.code);
      setOpenMenuIndex(null);
      getAllCourses();
      Swal.fire({
        icon: "success",
        title: "Deleted!",
        showConfirmButton: false,
        timer: 1200,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message || "Failed to delete",
      });
    }
  };

  useEffect(() => {
    getAllCourses();
  }, []);

  return (
    <>
      {isAddNewSubjectMode && (
        <AdminAddNewSubjectMode
          setIsAddNewSubjectMode={setIsAddNewSubjectMode}
          onCourseAdded={getAllCourses}
        />
      )}

      <div className="shadow-lg bg-glass-dark backdrop-blur-lg p-6 lg:p-8 rounded-[35px] h-[28rem] border border-white/10 flex flex-col transition-all duration-500 hover:shadow-blue-500/5">
        <h4 className="text-2xl font-bold text-[#f8fafc] mb-6 tracking-tight">
          Academic Subjects
        </h4>
        <div className="flex-1 overflow-hidden flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div className="relative group w-full">
              <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-violet-400 transition-colors"></i>
              <input
                type="text"
                placeholder="Filter subjects..."
                className="bg-white/5 text-[#f8fafc] border border-white/10 rounded-lg t-card w-full py-3 px-5 pl-12 text-sm font-medium outline-none placeholder:text-white/20 focus:border-violet-500/30 focus:bg-white/10 transition-all shadow-inner"
              />
            </div>
          </div>

          <div
            className="w-full border border-dashed border-white/10 flex flex-col justify-center items-center py-6 rounded-lg t-card cursor-pointer bg-white/5 text-[#cbd5e1] hover:bg-white/10 hover:border-violet-500/30 hover:text-[#f8fafc] transition-all group/add mb-4"
            onClick={() => setIsAddNewSubjectMode(true)}
          >
            <div className="w-10 h-10 rounded-full bg-violet-500/10 flex items-center justify-center text-violet-400 mb-2 group-hover/add:bg-violet-500 group-hover/add:text-white transition-all">
              <i className="fa-solid fa-plus"></i>
            </div>
            <p className="text-sm font-bold uppercase tracking-widest opacity-60">
              Add Subject
            </p>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar pr-1">
            {loading ? (
              <div className="text-center p-5 text-white/60">
                Loading courses...
              </div>
            ) : allCourses.length === 0 ? (
              <div className="text-center p-5 text-white/60">
                No courses available
              </div>
            ) : (
              allCourses.map((course, index) => (
                <div
                  key={course._id || index}
                  className="mt-3 flex flex-col p-2.5 px-5 rounded-xl border border-white/10 relative bg-gradient-to-br from-blue-500/10 to-violet-500/10 backdrop-blur-sm hover:bg-white/5 transition-all"
                >
                  <div className="flex justify-between items-center w-full">
                    <div className="flex gap-4 items-center">
                      <div className="w-11 h-11 bg-white/10 border border-white/10 rounded-full flex justify-center items-center text-[#93c5fd]">
                        <i className="fa-solid fa-book"></i>
                      </div>
                      <div className="coursDesc">
                        <h5 className="text-base font-bold m-0 text-[#f8fafc]">
                          {course.courseName}
                        </h5>
                        <p className="text-sm font-medium m-0 text-[#cbd5e1]">
                          {course.code}
                        </p>
                      </div>
                    </div>
                    <div
                      className="cursor-pointer text-white/60 hover:text-white transition-colors"
                      onClick={() =>
                        setOpenMenuIndex(openMenuIndex === index ? null : index)
                      }
                    >
                      <i className="fa-solid fa-ellipsis"></i>
                    </div>
                  </div>

                  {openMenuIndex === index && (
                    <div className="absolute bg-glass-modal backdrop-blur-md border border-white/10 z-[999] right-[10px] top-[42px] shadow-2xl p-2 rounded-xl min-w-[100px]">
                      <button
                        className="cursor-pointer border-none outline-none bg-transparent p-2 flex justify-center items-center text-red-400 text-sm w-full hover:bg-red-500/10 rounded-lg t-card transition-colors"
                        onClick={() => handleDelete(course)}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
};
