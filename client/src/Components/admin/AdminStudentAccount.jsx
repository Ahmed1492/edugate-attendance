import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { studentAccountAPI } from "../../services/api";
import InstructionNote from "../shared/InstructionNote";

const DeleteModal = ({ account, onCancel, onConfirm }) => (
  <div className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-sm flex justify-center items-center p-4">
    <div className="w-[28rem]  rounded-lg t-card shadow-2xl p-8 text-center">
      <div className="w-14 h-14 bg-red-50 rounded-lg t-card flex items-center justify-center text-red-500 mx-auto mb-5">
        <i className="fa-solid fa-user-xmark text-2xl" />
      </div>
      <h4 className="text-xl font-bold  mb-2">Delete Student Account?</h4>
      <p className="t-text-muted text-sm leading-relaxed mb-7 px-2">
        This will permanently remove{" "}
        <span className=" font-semibold">{account.email}</span> from the system.
      </p>
      <div className="flex gap-3">
        <button
          onClick={onCancel}
          className="flex-1 py-3 t-muted t-border rounded-xl  text-sm font-semibold hover:t-muted transition-all cursor-pointer"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="flex-1 py-3 bg-red-500 hover:bg-red-600 rounded-xl text-white text-sm font-semibold transition-all cursor-pointer border-none"
        >
          Delete
        </button>
      </div>
    </div>
  </div>
);

export const AdminStudentAccount = () => {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [sortKey, setSortKey] = useState("name");
  const [sortDir, setSortDir] = useState("asc");

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const res = await studentAccountAPI.getAll();
      if (res.success) setAccounts(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await studentAccountAPI.delete(toDelete._id);
      setToDelete(null);
      fetchAccounts();
      Swal.fire({
        icon: "success",
        title: "Account deleted",
        showConfirmButton: false,
        timer: 1200,
      });
    } catch (e) {
      Swal.fire({ icon: "error", title: "Error", text: e.message });
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const filtered = accounts
    .filter((a) => {
      const q = search.toLowerCase();
      return (!q || a.name?.toLowerCase().includes(q) || a.email?.toLowerCase().includes(q) || a.username?.toLowerCase().includes(q));
    })
    .sort((a, b) => {
      const valA = sortKey === "name" ? (a.name?.toLowerCase() || "") : new Date(a.createdAt || 0);
      const valB = sortKey === "name" ? (b.name?.toLowerCase() || "") : new Date(b.createdAt || 0);
      if (valA < valB) return sortDir === "asc" ? -1 : 1;
      if (valA > valB) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

  if (loading)
    return (
      <div className="min-h-screen t-page flex items-center justify-center">
        <div className="w-10 h-10 border-[3px] border-blue-200 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );

  return (
    <div className="min-h-screen t-page flex flex-col">
      {toDelete && (
        <DeleteModal
          account={toDelete}
          onCancel={() => setToDelete(null)}
          onConfirm={confirmDelete}
        />
      )}

      <div className="px-8 py-5 pt-20 bg-gray-800 text-white" >
        <div className="max-w-[1400px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:mt-[4rem]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: "#2563eb" }}>
              Admin Panel
            </p>
            <h1 className="text-2xl font-bold" >Student Accounts</h1>
          </div>
          <div className="px-4 py-2 rounded-xl flex items-center gap-2" style={{ background: "#ede9fe", border: "1px solid #c4b5fd" }}>
            <span className="text-xs font-medium" style={{ color: "#6d28d9" }}>
              Total Students
            </span>
            <span className="text-sm font-bold" style={{ color: "#7c3aed" }}>
              {accounts.length}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto w-full px-8 py-4 flex flex-col">
        <InstructionNote
          title="Student Accounts Management"
          instructions={[
            "View all student accounts in the table below",
            "Use the search bar to filter by name, email, or username",
            "Click on account actions to edit or delete student accounts",
            "Total student count is displayed in the header above"
          ]}
          icon="fas fa-graduation-cap"
        />
      </div>

      <div className="max-w-[1400px] mx-auto w-full px-8 py-4 flex flex-col flex-1">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <p className="text-sm t-text-muted">{filtered.length} accounts</p>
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
              <input onChange={(e) => setSearch(e.target.value)} type="text" placeholder="Search by name, email or username..."
                className="w-full md:w-72 pl-10 pr-4 py-2.5 t-input rounded-xl text-sm outline-none focus:border-blue-400 transition-all placeholder:t-text-muted" />
            </div>
          </div>
        </div>

        <div className=" rounded-lg t-card overflow-hidden">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3 t-text-muted">
              <i className="fa-solid fa-user-slash text-4xl" />
              <p className="text-sm font-medium">No student accounts found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr style={{ background: "#f7f9fc", borderBottom: "1px solid #dde3ed" }}>
                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: "#8a99b0" }}>
                      Name
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: "#8a99b0" }}>
                      Username
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: "#8a99b0" }}>
                      Email
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider" style={{ color: "#8a99b0" }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((acc, i) => (
                    <tr key={acc._id || i} className="t-table-row">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                            {acc.name?.[0]?.toUpperCase()}
                          </div>
                          <button
                            onClick={() => navigate(`/admin/profile/${acc._id}`)}
                            className="font-semibold text-sm text-blue-600 hover:text-blue-800 hover:underline transition-colors text-left"
                          >
                            {acc.name}
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm  font-mono">
                          {acc.username}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm ">{acc.email}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => navigate(`/admin/profile/${acc._id}`)}
                            className="w-9 h-9 rounded-xl bg-blue-50 text-blue-500 hover:bg-blue-100 transition-all inline-flex items-center justify-center cursor-pointer border-none"
                            title="View Profile"
                          >
                            <i className="fa-solid fa-eye text-sm" />
                          </button>
                          <button
                            onClick={() => setToDelete(acc)}
                            className="w-9 h-9 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition-all inline-flex items-center justify-center cursor-pointer border-none"
                            title="Delete"
                          >
                            <i className="fa-solid fa-trash-can text-sm" />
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
