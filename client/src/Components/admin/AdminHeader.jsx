import React, { useRef, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import EduGateLogo from "../../images/EduGateLogo.png";
import authService from "../../services/authService";
import { useTheme } from "../../context/ThemeContext";

const NAV_ITEMS = [
  { to: "/admin/profAccount", title: "Professors",      sub: "Accounts",   icon: "fa-user-tie",    color: "bg-blue-50 text-blue-600 border-blue-100",    line: "#3b82f6" },
  { to: "/admin/profStatus",  title: "Professors",      sub: "Status",     icon: "fa-circle-dot",  color: "bg-emerald-50 text-emerald-600 border-emerald-100", line: "#10b981" },
  { to: "/admin/stdAccount",  title: "Students",        sub: "Accounts",   icon: "fa-users",       color: "bg-violet-50 text-violet-600 border-violet-100",  line: "#8b5cf6" },
  { to: "/admin/stdList",     title: "Students",        sub: "List",       icon: "fa-list-ul",     color: "bg-amber-50 text-amber-600 border-amber-100",    line: "#f59e0b" },
  { to: "/admin/stdCourse",   title: "Student Courses", sub: "Dashboard",  icon: "fa-table-cells", color: "bg-rose-50 text-rose-600 border-rose-100",      line: "#f43f5e" },
];

const GAP = 16;
const VISIBLE = 5;

export const AdminHeader = ({ decodedToken }) => {
  const [step, setStep] = useState(0);
  const [cardW, setCardW] = useState(0);
  const [hovered, setHovered] = useState(false);
  const trackRef = useRef(null);
  const navigate = useNavigate();
  const { dark, toggle } = useTheme();
  const adminName = decodedToken?.name || "Administrator";

  const measure = () => {
    if (!trackRef.current) return;
    setCardW((trackRef.current.offsetWidth - GAP * (VISIBLE - 1)) / VISIBLE);
  };

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const totalStripW = NAV_ITEMS.length * cardW + (NAV_ITEMS.length - 1) * GAP;
  const trackW = trackRef.current?.offsetWidth || 0;
  const maxOffset = Math.max(totalStripW - trackW, 0);
  const maxStep = Math.ceil(maxOffset / (cardW + GAP));
  const offset = Math.min(step * (cardW + GAP), maxOffset);

  return (
    <div
      className="t-card rounded-2xl overflow-hidden"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-3 t-divider">
        <div className="flex items-center gap-3">
          <img src={EduGateLogo} alt="EduGate" className="h-7 object-contain" />
          <div>
            <p className="text-xs t-text-muted leading-none">Welcome back,</p>
            <p className="text-sm font-bold t-text-primary leading-tight">{adminName}</p>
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
            onClick={() => { authService.logout(); navigate("/login"); }}
            className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 text-red-500 rounded-xl text-xs font-semibold hover:bg-red-500 hover:text-white hover:border-red-500 transition-all cursor-pointer"
          >
            <i className="fa-solid fa-right-from-bracket text-xs" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Nav cards */}
      <div className="relative flex items-center px-4 py-4 t-muted">
        <button
          className={`absolute left-2 z-20 w-7 h-7 rounded-lg t-card t-border t-text-muted flex items-center justify-center hover:t-muted t-text-secondary transition-all shadow-sm ${hovered && step > 0 ? "opacity-100" : "opacity-0 pointer-events-none"}`}
          onClick={() => setStep((s) => Math.max(s - 1, 0))}
        >
          <i className="fa-solid fa-chevron-left text-xs" />
        </button>

        <div className="flex-1 overflow-hidden" ref={trackRef}>
          <ul className="flex p-0 m-0 list-none transition-transform duration-500" style={{ transform: `translateX(${-offset}px)`, gap: `${GAP}px` }}>
            {NAV_ITEMS.map((item, i) => (
              <Link
                key={i}
                to={item.to}
                draggable="false"
                className="flex-shrink-0 flex flex-col justify-between p-4 rounded-xl no-underline t-card t-border hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group/card"
                style={{ width: `${cardW}px`, minHeight: "96px" }}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-bold t-text-primary leading-tight">{item.title}</p>
                    <p className="text-xs t-text-muted leading-tight mt-0.5">{item.sub}</p>
                  </div>
                  <div className={`w-8 h-8 rounded-lg border flex items-center justify-center flex-shrink-0 ${item.color}`}>
                    <i className={`fa-solid ${item.icon} text-sm`} />
                  </div>
                </div>
                <div className="w-full h-0.5 t-muted rounded-full mt-3 overflow-hidden">
                  <div
                    className="h-full w-0 group-hover/card:w-full transition-all duration-500 rounded-full"
                    style={{ backgroundColor: item.line }}
                  />
                </div>
              </Link>
            ))}
          </ul>
        </div>

        <button
          className={`absolute right-2 z-20 w-7 h-7 rounded-lg t-card t-border t-text-muted flex items-center justify-center hover:t-muted t-text-secondary transition-all shadow-sm ${hovered && step < maxStep ? "opacity-100" : "opacity-0 pointer-events-none"}`}
          onClick={() => setStep((s) => Math.min(s + 1, maxStep))}
        >
          <i className="fa-solid fa-chevron-right text-xs" />
        </button>
      </div>
    </div>
  );
};
