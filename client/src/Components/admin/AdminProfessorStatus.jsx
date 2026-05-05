import React, { useEffect, useState } from "react";
import { professorAPI } from "../../services/api";
import Swal from "sweetalert2";
import InstructionNote from "../shared/InstructionNote";

export const AdminProfessorStatus = () => {
  const [professors, setProfessors] = useState([]);
  const [loading, setLoading] = useState(true);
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
      if (res.success) setProfessors(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (prof) => {
    const newStatus = !prof.isActive;
    try {
      await professorAPI.updateStatus(prof._id, newStatus);
      setProfessors((prev) =>
        prev.map((p) =>
          p._id === prof._id ? { ...p, isActive: newStatus } : p,
        ),
      );
      Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 2000,
      }).fire({
        icon: "success",
        title: `Professor marked ${newStatus ? "Active" : "Inactive"}`,
      });
    } catch (e) {
      Swal.fire({ icon: "error", title: "Error", text: e.message });
    }
  };

  useEffect(() => {
    fetchProfessors();
  }, []);

  const filtered = professors
    .filter((p) => {
      const q = search.toLowerCase();
      return (!q || p.name?.toLowerCase().includes(q) || p.accountId?.email?.toLowerCase().includes(q));
    })
    .sort((a, b) => {
      const valA = sortKey === "name" ? (a.name?.toLowerCase() || "") : new Date(a.createdAt || 0);
      const valB = sortKey === "name" ? (b.name?.toLowerCase() || "") : new Date(b.createdAt || 0);
      if (valA < valB) return sortDir === "asc" ? -1 : 1;
      if (valA > valB) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

  const active = professors.filter((p) => p.isActive).length;
  const inactive = professors.length - active;

  if (loading)
    return (
      <div className="min-h-screen t-page flex items-center justify-center">
        <div className="w-10 h-10 border-[3px] border-blue-200 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );

  return (
    <div className="min-h-screen t-page flex flex-col">
      <div className="t-header px-8 py-5 pt-20 bg-gray-800 text-white">
        <div className="max-w-[1400px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:mt-[4rem]">
          <div>
            <p className="text-xs font-semibold text-emerald-500 uppercase tracking-widest mb-1">
              Admin Panel
            </p>
            <h1 className="text-2xl font-bold ">Professor Status</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 rounded-xl flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20">
              <span className="text-xs font-medium text-emerald-300">
                Active
              </span>
              <span className="text-sm font-bold text-emerald-400">
                {active}
              </span>
            </div>
            <div className="px-4 py-2 rounded-xl flex items-center gap-2 bg-gray-500/10 border border-gray-500/20">
              <span className="text-xs font-medium text-gray-400">
                Inactive
              </span>
              <span className="text-sm font-bold text-gray-400">
                {inactive}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto w-full px-8 py-4 flex flex-col">
        <InstructionNote
          title="Professor Status Management"
          instructions={[
            "View all professors and their active/inactive status below",
            "Use the search bar to filter by name or email",
            "Click the status toggle to activate or deactivate professors",
            "Active professors can access the system and manage courses"
          ]}
          icon="fas fa-toggle-on"
        />
      </div>

      <div className="max-w-[1400px] mx-auto w-full px-8 py-4 flex flex-col flex-1">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <p className="text-sm t-text-muted">{filtered.length} professors</p>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 p-1 rounded-xl" style={{ background: "#f7f9fc", border: "1px solid #dde3ed" }}>
              {[{ key: "name", label: "Name", icon: "fa-arrow-down-a-z" }, { key: "date", label: "Date", icon: "fa-calendar" }].map(({ key, label, icon }) => (
                <button key={key} onClick={() => toggleSort(key)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border-none"
                  style={{ background: sortKey === key ? "#ffffff" : "transparent", color: sortKey === key ? "#0f172a" : "#8a99b0", boxShadow: sortKey === key ? "0 1px 3px rgba(15,23,42,0.08)" : "none" }}>
                  <i className={`fa-solid ${icon} text-[10px]`} />
                  {label}
                  {sortKey === key && <i className={`fa-solid fa-arrow-${sortDir === "asc" ? "up" : "down"} text-[9px]`} style={{ color: "#2563eb" }} />}
                </button>
              ))}
            </div>
            <div className="relative">
              <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 t-text-muted text-sm pointer-events-none" />
              <input onChange={(e) => setSearch(e.target.value)} type="text" placeholder="Search by name or email..."
                className="w-full md:w-72 pl-10 pr-4 py-2.5 t-input rounded-xl text-sm outline-none focus:border-blue-400 transition-all placeholder:t-text-muted" />
            </div>
          </div>
        </div>

        <div className=" rounded-lg t-card overflow-hidden">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3 t-text-muted">
              <i className="fa-solid fa-user-slash text-4xl" />
              <p className="text-sm font-medium">No professors found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="t-table-head bg-gray-800 text-gray-300">
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-300 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((prof, i) => (
                    <tr key={prof._id || i} className="t-table-row">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                            {prof.name?.[0]?.toUpperCase()}
                          </div>
                          <span className="font-semibold  text-sm">
                            {prof.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm ">
                          {prof.accountId?.email || "—"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center">
                          <button
                            onClick={() => toggleStatus(prof)}
                            className={`relative w-36 h-9 rounded-full p-1 flex transition-all duration-300 border cursor-pointer ${prof.isActive ? "bg-emerald-50 border-emerald-200" : "t-muted t-border"}`}
                          >
                            <div
                              className={`absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full transition-all duration-300 ${prof.isActive ? "left-1 bg-emerald-500" : "left-[calc(50%+2px)] bg-slate-400"}`}
                            />
                            <span
                              className={`flex-1 flex items-center justify-center text-xs font-semibold z-10 transition-colors ${prof.isActive ? "text-emerald-700" : "t-text-muted"}`}
                            >
                              Active
                            </span>
                            <span
                              className={`flex-1 flex items-center justify-center text-xs font-semibold z-10 transition-colors ${!prof.isActive ? "" : "t-text-muted"}`}
                            >
                              Inactive
                            </span>
                          </button>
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
