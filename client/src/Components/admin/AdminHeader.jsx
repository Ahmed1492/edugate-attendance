import React, { useRef, useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import EduGateLogo from "../../images/EduGateLogo.png";
import authService from "../../services/authService";
import { useTheme } from "../../context/ThemeContext";

const NAV_ITEMS = [
  {
    to: "/admin/profAccount",
    title: "Professors",
    sub: "Accounts",
    icon: "fa-user-tie",
    bg: "linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)",
    iconBg: "rgba(255,255,255,0.2)",
    iconColor: "#ffffff",
    iconBorder: "rgba(255,255,255,0.35)",
    line: "#ffffff",
    glow: "rgba(99,102,241,0.5)",
  },
  {
    to: "/admin/profStatus",
    title: "Professors",
    sub: "Status",
    icon: "fa-circle-dot",
    bg: "linear-gradient(135deg, #10b981 0%, #059669 60%, #0d9488 100%)",
    iconBg: "rgba(255,255,255,0.2)",
    iconColor: "#ffffff",
    iconBorder: "rgba(255,255,255,0.35)",
    line: "#ffffff",
    glow: "rgba(16,185,129,0.5)",
  },
  {
    to: "/admin/stdAccount",
    title: "Students",
    sub: "Accounts",
    icon: "fa-users",
    bg: "linear-gradient(135deg, #a855f7 0%, #ec4899 100%)",
    iconBg: "rgba(255,255,255,0.2)",
    iconColor: "#ffffff",
    iconBorder: "rgba(255,255,255,0.35)",
    line: "#ffffff",
    glow: "rgba(168,85,247,0.5)",
  },
  {
    to: "/admin/stdList",
    title: "Students",
    sub: "List",
    icon: "fa-list-ul",
    bg: "linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)",
    iconBg: "rgba(255,255,255,0.2)",
    iconColor: "#ffffff",
    iconBorder: "rgba(255,255,255,0.35)",
    line: "#ffffff",
    glow: "rgba(245,158,11,0.5)",
  },
  {
    to: "/admin/stdCourse",
    title: "Student Courses",
    sub: "Dashboard",
    icon: "fa-table-cells",
    bg: "linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)",
    iconBg: "rgba(255,255,255,0.2)",
    iconColor: "#ffffff",
    iconBorder: "rgba(255,255,255,0.35)",
    line: "#ffffff",
    glow: "rgba(6,182,212,0.5)",
  },
];

// const NAV_ITEMS = [
//   {
//     to: "/admin/profAccount", title: "Professors", sub: "Accounts", icon: "fa-user-tie",
//     bg: "linear-gradient(135deg, #1e3a5f 0%, #1e40af 100%)",
//     iconBg: "rgba(96,165,250,0.2)", iconColor: "#93c5fd", iconBorder: "rgba(96,165,250,0.3)",
//     line: "#60a5fa"
//   },
//   {
//     to: "/admin/profStatus", title: "Professors", sub: "Status", icon: "fa-circle-dot",
//     bg: "linear-gradient(135deg, #064e3b 0%, #065f46 100%)",
//     iconBg: "rgba(52,211,153,0.2)", iconColor: "#6ee7b7", iconBorder: "rgba(52,211,153,0.3)",
//     line: "#34d399"
//   },
//   {
//     to: "/admin/stdAccount", title: "Students", sub: "Accounts", icon: "fa-users",
//     bg: "linear-gradient(135deg, #2e1065 0%, #4c1d95 100%)",
//     iconBg: "rgba(167,139,250,0.2)", iconColor: "#c4b5fd", iconBorder: "rgba(167,139,250,0.3)",
//     line: "#a78bfa"
//   },
//   {
//     to: "/admin/stdList", title: "Students", sub: "List", icon: "fa-list-ul",
//     bg: "linear-gradient(135deg, #451a03 0%, #92400e 100%)",
//     iconBg: "rgba(251,191,36,0.2)", iconColor: "#fcd34d", iconBorder: "rgba(251,191,36,0.3)",
//     line: "#fbbf24"
//   },
//   {
//     to: "/admin/stdCourse", title: "Student Courses", sub: "Dashboard", icon: "fa-table-cells",
//     bg: "linear-gradient(135deg, #4c0519 0%, #881337 100%)",
//     iconBg: "rgba(251,113,133,0.2)", iconColor: "#fda4af", iconBorder: "rgba(251,113,133,0.3)",
//     line: "#fb7185"
//   },
// ];

const GAP = 16;

export const AdminHeader = ({ decodedToken }) => {
  const [cardW, setCardW] = useState(0);
  const [offset, setOffset] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragStartOffset, setDragStartOffset] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  const trackRef = useRef(null);
  const navigate = useNavigate();
  const { dark, toggle } = useTheme();
  const adminName = decodedToken?.name || "Administrator";

  const VISIBLE = isMobile ? 2 : 4.5;

  const measure = useCallback(() => {
    if (!trackRef.current) return;
    const mobile = window.innerWidth < 768;
    setIsMobile(mobile);
    const vis = mobile ? 2 : 4.5;
    setCardW((trackRef.current.offsetWidth - GAP * (vis - 1)) / vis);
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const totalStripW = NAV_ITEMS.length * cardW + (NAV_ITEMS.length - 1) * GAP;
  const trackW = trackRef.current?.offsetWidth || 0;
  const maxOffset = Math.max(totalStripW - trackW, 0);

  const clampOffset = (val) => Math.max(0, Math.min(val, maxOffset));

  const stepSize = cardW + GAP;
  const currentStep = Math.round(offset / stepSize);
  const maxStep = Math.ceil(maxOffset / stepSize);

  const goToStep = (s) => setOffset(clampOffset(s * stepSize));

  // Mouse drag
  const onMouseDown = (e) => {
    setIsDragging(true);
    setDragStartX(e.clientX);
    setDragStartOffset(offset);
    e.preventDefault();
  };

  const onMouseMove = useCallback(
    (e) => {
      if (!isDragging) return;
      const delta = dragStartX - e.clientX;
      setOffset(clampOffset(dragStartOffset + delta));
    },
    [isDragging, dragStartX, dragStartOffset, maxOffset],
  );

  const onMouseUp = useCallback(
    (e) => {
      if (!isDragging) return;
      setIsDragging(false);
      // Snap to nearest step
      const delta = dragStartX - e.clientX;
      const raw = dragStartOffset + delta;
      const snapped = Math.round(raw / stepSize) * stepSize;
      setOffset(clampOffset(snapped));
    },
    [isDragging, dragStartX, dragStartOffset, stepSize, maxOffset],
  );

  // Touch drag
  const onTouchStart = (e) => {
    setDragStartX(e.touches[0].clientX);
    setDragStartOffset(offset);
  };

  const onTouchMove = (e) => {
    const delta = dragStartX - e.touches[0].clientX;
    setOffset(clampOffset(dragStartOffset + delta));
  };

  const onTouchEnd = (e) => {
    const delta = dragStartX - e.changedTouches[0].clientX;
    const raw = dragStartOffset + delta;
    const snapped = Math.round(raw / stepSize) * stepSize;
    setOffset(clampOffset(snapped));
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [isDragging, onMouseMove, onMouseUp]);

  return (
    <div
      className=" rounded-lg t-card t-card overflow-hidden"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 md:px-6 py-3 t-divider bg-gray-800 text-white">
        <div className="flex items-center gap-3">
          <img src={EduGateLogo} alt="EduGate" className="h-7 object-contain" />
          <div>
            <p className="text-xs t-text-muted leading-none">Welcome back,</p>
            <p className="text-sm font-bold  leading-tight text-white">
              {adminName}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            className="w-8 h-8 flex items-center justify-center rounded-xl t-icon-btn transition-all cursor-pointer"
            title={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            <i className={`fa-solid ${dark ? "fa-sun" : "fa-moon"} text-sm`} />
          </button>
          <button
            onClick={() => {
              authService.logout();
              navigate("/login");
            }}
            className="flex items-center gap-2 px-3 md:px-4 py-2 bg-red-50 border border-red-200 text-red-500 rounded-xl text-xs font-semibold hover:bg-red-500 hover:text-white hover:border-red-500 transition-all cursor-pointer"
          >
            <i className="fa-solid fa-right-from-bracket text-xs" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>

      {/* Nav cards */}
      <div className="relative flex items-center px-4 py-4 t-muted bg-gray-800 text-white">
        {/* Left arrow */}
        <button
          className={`absolute left-2 z-20 w-7 h-7 rounded-lg t-card t-card  t-border t-text-muted flex items-center justify-center hover:t-muted  transition-all shadow-sm ${hovered && currentStep > 0 ? "opacity-100" : "opacity-0 pointer-events-none"}`}
          onClick={() => goToStep(currentStep - 1)}
        >
          <i className="fa-solid fa-chevron-left text-xs" />
        </button>

        <div
          className="flex-1 overflow-hidden"
          ref={trackRef}
          style={{ cursor: isDragging ? "grabbing" : "grab" }}
          onMouseDown={onMouseDown}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          <ul
            className="flex p-0 m-0 list-none"
            style={{
              transform: `translateX(${-offset}px)`,
              gap: `${GAP}px`,
              transition: isDragging
                ? "none"
                : "transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)",
              userSelect: "none",
            }}
          >
            {NAV_ITEMS.map((item, i) => (
              <Link
                key={i}
                to={item.to}
                draggable="false"
                onClick={(e) => isDragging && e.preventDefault()}
                className="flex-shrink-0 flex flex-col justify-between p-3 md:p-4 rounded-xl no-underline hover:-translate-y-1 transition-all duration-200 group/card min-h-[8.5rem] t-card"
                style={{
                  width: `${cardW}px`,
                  background: item.bg,
                  border: "1px solid rgba(255,255,255,0.08)",
                  boxShadow: `0 4px 24px ${item.line}22`,
                }}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs md:text-sm font-bold text-white leading-tight">
                      {item.title}
                    </p>
                    <p
                      className="text-xs leading-tight mt-0.5"
                      style={{ color: "rgba(255,255,255,0.5)" }}
                    >
                      {item.sub}
                    </p>
                  </div>
                  <div
                    className="w-8 h-8 md:w-9 md:h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background: item.iconBg,
                      border: `1px solid ${item.iconBorder}`,
                      boxShadow: `0 0 14px ${item.line}40`,
                    }}
                  >
                    <i
                      className={`fa-solid ${item.icon} text-xs md:text-sm`}
                      style={{ color: item.iconColor }}
                    />
                  </div>
                </div>
                <div
                  className="w-full h-0.5 rounded-full mt-3 overflow-hidden"
                  style={{ background: "rgba(255,255,255,0.1)" }}
                >
                  <div
                    className="h-full w-0 group-hover/card:w-full transition-all duration-500 rounded-full"
                    style={{ backgroundColor: item.line }}
                  />
                </div>
              </Link>
            ))}
          </ul>
        </div>

        {/* Right arrow */}
        <button
          className={`absolute right-2 z-20 w-7 h-7 rounded-lg t-card  t-border t-text-muted flex items-center justify-center hover:t-muted  transition-all shadow-sm ${hovered && currentStep < maxStep ? "opacity-100" : "opacity-0 pointer-events-none"}`}
          onClick={() => goToStep(currentStep + 1)}
        >
          <i className="fa-solid fa-chevron-right text-xs" />
        </button>
      </div>

      {/* Dot indicators (mobile only) */}
      {isMobile && maxStep > 0 && (
        <div className="flex justify-center gap-1.5 pb-3">
          {Array.from({ length: maxStep + 1 }).map((_, i) => (
            <button
              key={i}
              onClick={() => goToStep(i)}
              className={`rounded-full transition-all duration-300 ${i === currentStep ? "w-4 h-1.5 bg-blue-500" : "w-1.5 h-1.5 t-muted"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
