import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { courseAPI } from "../../services/api";

// ── Add Course Modal ───────────────────────────────────────────────────────
const AddCourseModal = ({ onClose, onAdded }) => {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ code: "", courseName: "" });
  const [groupInput, setGroupInput] = useState("");
  const [groups, setGroups] = useState([]);

  const addGroup = () => {
    const t = groupInput.trim();
    if (!t || groups.includes(t)) return;
    setGroups((p) => [...p, t]);
    setGroupInput("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.code || !form.courseName) {
      Swal.fire({
        title: "Required",
        text: "Fill course name and code",
        icon: "warning",
      });
      return;
    }
    const finalGroups = [...groups];
    if (groupInput.trim() && !finalGroups.includes(groupInput.trim()))
      finalGroups.push(groupInput.trim());
    try {
      setLoading(true);
      await courseAPI.create({
        code: form.code.toUpperCase().trim(),
        courseName: form.courseName.trim(),
        groups: finalGroups,
      });
      await Swal.fire({
        icon: "success",
        title: "Course Added!",
        showConfirmButton: false,
        timer: 1200,
      });
      onClose();
      if (onAdded) onAdded();
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err.message || "Failed",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-slate-900/40 backdrop-blur-sm flex justify-center items-center p-4">
      <div className="w-[26rem]  rounded-lg t-card shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-5">
          <div>
            <h4 className="text-base font-bold ">Add Subject</h4>
            <p className="text-xs t-text-muted mt-0.5">
              Create a new course in the system
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg t-card t-icon-btn t-text-muted transition-all cursor-pointer border-none bg-transparent"
          >
            <i className="fa-solid fa-xmark text-sm" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold t-text-muted mb-1.5">
              Subject Name
            </label>
            <input
              onChange={(e) =>
                setForm((p) => ({ ...p, courseName: e.target.value }))
              }
              placeholder="e.g. Computer Science"
              disabled={loading}
              className="w-full py-2.5 px-3.5 t-input rounded-xl text-sm outline-none focus:border-blue-400 transition-all placeholder:t-text-muted"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold t-text-muted mb-1.5">
              Subject Code
            </label>
            <input
              onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
              placeholder="e.g. CSC101"
              disabled={loading}
              className="w-full py-2.5 px-3.5 t-input rounded-xl text-sm outline-none focus:border-blue-400 transition-all placeholder:t-text-muted"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold t-text-muted mb-1.5">
              Groups
            </label>
            <div className="flex gap-2">
              <input
                value={groupInput}
                onChange={(e) => setGroupInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addGroup();
                  }
                }}
                placeholder="e.g. G1, G2"
                disabled={loading}
                className="flex-1 py-2.5 px-3.5 t-input rounded-xl text-sm outline-none focus:border-blue-400 transition-all placeholder:t-text-muted"
              />
              <button
                type="button"
                onClick={addGroup}
                className="px-4 py-2.5 bg-blue-500 text-white rounded-xl text-xs font-semibold hover:bg-blue-600 transition-all cursor-pointer border-none"
              >
                Add
              </button>
            </div>
            {groups.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {groups.map((g) => (
                  <span
                    key={g}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 border border-blue-200 rounded-lg t-card text-xs font-medium text-blue-600"
                  >
                    {g}
                    <button
                      type="button"
                      onClick={() => setGroups((p) => p.filter((x) => x !== g))}
                      className="bg-transparent border-none text-blue-400 cursor-pointer p-0 leading-none hover:text-blue-700 ml-0.5"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold transition-all active:scale-[0.98] disabled:opacity-50 text-sm cursor-pointer border-none mt-1 flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <i className="fa-solid fa-plus text-xs" />
            )}
            {loading ? "Adding..." : "Add Subject"}
          </button>
        </form>
      </div>
    </div>
  );
};

// ── Course list panel ──────────────────────────────────────────────────────
export const CourseManager = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(null);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await courseAPI.getAll();
      if (res.success) setCourses(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (course) => {
    const r = await Swal.fire({
      title: "Delete Course?",
      text: `Remove "${course.courseName}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Delete",
    });
    if (!r.isConfirmed) return;
    try {
      await courseAPI.delete(course.code);
      setMenuOpen(null);
      fetchCourses();
    } catch (e) {
      Swal.fire({ icon: "error", title: "Error", text: e.message });
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const filtered = courses.filter(
    (c) =>
      !search ||
      c.courseName?.toLowerCase().includes(search.toLowerCase()) ||
      c.code?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      {showAdd && (
        <AddCourseModal
          onClose={() => setShowAdd(false)}
          onAdded={fetchCourses}
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 t-divider flex-shrink-0 flex-wrap gap-4 bg-gray-800 text-white text-white">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg t-card bg-violet-50 border border-violet-100 flex items-center justify-center">
            <i className="fa-solid fa-book text-blue-500 text-xs" />
          </div>
          <span className="font-bold  text-lg">Subjects</span>
          <span className="px-2a py-0.5 t-amuted rounded-full text-xs font-semibold text-white">
            ({courses.length})
          </span>
        </div>
        <div className="relative">
          <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 t-text-muted text-xs pointer-events-none" />
          <input
            onChange={(e) => setSearch(e.target.value)}
            type="text"
            placeholder="Search subjects..."
            className="pl-8 pr-4 py-2 t-input rounded-lg t-card text-xs outline-none focus:border-blue-300 transition-all placeholder:t-text-muted w-full"
          />
        </div>
      </div>

      {/* Add new subject */}
      <div className="px-4 py-3 flex-shrink-0 t-divider bg-white shadow-sm">
        <button
          onClick={() => setShowAdd(true)}
          className="w-full flex items-center justify-center gap-2 py-3.5 border-2 border-dashed t-border rounded-xl t-text-muted hover:border-blue-300 hover:text-blue-500 hover:bg-blue-50/50 transition-all cursor-pointer bg-transparent text-xs font-medium"
        >
          <i className="fa-solid fa-plus text-[10px]" />
          Add New Subject
        </button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto min-h-0 px-4 py-3 bg-white shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center py-10">
            <div className="w-5 h-5 border-2 border-blue-200 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 gap-2 t-text-muted">
            <i className="fa-solid fa-book-open text-3xl" />
            <p className="text-sm font-medium">No subjects found</p>
          </div>
        ) : (
          filtered.map((course, i) => (
            <div
              key={course._id || i}
              className="relative flex items-center justify-between px-3 py-3 rounded-xl ahover:t-muted transition-all group mb-1 cursor-default bg-blue-200"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white flex-shrink-0 shadow-sm">
                  <i className="fa-solid fa-book text-xs" />
                </div>
                <div>
                  <p className="text-sm font-semibold  leading-none">
                    {course.courseName}
                  </p>
                  <p className="text-xs t-text-muted mt-0.5 font-mono">
                    {course.code}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setMenuOpen(menuOpen === i ? null : i)}
                className="w-7 h-7 flex items-center justify-center rounded-lg t-card t-text-muted hover: hover:t-muted transition-all cursor-pointer border-none bg-transparent"
              >
                <i className="fa-solid fa-ellipsis text-xs" />
              </button>
              {menuOpen === i && (
                <div className="absolute right-2 top-10 z-50  t-border rounded-xl shadow-lg p-1 min-w-[100px]">
                  <button
                    onClick={() => handleDelete(course)}
                    className="w-full flex items-center gap-2 px-3 py-2 text-red-500 text-xs font-semibold hover:bg-red-50 rounded-lg t-card transition-colors cursor-pointer border-none bg-transparent"
                  >
                    <i className="fa-solid fa-trash-can text-[10px]" /> Delete
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </>
  );
};
