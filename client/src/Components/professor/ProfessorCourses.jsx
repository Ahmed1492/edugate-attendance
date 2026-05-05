import React, { useEffect, useState } from "react";
import { AssignCourseModal, RemoveCourseModal } from "./ProfessorCourseModal";
import { professorAPI } from "../../services/api";
import Swal from "sweetalert2";
import InstructionNote from "../shared/InstructionNote";

export const ProfessorCourses = ({ onManageGroups }) => {
  const [professors, setProfessors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assignTarget, setAssignTarget] = useState(null);
  const [removeTarget, setRemoveTarget] = useState(null);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("name");
  const [sortDir, setSortDir] = useState("asc");

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };

  const fetchProfessors = async () => {
    try {
      setLoading(true);
      const res = await professorAPI.getAll();
      if (res.success) setProfessors(res.data.filter((p) => p.isActive));
    } catch {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to load professors",
      });
    } finally {
      setLoading(false);
    }
  };

  const removeEmptyProf = async (prof) => {
    const r = await Swal.fire({
      title: "Remove Professor?",
      text: `Remove ${prof.name}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Remove",
    });
    if (!r.isConfirmed) return;
    try {
      await professorAPI.updateStatus(prof._id, false);
      fetchProfessors();
    } catch {
      Swal.fire({ icon: "error", title: "Error", text: "Failed" });
    }
  };

  useEffect(() => {
    fetchProfessors();
  }, []);

  const filtered = professors
    .filter((p) => !search || p.name?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const valA = sortKey === "name" ? (a.name?.toLowerCase() || "") : new Date(a.createdAt || 0);
      const valB = sortKey === "name" ? (b.name?.toLowerCase() || "") : new Date(b.createdAt || 0);
      if (valA < valB) return sortDir === "asc" ? -1 : 1;
      if (valA > valB) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

  return (
    <>
      {assignTarget && (
        <AssignCourseModal
          professor={assignTarget}
          onClose={() => setAssignTarget(null)}
          onDone={fetchProfessors}
        />
      )}
      {removeTarget && (
        <RemoveCourseModal
          professor={removeTarget}
          onClose={() => setRemoveTarget(null)}
          onDone={fetchProfessors}
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 t-divider flex-shrink-0 bg-gray-800 text-white text-white">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg t-card bg-blue-50 border border-blue-100 flex items-center justify-center">
            <i className="fa-solid fa-chalkboard-user text-blue-500 text-xs" />
          </div>
          <span className="font-bold  text-lg">Professors Courses</span>
        </div>
        <div className="flex items-center gap-2">
          {onManageGroups && (
            <button
              onClick={onManageGroups}
              className="flex items-center gap-1.5 px-3 py-1.5 t-muted t-border rounded-lg t-card t-text-muted text-xs font-medium hover: transition-all cursor-pointer"
            >
              <i className="fa-solid fa-layer-group text-[10px]" />
              Groups
            </button>
          )}
          <div className="relative">
            <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 t-text-muted text-xs pointer-events-none" />
            <input
              onChange={(e) => setSearch(e.target.value)}
              type="text"
              placeholder="Search professor..."
              className="pl-8 pr-4 py-1.5 t-input rounded-lg t-card text-xs outline-none focus:border-blue-300 transition-all placeholder:t-text-muted w-44"
            />
          </div>
          {/* Sort */}
          <div className="flex items-center gap-0.5 p-0.5 rounded-lg" style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)" }}>
            {[{ key: "name", icon: "fa-arrow-down-a-z", title: "Sort by name" }, { key: "date", icon: "fa-calendar", title: "Sort by date" }].map(({ key, icon, title }) => (
              <button key={key} onClick={() => toggleSort(key)} title={title}
                className="w-6 h-6 flex items-center justify-center rounded cursor-pointer border-none transition-all"
                style={{ background: sortKey === key ? "rgba(255,255,255,0.2)" : "transparent", color: sortKey === key ? "#fff" : "rgba(255,255,255,0.4)" }}>
                <i className={`fa-solid ${sortKey === key ? `fa-arrow-${sortDir === "asc" ? "up" : "down"}` : icon} text-[9px]`} />
              </button>
            ))}
          </div>
          <button
            onClick={fetchProfessors}
            className="w-7 h-7 flex items-center justify-center rounded-lg t-card t-icon-btn transition-all cursor-pointer"
          >
            <i
              className={`fa-solid fa-rotate text-xs ${loading ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </div>

      {/* Instructions */}
      {/* <InstructionNote
        title="Professor Courses Management"
        instructions={[
          "View all active professors and their assigned courses",
          "Use search bar to filter professors by name",
          "Click 'Assign Course' to add courses to professors",
          "Click 'Remove' to unassign courses from professors"
        ]}
        icon="fas fa-chalkboard-user"
      /> */}

      {/* Table */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden min-h-0 bg-white shadow-sm">
        {loading && professors.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-6 h-6 border-2 border-blue-200 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 t-text-muted">
            <i className="fa-solid fa-user-slash text-4xl" />
            <p className="text-sm font-medium">No professors found</p>
          </div>
        ) : (
          <table className="w-full border-collapse">
            <thead className="sticky top-0  z-10">
              <tr className="t-divider bg-white">
                <th className="px-5 py-3 text-left text-xs font-semibold t-text-muted uppercase tracking-wide">
                  Name
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold t-text-muted uppercase tracking-wide">
                  Courses
                </th>
                <th className="px-5 py-3 text-center text-xs font-semibold t-text-muted uppercase tracking-wide w-24">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((prof, i) => (
                <tr key={prof._id || i} className="t-table-row group">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {prof.name?.[0]?.toUpperCase()}
                      </div>
                      <span className="text-sm font-semibold ">
                        {prof.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div
                      className="flex gap-1.5 overflow-x-auto courses-drag"
                      style={{ maxWidth: "19rem", cursor: "grab", scrollbarWidth: "none", msOverflowStyle: "none" }}
                      onMouseDown={e => {
                        const el = e.currentTarget;
                        el.style.cursor = "grabbing";
                        el.dataset.dragging = "1";
                        el.dataset.startX = e.pageX - el.offsetLeft;
                        el.dataset.scrollLeft = el.scrollLeft;
                      }}
                      onMouseMove={e => {
                        const el = e.currentTarget;
                        if (el.dataset.dragging !== "1") return;
                        e.preventDefault();
                        const x = e.pageX - el.offsetLeft;
                        const walk = (x - Number(el.dataset.startX)) * 1.2;
                        el.scrollLeft = Number(el.dataset.scrollLeft) - walk;
                      }}
                      onMouseUp={e => { e.currentTarget.style.cursor = "grab"; e.currentTarget.dataset.dragging = "0"; }}
                      onMouseLeave={e => { e.currentTarget.style.cursor = "grab"; e.currentTarget.dataset.dragging = "0"; }}
                    >
                      {prof.courses?.length > 0 ? (
                        prof.courses.map((c, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 border border-blue-100 rounded-lg text-xs font-medium text-blue-600 flex-shrink-0 select-none"
                          >
                            {c.coursename}
                            <span className="text-blue-300">·</span>
                            <span className="text-blue-400">{c.group}</span>
                          </span>
                        ))
                      ) : (
                        <span className="text-xs t-text-muted italic select-none">
                          No courses added
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => setAssignTarget(prof)}
                        className="w-7 h-7 rounded-lg t-card bg-blue-50 border border-blue-200 text-blue-500 hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-all flex items-center justify-center cursor-pointer"
                        title="Assign course"
                      >
                        <i className="fa-solid fa-plus text-[10px]" />
                      </button>
                      {prof.courses?.length > 0 ? (
                        <button
                          onClick={() => setRemoveTarget(prof)}
                          className="w-7 h-7 rounded-lg t-card t-muted t-border t-text-muted hover:bg-red-500 hover:text-white hover:border-red-500 transition-all flex items-center justify-center cursor-pointer"
                          title="Remove course"
                        >
                          <i className="fa-solid fa-minus text-[10px]" />
                        </button>
                      ) : (
                        <button
                          onClick={() => removeEmptyProf(prof)}
                          className="w-7 h-7 rounded-lg t-card bg-red-50 border border-red-200 text-red-400 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all flex items-center justify-center cursor-pointer"
                          title="Remove professor"
                        >
                          <i className="fa-solid fa-trash-can text-[10px]" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
};
