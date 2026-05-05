import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { studentAPI, studentAccountAPI } from "../../services/api";
import InstructionNote from "../shared/InstructionNote";

const AddStudentModal = ({ onClose, onAdded }) => {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    phoneNumber: "",
    password: "",
  });
  const update = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async () => {
    if (Object.values(form).some((v) => !v)) {
      Swal.fire({
        title: "Incomplete",
        text: "All fields are required",
        icon: "warning",
      });
      return;
    }
    try {
      setLoading(true);
      await studentAccountAPI.create(form);
      await Swal.fire({
        icon: "success",
        title: "Student added",
        showConfirmButton: false,
        timer: 1200,
      });
      onClose();
      if (onAdded) onAdded();
    } catch (e) {
      Swal.fire({ icon: "error", title: "Error", text: e.message });
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ name, label, type = "text", placeholder }) => (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold ">{label}</label>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        onChange={update}
        disabled={loading}
        className="w-full px-4 py-2.5 t-input rounded-xl text-sm outline-none focus:border-blue-400 transition-all placeholder:t-text-muted"
      />
    </div>
  );

  return (
    <div className="fixed inset-0 z-[10000] bg-black/40 backdrop-blur-sm flex justify-center items-center p-4">
      <div className="w-[32rem] t-card rounded-lg t-card shadow-2xl p-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h4 className="text-xl font-bold ">Add Student</h4>
            <p className="t-text-muted text-sm mt-0.5">
              Create a new student account
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-xl t-icon-btn transition-all t-text-muted border-none bg-transparent cursor-pointer"
          >
            <i className="fa-solid fa-xmark text-lg" />
          </button>
        </div>
        <div className="flex flex-col gap-4">
          <Field name="name" label="Full Name" placeholder="Full name" />
          <div className="grid grid-cols-2 gap-4">
            <Field name="username" label="Username" placeholder="username" />
            <Field name="phoneNumber" label="Phone" placeholder="01XXXXXXXXX" />
          </div>
          <Field
            name="email"
            label="Email"
            type="email"
            placeholder="email@example.com"
          />
          <Field
            name="password"
            label="Password"
            type="password"
            placeholder="••••••••"
          />
        </div>
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-xl mt-6 transition-all disabled:opacity-50 flex items-center justify-center gap-2 border-none cursor-pointer"
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <i className="fa-solid fa-user-plus" />
          )}
          {loading ? "Adding..." : "Add Student"}
        </button>
      </div>
    </div>
  );
};

const DeleteModal = ({ student, onCancel, onConfirm }) => (
  <div className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-sm flex justify-center items-center p-4">
    <div className="w-[28rem] t-card rounded-lg t-card shadow-2xl p-8 text-center">
      <div className="w-14 h-14 bg-red-50 rounded-lg t-card flex items-center justify-center text-red-500 mx-auto mb-5">
        <i className="fa-solid fa-user-xmark text-2xl" />
      </div>
      <h4 className="text-xl font-bold  mb-2">Delete Student?</h4>
      <p className="t-text-muted text-sm leading-relaxed mb-7 px-2">
        This will permanently delete{" "}
        <span className=" font-semibold">{student.studentname}</span> and all
        associated data.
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

export const AdminStudentList = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [sortKey, setSortKey] = useState("name");
  const [sortDir, setSortDir] = useState("asc");
  const navigate = useNavigate();

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };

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

  const confirmDelete = async () => {
    try {
      await studentAccountAPI.delete(
        toDelete.accountId?._id || toDelete.accountId,
      );
      setToDelete(null);
      fetchStudents();
      Swal.fire({
        icon: "success",
        title: "Student deleted",
        showConfirmButton: false,
        timer: 1200,
      });
    } catch (e) {
      Swal.fire({ icon: "error", title: "Error", text: e.message });
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filtered = students
    .filter((s) => {
      const q = search.toLowerCase();
      return (!q || s.studentname?.toLowerCase().includes(q) || s.accountId?.email?.toLowerCase().includes(q));
    })
    .sort((a, b) => {
      const valA = sortKey === "name" ? (a.studentname?.toLowerCase() || "") : new Date(a.createdAt || 0);
      const valB = sortKey === "name" ? (b.studentname?.toLowerCase() || "") : new Date(b.createdAt || 0);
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
      {showAdd && (
        <AddStudentModal
          onClose={() => setShowAdd(false)}
          onAdded={fetchStudents}
        />
      )}
      {toDelete && (
        <DeleteModal
          student={toDelete}
          onCancel={() => setToDelete(null)}
          onConfirm={confirmDelete}
        />
      )}

      <div className="px-8 py-5 pt-20 bg-gray-800 text-white" >
        <div className="max-w-[1400px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:mt-[4rem]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: "#7c3aed" }}>
              Admin Panel
            </p>
            <h1 className="text-2xl font-bold" >Student List</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 rounded-xl flex items-center gap-2" style={{ background: "#ede9fe", border: "1px solid #c4b5fd" }}>
              <span className="text-xs font-medium" style={{ color: "#6d28d9" }}>
                Total Students
              </span>
              <span className="text-sm font-bold" style={{ color: "#7c3aed" }}>
                {students.length}
              </span>
            </div>
            <button
              onClick={() => setShowAdd(true)}
              className="px-4 py-2 text-white text-sm font-semibold rounded-xl transition-all flex items-center gap-2 border-none cursor-pointer"
              style={{ background: "linear-gradient(135deg,#2563eb,#4f46e5)" }}
            >
              <i className="fa-solid fa-plus text-xs" /> Add Student
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto w-full px-8 py-4 flex flex-col">
        <InstructionNote
          title="Student List Management"
          instructions={[
            "View all registered students in the table below",
            "Use the search bar to filter by name or email",
            "Click 'Add Student' to create new student accounts",
            "Use action buttons to edit or delete student records"
          ]}
          icon="fas fa-users"
        />
      </div>

      <div className="max-w-[1400px] mx-auto w-full px-8 py-4 flex flex-col flex-1">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <p className="text-sm t-text-muted">{filtered.length} students</p>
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

        <div className="t-card rounded-lg t-card overflow-hidden">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3 t-text-muted">
              <i className="fa-solid fa-users-viewfinder text-4xl" />
              <p className="text-sm font-medium">No students found</p>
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
                      Email
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: "#8a99b0" }}>
                      Phone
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
                            <button
                              onClick={() => {
                                const accountId = typeof std.accountId === "object" ? std.accountId?._id : std.accountId;
                                if (accountId) navigate(`/admin/profile/${accountId}`);
                              }}
                              className="font-semibold text-sm text-blue-600 hover:text-blue-800 hover:underline transition-colors text-left cursor-pointer border-none bg-transparent p-0"
                            >
                              {std.studentname}
                            </button>
                            <span className="text-xs t-text-muted block">
                              ID: {std._id?.slice(-8).toUpperCase()}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm ">
                          {std.accountId?.email || "—"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm t-text-muted">
                          {std.accountId?.phoneNumber || "—"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => {
                              const accountId = typeof std.accountId === "object" ? std.accountId?._id : std.accountId;
                              if (accountId) navigate(`/admin/profile/${accountId}`);
                            }}
                            className="w-9 h-9 rounded-xl bg-blue-50 text-blue-500 hover:bg-blue-100 transition-all inline-flex items-center justify-center cursor-pointer border-none"
                            title="View Profile"
                          >
                            <i className="fa-solid fa-eye text-sm" />
                          </button>
                          <button
                            onClick={() => setToDelete(std)}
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
