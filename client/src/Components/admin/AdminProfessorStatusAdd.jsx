import axios from "axios";
import React, { useState } from "react";
import Swal from "sweetalert2";

export const AdminProfessorStatusAdd = ({
  seIsAddDoctorMode,
  setProfessorAccount,
  seIsReload,
  baseUrl,
}) => {
  const [loading, setLoading] = useState(false);
  const [addedProfessor, setAddedProfessor] = useState({
    name: "",
    isActive: true,
    userId: "",
  });

  const getDataFromInputs = (e) => {
    let id = e.target.id;
    let value = e.target.value;
    setAddedProfessor((prev) => ({ ...prev, [id]: value }));
  };

  const token = localStorage.getItem("myToken");

  const addNewDoctorToSystem = async () => {
    if (addedProfessor.name !== "" && addedProfessor.userId !== "") {
      try {
        setLoading(true);
        await axios.post(baseUrl + "doctors", addedProfessor, {
          headers: {
            Authorization: `Bearer ${token}`,
            "ngrok-skip-browser-warning": "true",
          },
        });

        await Swal.fire({
          icon: "success",
          title: "Professor Created",
          text: "New profile has been registered in the system",
          showConfirmButton: false,
          timer: 1500,
          background: "#1e293b",
          color: "#f8fafc",
        });

        await setProfessorAccount([]);
        await seIsReload({});
        seIsAddDoctorMode(false);
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Creation Failed",
          text:
            error.response?.data?.message ||
            error.message ||
            "Failed to add professor",
          background: "#1e293b",
          color: "#f8fafc",
        });
      } finally {
        setLoading(false);
      }
    } else {
      Swal.fire({
        title: "Missing Information",
        text: "Please provide both the professor name and system ID",
        icon: "warning",
        background: "#1e293b",
        color: "#f8fafc",
      });
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] bg-black/80 backdrop-blur-[6px] flex justify-center items-center p-4">
      <div className="w-[32rem] bg-glass-modal backdrop-blur-[32px] rounded-[32px] p-10 border border-white/10 shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-6">
          <div className="flex flex-col gap-1">
            <h4 className="text-2xl font-bold text-white tracking-tight">
              Register Professor
            </h4>
            <p className="text-white/40 text-xs font-medium">
              Create a new academic profile
            </p>
          </div>
          <div
            onClick={() => seIsAddDoctorMode(false)}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-all cursor-pointer text-white/60 hover:text-red-400"
          >
            <i className="fa-solid fa-xmark text-xl"></i>
          </div>
        </div>

        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="name"
                className="text-[10px] font-bold text-violet-400 uppercase tracking-[0.2em] ml-1"
              >
                Full Professor Name
              </label>
              <input
                onChange={getDataFromInputs}
                type="text"
                id="name"
                placeholder="e.g. Dr. Robert Oppenheimer"
                disabled={loading}
                className="w-full px-5 py-4 bg-slate-900/90 text-white border border-white/10 rounded-lg t-card outline-none focus:border-violet-500/50 transition-all placeholder:text-white/10 shadow-inner"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="userId"
                className="text-[10px] font-bold text-violet-400 uppercase tracking-[0.2em] ml-1"
              >
                System Identifier (ID)
              </label>
              <input
                onChange={getDataFromInputs}
                type="text"
                id="userId"
                placeholder="Ex : 42020161"
                disabled={loading}
                className="w-full px-5 py-4 bg-slate-900/90 text-white border border-white/10 rounded-lg t-card outline-none focus:border-violet-500/50 transition-all placeholder:text-white/10 shadow-inner"
              />
            </div>
          </div>

          <div className="bg-violet-500/5 border border-violet-500/10 rounded-lg t-card p-5 flex items-start gap-4">
            <div className="w-10 h-10 bg-violet-500/10 rounded-full flex items-center justify-center text-violet-400 flex-shrink-0">
              <i className="fa-solid fa-user-tie"></i>
            </div>
            <p className="text-white/40 text-sm leading-relaxed">
              New professors will be active by default. You can deactivate their
              access later from the Access Control panel.
            </p>
          </div>

          <button
            onClick={addNewDoctorToSystem}
            disabled={loading}
            className="w-full py-4.5 bg-gradient-to-r from-violet-600/80 to-blue-600/80 hover:from-violet-600 hover:to-blue-600 text-white rounded-lg t-card font-bold transition-all active:scale-[0.98] shadow-xl shadow-violet-900/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <i className="fa-solid fa-user-plus text-sm"></i>
            )}
            {loading ? "Registering..." : "Register Professor"}
          </button>
        </div>
      </div>
    </div>
  );
};
