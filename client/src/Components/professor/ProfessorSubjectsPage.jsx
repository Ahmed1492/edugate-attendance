import React, { useEffect, useState } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import { professorAPI, courseAPI } from "../../services/api";
import Swal from "sweetalert2";
import InstructionNote from "../shared/InstructionNote";

const COLORS = ["#2563eb","#7c3aed","#059669","#d97706","#db2777"];

export const ProfessorSubjectsPage = () => {
  const { prof, setProfessor } = useOutletContext();
  const navigate = useNavigate();
  const [allCourses, setAllCourses] = useState([]);
  const [allGroups, setAllGroups]   = useState([]);
  const [selected, setSelected]     = useState({ coursename: "", code: "", group: "" });
  const [addLoading, setAddLoading] = useState(false);
  const [removeLoading, setRemoveLoading] = useState(null);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState({ coursename: "", code: "", group: "" });
  const [customLoading, setCustomLoading] = useState(false);

  useEffect(() => {
    courseAPI.getAll().then(r => { if (r.success) setAllCourses(r.data); }).catch(() => {});
  }, []);

  const handleCourseSelect = (e) => {
    const opt = e.target.options[e.target.selectedIndex];
    const code = opt.getAttribute("data-code") || "";
    const coursename = e.target.value;
    setSelected({ coursename, code, group: "" });
    const course = allCourses.find(c => c.code === code);
    setAllGroups(course?.groups || []);
  };

  const handleAdd = async () => {
    if (!selected.coursename || !selected.group) {
      Swal.fire({ title: "Select course and group", icon: "warning" }); return;
    }
    try {
      setAddLoading(true);
      await professorAPI.addCourse(prof._id, selected);
      const res = await professorAPI.getAll();
      if (res.success) {
        const updated = res.data.find(p => p._id === prof._id);
        if (updated) setProfessor(updated);
      }
      setSelected({ coursename: "", code: "", group: "" });
      setAllGroups([]);
      Swal.fire({ icon: "success", title: "Course added!", showConfirmButton: false, timer: 1200 });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Failed", text: err.message || "Could not add course" });
    } finally { setAddLoading(false); }
  };

  const handleCourseClick = (course) => {
    // Navigate to attendance page for this course
    navigate(`/prof/Attendance/${course.code || course.courseId}/${course.group}`);
  };

  const handleRemove = async (courseCode) => {
    const r = await Swal.fire({ title: "Remove course?", icon: "warning", showCancelButton: true, confirmButtonColor: "#ef4444", confirmButtonText: "Remove" });
    if (!r.isConfirmed) return;
    try {
      setRemoveLoading(courseCode);
      await professorAPI.removeCourse(prof._id, courseCode);
      const res = await professorAPI.getAll();
      if (res.success) {
        const updated = res.data.find(p => p._id === prof._id);
        if (updated) setProfessor(updated);
      }
    } catch (err) {
      Swal.fire({ icon: "error", title: "Failed", text: err.message });
    } finally { setRemoveLoading(null); }
  };

  const handleCourseSelectForModal = (e) => {
    const opt = e.target.options[e.target.selectedIndex];
    const code = opt.getAttribute("data-code") || "";
    const coursename = e.target.value;
    setSelectedCourse({ coursename, code, group: "" });
    const course = allCourses.find(c => c.code === code);
    setAllGroups(course?.groups || []);
  };

  const handleGroupSelectForModal = (e) => {
    setSelectedCourse(prev => ({ ...prev, group: e.target.value }));
  };

  const handleAssignCourse = async () => {
    if (!selectedCourse.coursename || !selectedCourse.group) {
      Swal.fire({ icon: "warning", title: "Missing Information", text: "Please select a course and group" });
      return;
    }

    try {
      setCustomLoading(true);
      
      // Add the course to professor
      await professorAPI.addCourse(prof._id, selectedCourse);
      
      // Refresh professor data
      const res = await professorAPI.getAll();
      if (res.success) {
        const updated = res.data.find(p => p._id === prof._id);
        if (updated) setProfessor(updated);
      }
      
      // Reset form and close modal
      setSelectedCourse({ coursename: "", code: "", group: "" });
      setAllGroups([]);
      setShowCustomModal(false);
      
      Swal.fire({ 
        icon: "success", 
        title: "Course Assigned!", 
        text: `${selectedCourse.coursename} (${selectedCourse.group}) has been assigned to you`,
        showConfirmButton: false,
        timer: 2000
      });
    } catch (err) {
      console.error('Error assigning course:', err);
      Swal.fire({ 
        icon: "error", 
        title: "Failed to Assign Course", 
        text: err.message || "Could not assign course. Please try again." 
      });
    } finally {
      setCustomLoading(false);
    }
  };

  // Pagination logic
  const courseCount = prof?.courses?.length || 0;
  const [currentPage, setCurrentPage] = useState(1);
  const coursesPerPage = 8;
  const totalPages = Math.ceil(courseCount / coursesPerPage);
  const indexOfLastCourse = currentPage * coursesPerPage;
  const indexOfFirstCourse = indexOfLastCourse - coursesPerPage;
  const paginatedCourses = prof?.courses?.slice(indexOfFirstCourse, indexOfLastCourse) || [];

  // Reset to page 1 when courses change
  useEffect(() => {
    setCurrentPage(1);
  }, [courseCount]);

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  return (
    <div className="p-6 md:p-8 flex flex-col gap-8" style={{ background: "#eef2f7", minHeight: "100vh" }}>

      {/* Page header with stats */}
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 
  p-6 rounded-2xl 
  bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 
  shadow-[0_10px_30px_rgba(0,0,0,0.1)]">

  {/* LEFT */}
  <div>
    <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
      My Subjects
    </h1>
    <p className="text-sm text-white/80 mt-1">
      Manage your teaching schedule and course assignments
    </p>
  </div>

  {/* RIGHT */}
  <div className="flex gap-3">

 <div className="min-w-[110px] px-3 py-3 rounded-xl 
  bg-white/20 backdrop-blur-lg 
  border border-white/30 
  shadow-[0_4px_20px_rgba(0,0,0,0.08)] 
  text-center">

  <p className="text-xl font-bold text-gray-300">
    {courseCount}
  </p>
  <p className="text-xs text-white fw-semibold ">
    Total Courses
  </p>
</div>

<div className="min-w-[110px] px-3 py-3 rounded-xl 
  bg-white/20 backdrop-blur-lg 
  border border-white/30 
  shadow-[0_4px_20px_rgba(0,0,0,0.08)] 
  text-center">

  <p className="text-xl font-bold text-gray-300">
    {allCourses.length}
  </p>
  <p className="text-xs text-white fw-semibold ">
    Available
  </p>
</div>
  </div>
</div>

      {/* Instructions */}
      <InstructionNote
        title="Subject Management Guide"
        instructions={[
          "View all your assigned courses below",
          "Use pagination to navigate through multiple pages",
          "Click 'Add Course' to assign new courses to your profile",
          "Click 'Remove' to unassign courses from your teaching schedule"
        ]}
        icon="fas fa-book"
      />

      {/* ── Subjects Grid with Pagination ── */}
<div className="space-y-6">

  {/* Header */}
  <div className="flex items-center justify-between">
    <h3 className="text-lg font-semibold text-gray-900">My Subjects</h3>
    <div className="flex items-center gap-3">
      <span className="text-sm font-medium px-3 py-1 rounded-full bg-blue-100 text-blue-700">
        {courseCount} active
      </span>
      <button
        onClick={() => setShowCustomModal(true)}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium text-sm transition-colors shadow-sm hover:shadow-md"
      >
        <i className="fa-solid fa-plus" />
        Assign Course
      </button>
    </div>
  </div>

  {/* Grid of subject cards */}
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-6">
    {paginatedCourses.map((c, i) => {
      const col = COLORS[i % COLORS.length];
      return (
        <div
          key={i}
          className="group cursor-pointer transition-all hover:scale-[1.02] hover:shadow-lg bg-white border border-gray-200 rounded-2xl p-4"
          onClick={() => handleCourseClick(c)}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center bg-gray-50 border"
                style={{ borderColor: `${col}25`, backgroundColor: `${col}15` }}
              >
                <i className="fa-solid fa-book text-sm" style={{ color: col }} />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 truncate">{c.coursename}</p>
                <div className="flex gap-2 mt-1">
                  <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-blue-100 text-blue-700">
                    {c.code}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600">
                    Group {c.group}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); handleRemove(c.code); }}
              disabled={removeLoading === c.code}
              className="w-8 h-8 rounded-lg flex items-center justify-center bg-red-100 text-red-600 hover:bg-red-200 transition opacity-0 group-hover:opacity-100 disabled:opacity-40"
            >
              {removeLoading === c.code
                ? <div className="w-3 h-3 border-2 border-red-300 border-t-red-500 rounded-full animate-spin" />
                : <i className="fa-solid fa-trash-can text-xs" />}
            </button>
          </div>
        </div>
      );
    })}
  </div>

  {/* Pagination controls */}
  <div className="flex items-center justify-center gap-2 mt-6">
    <button
      onClick={handlePrevPage}
      disabled={currentPage === 1}
      className="px-3 py-1 rounded-lg text-sm font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-40"
    >
      Prev
    </button>
    <span className="text-sm font-medium text-gray-700">
      Page {currentPage} of {totalPages}
    </span>
    <button
      onClick={handleNextPage}
      disabled={currentPage === totalPages}
      className="px-3 py-1 rounded-lg text-sm font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-40"
    >
      Next
    </button>
  </div>
