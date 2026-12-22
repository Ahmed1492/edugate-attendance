import React, { useEffect, useState } from "react";
import { NavLink, useNavigate, useLocation, Outlet } from "react-router-dom";
import EduGateLogo from "../EduGateLogo";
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

      {/* ── Sidebar (teal Editorial professor theme) ── */}
      <aside className="editorial prof-theme flex flex-col flex-shrink-0 transition-[width] duration-300 bg-ed-bg border-r border-ed-line text-ed-ink"
        style={{ width: collapsed ? "76px" : "248px" }}>

        {/* Wordmark */}
        <div className={`flex items-center gap-2.5 pt-[22px] pb-[18px] border-b-[1.5px] border-ed-ink ${collapsed ? "justify-center px-2" : "px-[20px]"}`}>
          <EduGateLogo className="w-8 h-8 flex-shrink-0 text-ed-ink" />
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="font-display text-[22px] font-semibold leading-none tracking-[-0.01em]">
                Edugate<span className="text-ed-accent">.</span>
              </p>
              <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-ed-muted">Professor portal</p>
            </div>
          )}
        </div>

        {/* Professor */}
        <div className={`flex items-center gap-2.5 py-[16px] border-b border-ed-line ${collapsed ? "justify-center px-2" : "px-[20px]"}`}
          title={collapsed ? `Dr. ${prof?.name || "—"}` : undefined}>
          <span className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 font-display text-lg bg-ed-accent-soft text-ed-accent">
            {prof?.name?.[0]?.toUpperCase() || "P"}
          </span>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">Dr. {prof?.name || "—"}</p>
              <p className="text-xs text-ed-muted">{courseCount} course{courseCount !== 1 ? "s" : ""}</p>
            </div>
          )}
        </div>

        {/* Nav links */}
        <nav aria-label="Professor" className="flex flex-col gap-1 px-[12px] flex-1 pt-[16px]">
          {!collapsed && <p className="px-[12px] pb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-ed-muted">Menu</p>}
          {NAV.map(({ to, label, icon, exact }) => (
            <NavLink key={to} to={to} end={exact} title={collapsed ? label : undefined}
              className={({ isActive }) =>
                `group flex items-center gap-[12px] h-11 rounded-full text-sm no-underline transition-colors ${
                  collapsed ? "justify-center" : "px-[14px]"
                } ${isActive
                  ? "bg-ed-ink text-ed-bg hover:text-ed-bg font-semibold"
                  : "text-ed-ink hover:text-ed-ink font-medium hover:bg-ed-soft"}`
              }
            >
              {({ isActive }) => (
                <>
                  <i aria-hidden="true" className={`fa-solid ${icon} text-[13px] w-4 text-center flex-shrink-0 ${isActive ? "text-ed-accent-soft" : "text-ed-muted group-hover:text-ed-accent"}`} />
                  {!collapsed && <span className="truncate">{label}</span>}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom: collapse + logout */}
        <div className="px-[12px] pt-[12px] pb-[16px] flex flex-col gap-1 border-t border-ed-line">
          <button type="button" onClick={() => setCollapsed(p => !p)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={`flex items-center gap-[12px] h-10 rounded-full text-[13px] font-medium cursor-pointer border-0 w-full bg-transparent text-ed-muted hover:bg-ed-soft hover:text-ed-ink transition-colors ${collapsed ? "justify-center" : "px-[14px]"}`}>
            <i aria-hidden="true" className={`fa-solid ${collapsed ? "fa-chevron-right" : "fa-chevron-left"} text-xs w-4 text-center flex-shrink-0`} />
            {!collapsed && <span>Collapse</span>}
          </button>
          <button type="button" onClick={handleLogout}
            aria-label={collapsed ? "Sign out" : undefined}
            className={`flex items-center gap-[12px] h-10 rounded-full text-[13px] font-semibold cursor-pointer border w-full bg-transparent text-ed-ink border-ed-ink hover:bg-ed-ink hover:text-ed-bg transition-colors ${collapsed ? "justify-center" : "px-[14px]"}`}>
            <i aria-hidden="true" className="fa-solid fa-right-from-bracket text-xs w-4 text-center flex-shrink-0" />
            {!collapsed && <span>Sign out</span>}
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

