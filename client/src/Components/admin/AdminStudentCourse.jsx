import React, { useEffect, useState } from "react";
import { studentAPI } from "../../services/api";
import {
  AssignStudentCourseModal,
  RemoveStudentCourseModal,
} from "./StudentCourseModal";
import InstructionNote from "../shared/InstructionNote";

export const AdminStudentCourse = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [current, setCurrent] = useState(null);
  const [mode, setMode] = useState(null);
  const [sortKey, setSortKey] = useState("name");
  const [sortDir, setSortDir] = useState("asc");

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await studentAPI.getAll();
      if (res.success) setStudents(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filtered = students
    .filter((s) => {
      const q = search.toLowerCase();
      return (
        !q ||
        s.studentname?.toLowerCase().includes(q) ||
        s.accountId?.email?.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      let valA, valB;
      if (sortKey === "name") {
        valA = a.studentname?.toLowerCase() || "";
        valB = b.studentname?.toLowerCase() || "";
      } else {
        valA = new Date(a.createdAt || 0);
        valB = new Date(b.createdAt || 0);
      }
      if (valA < valB) return sortDir === "asc" ? -1 : 1;
      if (valA > valB) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };

  const openModal = (student, m) => {
    setCurrent(student);
    setMode(m);
  };
  const closeModal = () => {
    setCurrent(null);
    setMode(null);
  };

  if (loading)
    return (
      <div className="min-h-screen t-page flex items-center justify-center">
        <div className="w-10 h-10 border-[3px] border-blue-200 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );

  return (
    <div className="min-h-screen t-page flex flex-col">
      {mode === "assign" && current && (
        <AssignStudentCourseModal
          student={current}
          onClose={closeModal}
          onDone={fetchStudents}
        />
      )}
      {mode === "remove" && current && (
        <RemoveStudentCourseModal
          student={current}
          onClose={closeModal}
          onDone={fetchStudents}
        />
      )}

      <div className="px-8 py-5 pt-20" style={{ background: "#eef2f7", borderBottom: "1px solid #dde3ed" }}>
        <div className="max-w-[1400px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:mt-[4rem]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: "#6366f1" }}>
              Admin Panel
            </p>
            <h1 className="text-2xl font-bold" style={{ color: "#0f172a" }}>Student Courses</h1>
          </div>
          <div className="px-4 py-2 rounded-xl flex items-center gap-2" style={{ background: "#ede9fe", border: "1px solid #c4b5fd" }}>
            <span className="text-xs font-medium" style={{ color: "#6d28d9" }}>Total Students</span>
            <span className="text-sm font-bold" style={{ color: "#7c3aed" }}>{students.length}</span>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto w-full px-8 py-4 flex flex-col flex-1">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <p className="text-sm t-text-muted">{filtered.length} students</p>
          <div className="flex items-center gap-2">
            {/* Sort buttons */}
            <div className="flex items-center gap-1 p-1 rounded-xl" style={{ background: "#f7f9fc", border: "1px solid #dde3ed" }}>
              {[
                { key: "name", label: "Name", icon: "fa-arrow-down-a-z" },
                { key: "date", label: "Date", icon: "fa-calendar" },
              ].map(({ key, label, icon }) => (
                <button
                  key={key}
                  onClick={() => toggleSort(key)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border-none"
                  style={{
                    background: sortKey === key ? "#ffffff" : "transparent",
                    color: sortKey === key ? "#0f172a" : "#8a99b0",
                    boxShadow: sortKey === key ? "0 1px 3px rgba(15,23,42,0.08)" : "none",
                  }}
                >
                  <i className={`fa-solid ${icon} text-[10px]`} />
                  {label}
                  {sortKey === key && (
                    <i className={`fa-solid fa-arrow-${sortDir === "asc" ? "up" : "down"} text-[9px]`}
                      style={{ color: "#2563eb" }} />
                  )}
                </button>
              ))}
            </div>
            {/* Search */}
            <div className="relative">
              <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 t-text-muted text-sm pointer-events-none" />
              <input
                onChange={(e) => setSearch(e.target.value)}
                type="text"
                placeholder="Search by name or email..."
                className="w-full md:w-72 pl-10 pr-4 py-2.5 t-input rounded-xl text-sm outline-none focus:border-blue-400 transition-all placeholder:t-text-muted"
              />
            </div>
          </div>
        </div>

        <div className=" rounded-lg t-card overflow-hidden">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3 t-text-muted">
              <i className="fa-solid fa-graduation-cap text-4xl" />
              <p className="text-sm font-medium">No students found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr style={{ background: "#f7f9fc", borderBottom: "1px solid #dde3ed" }}>
                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: "#8a99b0" }}>
                      Student
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: "#8a99b0" }}>
                      Enrolled Courses
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider" style={{ color: "#8a99b0" }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((std, i) => (
                    <tr key={std._id || i} className="t-table-row">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                            {std.studentname?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <span className="font-semibold  text-sm block">
                              {std.studentname}
                            </span>
                            <span className="text-xs t-text-muted">
                              {std.accountId?.email || "—"}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div
                          className="flex gap-1.5 overflow-x-auto courses-drag"
                          style={{ maxWidth: "30rem", cursor: "grab", scrollbarWidth: "none", msOverflowStyle: "none" }}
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
                          {std.courses?.length > 0 ? (
                            std.courses.map((c, ci) => (
                              <span
                                key={ci}
                                className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-600 border border-blue-200 rounded-full text-xs font-medium flex-shrink-0 select-none"
                              >
                                {c.coursename}
                                <span className="text-blue-400">· {c.group}</span>
                              </span>
                            ))
                          ) : (
                            <span className="t-text-muted text-sm italic select-none">
                              No courses assigned
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => openModal(std, "assign")}
                            className="px-3 py-1.5 bg-blue-50 text-blue-600 border border-blue-200 rounded-lg t-card text-xs font-semibold hover:bg-blue-100 transition-all cursor-pointer flex items-center gap-1.5"
                          >
                            <i className="fa-solid fa-plus text-[10px]" />{" "}
                            Assign
                          </button>
                          {std.courses?.length > 0 && (
                            <button
                              onClick={() => openModal(std, "remove")}
                              className="px-3 py-1.5 bg-red-50 text-red-500 border border-red-200 rounded-lg t-card text-xs font-semibold hover:bg-red-100 transition-all cursor-pointer flex items-center gap-1.5"
                            >
                              <i className="fa-solid fa-minus text-[10px]" />{" "}
                              Remove
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