</div>

      {/* ── Assign Course Modal ── */}
      {showCustomModal && (
        <div className="fixed inset-0 z-[9999] bg-black/70 backdrop-blur-[4px] flex justify-center items-center">
          <div className="w-[32rem] bg-white rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <div className="flex flex-col">
                <h4 className="text-xl font-bold text-gray-900">Assign Course</h4>
                <p className="text-sm text-gray-500 mt-1">Link a course to this professor</p>
              </div>
              <button
                onClick={() => setShowCustomModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
              >
                <i className="fa-solid fa-xmark text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Course Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Course
                </label>
                <select
                  value={selectedCourse.coursename}
                  onChange={handleCourseSelectForModal}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors bg-white"
                >
                  <option value="">Choose Course</option>
                  {allCourses.map((course, index) => (
                    <option 
                      key={index} 
                      value={course.courseName}
                      data-code={course.code}
                      className="text-gray-900"
                    >
                      {course.courseName} ({course.code})
                    </option>
                  ))}
                </select>
              </div>

              {/* Group Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Group
                </label>
                <select
                  value={selectedCourse.group}
                  onChange={handleGroupSelectForModal}
                  disabled={!selectedCourse.code}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors bg-white disabled:bg-gray-100 disabled:text-gray-500"
                >
                  <option value="">Choose Group</option>
                  {allGroups.map((group, index) => (
                    <option key={index} value={group} className="text-gray-900">
                      Group {group}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowCustomModal(false);
                  setSelectedCourse({ coursename: "", code: "", group: "" });
                  setAllGroups([]);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAssignCourse}
                disabled={customLoading || !selectedCourse.coursename || !selectedCourse.group}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {customLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Assigning...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-link" />
                    Assign Course
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
