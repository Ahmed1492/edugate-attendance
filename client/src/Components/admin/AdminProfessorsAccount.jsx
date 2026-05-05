import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { adminProfAccountAPI } from "../../services/api";
import InstructionNote from "../shared/InstructionNote";

const Spinner = () => (
  <div className="min-h-screen t-page flex items-center justify-center">
    <div className="w-10 h-10 border-[3px] border-blue-200 border-t-blue-500 rounded-full animate-spin" />
  </div>
);

const DeleteModal = ({ account, onCancel, onConfirm }) => (
  <div className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-sm flex justify-center items-center p-4">
    <div className="w-[28rem]  rounded-lg t-card shadow-2xl p-8 text-center">
      <div className="w-14 h-14 bg-red-50 rounded-lg t-card flex items-center justify-center text-red-500 mx-auto mb-5">
        <i className="fa-solid fa-triangle-exclamation text-2xl" />
      </div>
      <h4 className="text-xl font-bold  mb-2">Delete Account?</h4>
      <p className="muted text-sm leading-relaxed mb-7 px-2">
        This will permanently delete{" "}
        <span className="primary font-semibold">{account.email}</span>.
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

export const AdminProfessorsAccount = () => {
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
      const res = await adminProfAccountAPI.getAll();
      if (res.success) setAccounts(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await adminProfAccountAPI.delete(toDelete._id);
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
      return (!q || a.name?.toLowerCase().includes(q) || a.email?.toLowerCase().includes(q) || a.role?.toLowerCase().includes(q));
    })
    .sort((a, b) => {
      const valA = sortKey === "name" ? (a.name?.toLowerCase() || "") : new Date(a.createdAt || 0);
      const valB = sortKey === "name" ? (b.name?.toLowerCase() || "") : new Date(b.createdAt || 0);
      if (valA < valB) return sortDir === "asc" ? -1 : 1;
      if (valA > valB) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

  const admins = accounts.filter((a) => a.role === "Admin").length;
  const doctors = accounts.filter((a) => a.role === "Doctor").length;

  if (loading) return <Spinner />;

  return (
    <div className="min-h-screen t-page flex flex-col">
      {toDelete && (
        <DeleteModal
          account={toDelete}
          onCancel={() => setToDelete(null)}
          onConfirm={confirmDelete}
        />
      )}
      <div className="px-8 py-5 pt-20 bg-gradient-to-r bg-gray-800 text-white text-white">
        <div className="max-w-[1400px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:mt-[4rem]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest mb-1 text-blue-400">
              Admin Panel
            </p>
            <h1 className="text-2xl font-bold text-white">
              Faculty &amp; Admin Accounts
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 rounded-xl flex items-center gap-2 bg-amber-500/10 border border-amber-500/20">
              <span className="text-xs font-medium text-amber-300">Admins</span>
              <span className="text-sm font-bold text-amber-400">{admins}</span>
            </div>
            <div className="px-4 py-2 rounded-xl flex items-center gap-2 bg-blue-500/10 border border-blue-500/20">
              <span className="text-xs font-medium text-blue-300">
                Professors
              </span>
              <span className="text-sm font-bold text-blue-400">{doctors}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto w-full px-8 py-4 flex flex-col">
        <InstructionNote
          title="Professor Accounts Management"
          instructions={[
            "View all faculty and admin accounts in the table below",
            "Use the search bar to filter by name, email, or role",
            "Click on account actions to edit or delete accounts",
            "Account statistics are shown in the header above"
          ]}
          icon="fas fa-user-shield"
        />
      </div>

      <div className="max-w-[1400px] mx-auto w-full px-8 py-4 flex flex-col flex-1">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <p className="text-sm ">{filtered.length} accounts</p>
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
              <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2  text-sm pointer-events-none" />
              <input onChange={(e) => setSearch(e.target.value)} type="text" placeholder="Search by name, email or role..."
                className="w-full md:w-72 pl-10 pr-4 py-2.5 t-input rounded-xl text-sm outline-none focus:border-blue-400 transition-all placeholder:muted" />
            </div>
          </div>
        </div>

        <div className=" rounded-lg t-card overflow-hidden">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3 ">
              <i className="fa-solid fa-users-slash text-4xl" />
              <p className="text-sm font-medium">No accounts found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse ">
               <thead>
  <tr className="bg-gray-800">
    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
      Name
    </th>
    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
      Username
    </th>
    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
      Email
    </th>
    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
      Phone
    </th>
    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
      Role
    </th>
    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-300 uppercase tracking-wider">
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
                      <td className="px-6 py-4">
                        <span className="text-sm ">
                          {acc.phoneNumber || "—"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${acc.role === "Admin" ? "bg-amber-50 text-amber-600 border border-amber-200" : "bg-blue-50 text-blue-600 border border-blue-200"}`}
                        >
                          <i
                            className={`fa-solid ${acc.role === "Admin" ? "fa-crown" : "fa-chalkboard-user"} text-[10px]`}
                          />
                          {acc.role === "Doctor" ? "Professor" : acc.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => setToDelete(acc)}
                          className="w-9 h-9 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition-all inline-flex items-center justify-center cursor-pointer border-none"
                        >
                          <i className="fa-solid fa-trash-can text-sm" />
                        </button>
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
