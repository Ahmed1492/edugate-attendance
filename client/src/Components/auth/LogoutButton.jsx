import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStandalone } from "../../hooks/useAuth";
import Swal from "sweetalert2";
import InstructionNote from "../shared/InstructionNote";

const LogoutButton = ({ className = "", showText = true }) => {
  const navigate = useNavigate();
  const { logout, user } = useAuthStandalone();

  const handleLogout = async () => {
    try {
      const result = await Swal.fire({
        title: "Session Termination",
        text: "Are you sure you want to invalidate your current session?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#ef4444",
        cancelButtonColor: "#475569",
        confirmButtonText: "End Session",
        background: "#1e293b",
        color: "#f8fafc",
      });

      if (result.isConfirmed) {
        const logoutResult = logout();

        if (logoutResult.success) {
          await Swal.fire({
            icon: "success",
            title: "Logged Out",
            text: "Your session has been securely terminated",
            showConfirmButton: false,
            timer: 1500,
            background: "#1e293b",
            color: "#f8fafc",
          });

          navigate("/login");
        } else {
          throw new Error(logoutResult.message);
        }
      }
    } catch (error) {
      console.error("Logout error:", error);
      await Swal.fire({
        icon: "error",
        title: "System Error",
        text: "An error occurred while terminating your session",
        background: "#1e293b",
        color: "#f8fafc",
      });
    }
  };

  if (!user) {
    return null;
  }

  return (
    <button
      onClick={handleLogout}
      className={`flex items-center gap-3 px-6 py-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg t-card text-xs font-bold hover:bg-red-500 hover:text-white transition-all shadow-xl shadow-red-950/20 active:scale-95 group ${className}`}
      title="Logout"
    >
      <i className="fa-solid fa-power-off text-sm group-hover:rotate-90 transition-transform duration-300"></i>
      {showText && <span>Sign Out</span>}
    </button>
  );
};

export default LogoutButton;
