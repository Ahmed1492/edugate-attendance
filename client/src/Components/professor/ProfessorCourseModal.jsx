import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { professorAPI, courseAPI } from "../../services/api";

// ── Assign course to professor ─────────────────────────────────────────────
export const AssignCourseModal = ({ professor, onClose, onDone }) => {
  const [allCourses, setAllCourses] = useState([]);
  const [allGroups, setAllGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState({
    coursename: "",
    group: "",
    code: "",
  });

  useEffect(() => {
    courseAPI
      .getAll()
      .then((r) => {
        if (r.success) setAllCourses(r.data);
      })
      .catch(console.error);
  }, []);

  const handleCourseChange = (e) => {
    const opt = e.target.options[e.target.selectedIndex];
    const code = opt.getAttribute("data-id") || "";
    const coursename = e.target.value;
    setSelected({ coursename, code, group: "" });
    const course = allCourses.find((c) => c.code === code);
    setAllGroups(course?.groups || []);
  };

  const handleSubmit = async () => {
    if (!selected.coursename || !selected.group || !selected.code) {
      Swal.fire({
        title: "Incomplete",
        text: "Select both a course and a group",
        icon: "warning",
      });
      return;
    }
    try {
      setLoading(true);
      await professorAPI.addCourse(professor._id, selected);
      await Swal.fire({
        icon: "success",
        title: "Course assigned!",
        showConfirmButton: false,
        timer: 1500,
      });
      onClose();
      if (onDone) onDone();
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Failed",
        text: err.message || "Could not assign course",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] bg-black/40 backdrop-blur-sm flex justify-center items-center p-6">
      <div className="w-full max-w-[480px]  rounded-lg t-card shadow-2xl p-8">
        <div className="flex justify-between items-center mb-6 t-divider pb-5">
          <div>
            <h4 className="text-lg font-bold ">Assign Course</h4>
            <p className="t-text-muted text-sm mt-0.5">
              Link a course to this professor
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-xl t-icon-btn t-text-muted transition-all border-none cursor-pointer"
          >
            <i className="fa-solid fa-xmark text-lg"></i>
          </button>
        </div>
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold ">Course</label>
            <select
              className="w-full px-4 py-2.5 t-input rounded-xl text-sm outline-none focus:border-blue-400 transition-all cursor-pointer"
              onChange={handleCourseChange}
              disabled={loading}
              value={selected.coursename}
            >
              <option value="">Choose a course...</option>
              {allCourses.map((c, i) => (
                <option key={c._id || i} value={c.courseName} data-id={c.code}>
                  {c.courseName} ({c.code})
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold ">Group</label>
            <select
              className="w-full px-4 py-2.5 t-input rounded-xl text-sm outline-none focus:border-blue-400 transition-all cursor-pointer disabled:opacity-50"
              onChange={(e) =>
                setSelected((p) => ({ ...p, group: e.target.value }))
              }
              disabled={loading || !selected.code}
              value={selected.group}
            >
              <option value="">
                {!selected.code ? "Select a course first" : "Choose a group..."}
              </option>
              {allGroups.map((g, i) => (
                <option key={i} value={g}>
                  Group: {g}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={handleSubmit}
            disabled={loading || !selected.group}
            className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-xl transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 border-none cursor-pointer mt-2"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <i className="fa-solid fa-link text-sm"></i>
            )}
            {loading ? "Assigning..." : "Assign to Professor"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Remove course from professor ───────────────────────────────────────────
export const RemoveCourseModal = ({ professor, onClose, onDone }) => {
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!selected) {
      Swal.fire({ title: "Select a course", icon: "warning" });
      return;
    }
    try {
      setLoading(true);
      await professorAPI.removeCourse(professor._id, selected);
      await Swal.fire({
        icon: "success",
        title: "Course removed!",
        showConfirmButton: false,
        timer: 1500,
      });
      onClose();
      if (onDone) onDone();
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Failed",
        text: err.message || "Could not remove course",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] bg-black/40 backdrop-blur-sm flex justify-center items-center p-6">
      <div className="w-full max-w-[480px]  rounded-lg t-card shadow-2xl p-8">
        <div className="flex justify-between items-center mb-6 t-divider pb-5">
          <div>
            <h4 className="text-lg font-bold ">Remove Course</h4>
            <p className="t-text-muted text-sm mt-0.5">
              Unassign a course from this professor
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-xl t-icon-btn t-text-muted transition-all border-none cursor-pointer"
          >
            <i className="fa-solid fa-xmark text-lg"></i>
          </button>
        </div>
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold ">
              Select Course to Remove
            </label>
            <select
              onChange={(e) => setSelected(e.target.value)}
              value={selected}
              disabled={loading}
              className="w-full px-4 py-2.5 t-input rounded-xl text-sm outline-none focus:border-blue-400 transition-all cursor-pointer"
            >
              <option value="">Choose an assigned course...</option>
              {professor?.courses?.map((c, i) => (
                <option key={i} value={c.code}>
                  {c.coursename} (Group: {c.group})
                </option>
              ))}
            </select>
          </div>
          <div className="bg-red-50 border border-red-100 rounded-xl p-4 flex items-start gap-3">
            <div className="w-8 h-8 bg-red-100 rounded-lg t-card flex items-center justify-center text-red-500 flex-shrink-0">
              <i className="fa-solid fa-triangle-exclamation text-sm"></i>
            </div>
            <p className=" text-xs leading-relaxed">
              This removes the professor's access to this course. Existing
              attendance records are kept.
            </p>
          </div>
          <button
            onClick={handleSubmit}
            disabled={loading || !selected}
            className="w-full py-3 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded-xl transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 border-none cursor-pointer"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <i className="fa-solid fa-trash-can text-sm"></i>
            )}
            {loading ? "Removing..." : "Confirm Removal"}
          </button>
        </div>
      </div>
    </div>
  );
};
