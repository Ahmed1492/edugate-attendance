import React, { useEffect, useState } from "react";
import { NavLink, useNavigate, useLocation, Outlet } from "react-router-dom";
import EduGateLogo from "../../images/EduGateLogo.png";
import authService from "../../services/authService";
import { professorAPI } from "../../services/api";

const NAV = [
  { to: "/prof",          label: "Dashboard",    icon: "fa-house",        exact: true },
  { to: "/prof/subjects", label: "My Subjects",  icon: "fa-book"                      },
  { to: "/prof/generate", label: "Generate QR",  icon: "fa-qrcode"                    },
  { to: "/prof/attendance", label: "Attendance",  icon: "fa-clipboard-list"           },
];

export const ProfessorLayout = () => {
  const [prof, setProf]           = useState(null);
  const [collapsed, setCollapsed] = useState(false);
  const navigate  = useNavigate();
  const location  = useLocation();

  // Is the user on an attendance page?
  const isAttendance = location.pathname.includes("/prof/Attendance/");

  useEffect(() => {
    const me = authService.getCurrentUser();
    if (!me) { navigate("/login"); return; }
    professorAPI.getAll().then(r => {
      if (r.success) {
        const p = r.data.find(x => x.accountId?._id === me.id || x.accountId === me.id);
        setProf(p || { name: me.name, courses: [] });
      }
    }).catch(() => {
      setProf({ name: authService.getCurrentUser()?.name, courses: [] });
    });
  }, [navigate]);

  const handleLogout = () => { authService.logout(); navigate("/login"); };
  const courseCount = prof?.courses?.length || 0;

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "#eef2f7" }}>

      {/* ── Sidebar ── */}
      <aside className="flex flex-col flex-shrink-0 transition-all duration-300"
        style={{ width: collapsed ? "72px" : "240px", background: "#ffffff", borderRight: "1px solid #dde3ed", boxShadow: "2px 0 8px rgba(15,23,42,0.06)" }}>

        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5" style={{ borderBottom: "1px solid #eef2f7" }}>
          <img src={EduGateLogo} alt="EduGate" className="w-8 h-8 object-contain flex-shrink-0" />
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="text-sm font-bold leading-none" style={{ color: "#0f172a" }}>EduGate</p>
              <p className="text-[10px] mt-0.5" style={{ color: "#8a99b0" }}>Professor Portal</p>
            </div>
          )}
        </div>

        {/* Professor info */}
        {!collapsed && (
          <div className="mx-3 my-3 p-3 rounded-xl" style={{ background: "linear-gradient(135deg,#eff6ff,#f5f3ff)", border: "1px solid #dbeafe" }}>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                style={{ background: "linear-gradient(135deg,#2563eb,#4f46e5)" }}>
                {prof?.name?.[0]?.toUpperCase() || "P"}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold truncate" style={{ color: "#0f172a" }}>Dr. {prof?.name || "—"}</p>
                <p className="text-[10px]" style={{ color: "#8a99b0" }}>{courseCount} course{courseCount !== 1 ? "s" : ""}</p>
              </div>
            </div>
          </div>
        )}

        {/* Nav links */}
        <nav className="flex flex-col gap-1 px-2 flex-1 pt-2">
          {NAV.map(({ to, label, icon, exact }) => (
            <NavLink key={to} to={to} end={exact}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all no-underline"
              style={({ isActive }) => ({
                background: isActive ? "linear-gradient(135deg,#2563eb,#4f46e5)" : "transparent",
                color: isActive ? "#ffffff" : "#3d5068",
                boxShadow: isActive ? "0 4px 12px rgba(37,99,235,0.25)" : "none",
              })}
              onMouseEnter={e => { if (!e.currentTarget.style.background.includes("gradient")) e.currentTarget.style.background = "#f7f9fc"; }}
              onMouseLeave={e => { if (!e.currentTarget.style.background.includes("gradient")) e.currentTarget.style.background = "transparent"; }}
            >
              <i className={`fa-solid ${icon} text-sm flex-shrink-0 ${collapsed ? "mx-auto" : ""}`} />
              {!collapsed && <span className="truncate">{label}</span>}
            </NavLink>
          ))}

                  </nav>

        {/* Bottom: collapse + logout */}
        <div className="px-2 pb-4 flex flex-col gap-1">
          <button onClick={() => setCollapsed(p => !p)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer border-none w-full"
            style={{ background: "transparent", color: "#8a99b0" }}
            onMouseEnter={e => e.currentTarget.style.background = "#f7f9fc"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
            <i className={`fa-solid ${collapsed ? "fa-chevron-right" : "fa-chevron-left"} text-sm flex-shrink-0 ${collapsed ? "mx-auto" : ""}`} />
            {!collapsed && <span>Collapse</span>}
          </button>
          <button onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer border-none w-full"
            style={{ background: "transparent", color: "#ef4444" }}
            onMouseEnter={e => e.currentTarget.style.background = "#fee2e2"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
            <i className={`fa-solid fa-right-from-bracket text-sm flex-shrink-0 ${collapsed ? "mx-auto" : ""}`} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="flex-1 overflow-y-auto">
        <Outlet context={{ prof, setProfessor: setProf, courseCount }} />
      </main>

    </div>
  );
};

