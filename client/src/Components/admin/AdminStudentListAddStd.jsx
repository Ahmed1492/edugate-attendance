import React, { useState } from "react";
import Swal from "sweetalert2";
import { studentAccountAPI } from "../../services/api";

export const AdminStudentListAddStd = ({
  setAddNewStudentMode,
  onStudentAdded,
}) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    phoneNumber: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    const { name, username, email, phoneNumber, password } = formData;
    if (!name || !username || !email || !phoneNumber || !password) {
      Swal.fire({
        title: "Missing Fields",
        text: "Please fill all registration fields",
        icon: "warning",
        background: "#1e293b",
        color: "#f8fafc",
      });
      return;
    }

    try {
      setLoading(true);
      await studentAccountAPI.create(formData);
      await Swal.fire({
        icon: "success",
        title: "Student Registered!",
        showConfirmButton: false,
        timer: 1500,
        background: "#1e293b",
        color: "#f8fafc",
      });
      setAddNewStudentMode(false);
      if (onStudentAdded) onStudentAdded();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Registration Failed",
        text: error.message || "Failed to create student account",
        background: "#1e293b",
        color: "#f8fafc",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] bg-black/80 backdrop-blur-[6px] flex justify-center items-center p-4 overflow-y-auto">
      <div className="w-[32rem] bg-glass-modal backdrop-blur-[32px] rounded-[32px] p-10 border border-white/10 shadow-2xl my-auto animate-in fade-in zoom-in duration-300">
        <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-6">
          <div className="flex flex-col gap-1">
            <h4 className="text-2xl font-bold text-white tracking-tight">
              Add New Student
            </h4>
            <p className="text-white/40 text-xs font-medium">
              Create a new student identity in the system
            </p>
          </div>
          <div
            onClick={() => setAddNewStudentMode(false)}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-all cursor-pointer"
          >
            <i className="fa-solid fa-xmark text-xl text-white/60 hover:text-red-400"></i>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.2em] ml-1">
                Full Student Name
              </label>
              <input
                name="name"
                onChange={handleChange}
                type="text"
                placeholder="e.g. Johnathan Smith"
                disabled={loading}
                className="w-full px-5 py-3.5 bg-slate-900/90 border border-white/10 rounded-xl text-white outline-none focus:border-blue-500/50 transition-all placeholder:text-white/10 shadow-inner"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.2em] ml-1">
                  Username / ID
                </label>
                <input
                  name="username"
                  onChange={handleChange}
                  type="text"
                  placeholder="john_24"
                  disabled={loading}
                  className="w-full px-5 py-3.5 bg-slate-900/90 border border-white/10 rounded-xl text-white outline-none focus:border-blue-500/50 transition-all placeholder:text-white/10 shadow-inner"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.2em] ml-1">
                  Phone Number
                </label>
                <input
                  name="phoneNumber"
                  onChange={handleChange}
                  type="text"
                  placeholder="012XXXXXXXX"
                  disabled={loading}
                  className="w-full px-5 py-3.5 bg-slate-900/90 border border-white/10 rounded-xl text-white outline-none focus:border-blue-500/50 transition-all placeholder:text-white/10 shadow-inner"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.2em] ml-1">
                Email Address
              </label>
              <input
                name="email"
                onChange={handleChange}
                type="email"
                placeholder="student@edugate.com"
                disabled={loading}
                className="w-full px-5 py-3.5 bg-slate-900/90 border border-white/10 rounded-xl text-white outline-none focus:border-blue-500/50 transition-all placeholder:text-white/10 shadow-inner"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.2em] ml-1">
                Secure Password
              </label>
              <input
                name="password"
                onChange={handleChange}
                type="password"
                placeholder="••••••••"
                disabled={loading}
                className="w-full px-5 py-3.5 bg-slate-900/90 border border-white/10 rounded-xl text-white outline-none focus:border-blue-500/50 transition-all placeholder:text-white/10 shadow-inner"
              />
            </div>
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-4.5 bg-gradient-to-r from-blue-600/80 to-indigo-600/80 hover:from-blue-600 hover:to-indigo-600 text-white rounded-lg t-card font-bold mt-10 transition-all active:scale-[0.98] shadow-xl shadow-blue-900/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          ) : (
            <i className="fa-solid fa-user-plus text-sm"></i>
          )}
          {loading ? "Registering Student..." : "Register Student"}
        </button>
      </div>
    </div>
  );
};
