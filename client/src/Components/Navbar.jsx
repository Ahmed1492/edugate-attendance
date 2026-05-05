import React, { useState, useRef, useCallback, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import authService from "../services/authService";
import EduGateLogo from "../images/EduGateLogo.png";
import { useTheme } from "../context/ThemeContext";
import InstructionNote from "./shared/InstructionNote";

// Admin navigation items
const ADMIN_NAV_ITEMS = [
  {
    to: "/admin/profAccount",
    title: "Professors",
    sub: "Accounts",
    icon: "fa-user-tie",
    bg: "linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)",
  },
  {
    to: "/admin/profStatus",
    title: "Professors",
    sub: "Status",
    icon: "fa-circle-dot",
    bg: "linear-gradient(135deg, #10b981 0%, #059669 60%, #0d9488 100%)",
  },
  {
    to: "/admin/stdAccount",
    title: "Students",
    sub: "Accounts",
    icon: "fa-users",
    bg: "linear-gradient(135deg, #a855f7 0%, #ec4899 100%)",
  },
  {
    to: "/admin/stdList",
    title: "Students",
    sub: "List",
    icon: "fa-list-ul",
    bg: "linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)",
  },
  {
    to: "/admin/stdCourse",
    title: "Student Courses",
    sub: "Dashboard",
    icon: "fa-table-cells",
    bg: "linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)",
  },
];

export const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = authService.getCurrentUser();
  const { dark, toggle } = useTheme();
  const [showAdminDropdown, setShowAdminDropdown] = useState(false);
  const dropdownRef = useRef(null);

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

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowAdminDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const hideNavbarPaths = ["/login", "/", "/admin", "/prof", "/student", "/prof/generate", "/prof/subjects", "/prof/attendance" , "/prof" , "/prof/Attendance"];
  

  console.log('');
  

 

  // Check if current path should hide navbar
 const shouldHideNavbar = () => {
  const path = location.pathname.toLowerCase();

  return (
    hideNavbarPaths.includes(path) ||
    path.startsWith("/prof/attendance")
  );
};
  console.log("should hide navbar", shouldHideNavbar());
  if (shouldHideNavbar()) return null;
 
  return (
    <nav className="fixed top-0 left-0 right-0 h-16 t-nav flex items-center justify-between  z-[9998] bg-gray-800 text-white px-8 md:px-16 lg:px-16 2xl:px-64 ">
      <div className="flex items-center gap-2 py-2 ">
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
        
        {/* Admin Navigation Dropdown */}
        {currentUser?.role === "Admin" && (
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowAdminDropdown(!showAdminDropdown)}
              className="w-9 h-9 flex items-center justify-center rounded-xl t-icon-btn transition-all"
              title="Admin Menu"
            >
              <i className="fa-solid fa-gauge text-sm"></i>
            </button>
            
            {showAdminDropdown && (
              <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden">
                <div className="p-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-3 py-2">
                    Admin Navigation
                  </p>
                  <div className="space-y-1">
                    {ADMIN_NAV_ITEMS.map((item, index) => (
                      <Link
                        key={index}
                        to={item.to}
                        onClick={() => setShowAdminDropdown(false)}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors no-underline group"
                      >
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                          style={{ background: item.bg }}
                        >
                          <i className={`fa-solid ${item.icon} text-xs text-white`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                            {item.title}
                          </p>
                          <p className="text-xs text-gray-500">
                            {item.sub}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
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
