import React from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import authService from "../services/authService";
import EduGateLogo from "../images/EduGateLogo.png";
import { useTheme } from "../context/ThemeContext";

export const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = authService.getCurrentUser();
  const { dark, toggle } = useTheme();

  const handleLogout = () => {
    authService.logout();
    navigate("/login");
  };
  const handleHome = () => {
    if (currentUser?.role === "Admin") navigate("/admin");
    else if (currentUser?.role === "Doctor") navigate("/prof");
    else if (currentUser?.role === "Student") navigate("/student");
  };
  const handleBack = () => navigate(-1);

  const hideNavbarPaths = ["/login", "/", "/admin", "/prof", "/student"];
  if (hideNavbarPaths.includes(location.pathname)) return null;

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 t-nav flex items-center justify-between px-6 z-[9998] bg-gray-800 text-white text-white">
      <div className="flex items-center gap-2">
        <button
          onClick={handleBack}
          className="w-9 h-9 flex items-center justify-center rounded-xl t-icon-btn transition-all"
          title="Go Back"
        >
          <i className="fa-solid fa-arrow-left text-sm"></i>
        </button>
        <button
          onClick={handleHome}
          className="w-9 h-9 flex items-center justify-center rounded-xl t-icon-btn transition-all"
          title="Home"
        >
          <i className="fa-solid fa-home text-sm"></i>
        </button>
      </div>
      <Link to="/" className="flex items-center">
        <img  src={EduGateLogo} alt="EduGate" className="h-9 object-contain" />
      </Link>
      <div className="flex items-center gap-3">
        <button
          onClick={toggle}
          className="w-9 h-9 flex items-center justify-center rounded-xl t-icon-btn transition-all"
          title="Toggle theme"
        >
          <i className={`fa-solid ${dark ? "fa-sun" : "fa-moon"} text-sm`}></i>
        </button>
        <span className=" text-sm font-medium hidden sm:block">
          {currentUser?.name}
        </span>
        <button
          onClick={handleLogout}
          className="w-9 h-9 flex items-center justify-center rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition-all"
          title="Logout"
        >
          <i className="fa-solid fa-right-from-bracket text-sm"></i>
        </button>
      </div>
    </nav>
  );
};
