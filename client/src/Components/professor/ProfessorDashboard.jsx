import React from "react";
import { useOutletContext, Link } from "react-router-dom";
import CoverImage from "../../images/LoginBackGround.png";
import InstructionNote from "../shared/InstructionNote";

export const ProfessorDashboard = () => {
  const { prof, courseCount } = useOutletContext();

  const quickLinks = [
    { to: "/prof/subjects", icon: "fa-book",    label: "My Subjects",  sub: "View & manage courses",  from: "#2563eb", to2: "#4f46e5" },
    { to: "/prof/generate", icon: "fa-qrcode",  label: "Generate QR",  sub: "Start attendance session", from: "#059669", to2: "#0ea5e9" },
    { to: "/prof/attendance", icon: "fa-clipboard-list", label: "Attendance", sub: "View attendance reports", from: "#7c3aed", to2: "#a855f7" },
  ];

  return (
    <div className="p-6 md:p-8 flex flex-col gap-8" style={{ background: "#eef2f7", minHeight: "100vh" }}>

      {/* ── Welcome banner ── */}
      <div className="relative w-full rounded-lg overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg">
  {/* Content */}
  <div className="px-8 py-4 flex flex-col md:flex-row md:items-center justify-between gap-8">
    <div className="flex-1">
      <p className="text-blue-100 text-sm font-medium mb-2 uppercase tracking-wider">
        Welcome back,
      </p>
      <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-3">
        Dr. {prof?.name || "—"}
      </h1>
   
    </div>

    {/* Stats cards */}
    <div className="flex gap-4">
      {[
        { icon: "fa-book", label: "Courses", value: courseCount },
        { icon: "fa-users", label: "Groups", value: courseCount },
        { icon: "fa-qrcode", label: "QR Ready", value: "✓" },
      ].map(({ icon, label, value }) => (
        <div
          key={label}
          className="flex  items-center gap-2 px-6 py-3 rounded-2xl min-w-[100px] bg-white/10 backdrop-blur-md"
        >
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/20">
            <i className={`fa-solid ${icon} text-white`} />
          </div>
          <span className="text-2xl font-extrabold text-white leading-none">{value}</span>
          <span className="text-[10px] text-blue-100 uppercase tracking-widest font-semibold">
            {label}
          </span>
        </div>
      ))}
    </div>
  </div>


</div>

      {/* Instructions */}
      <InstructionNote
        title="Professor Dashboard Guide"
        instructions={[
          "Use Quick Access cards to navigate to main features",
          "Generate QR codes for attendance sessions",
          "View and manage your assigned subjects",
          "Monitor attendance reports and analytics"
        ]}
        icon="fas fa-chalkboard-teacher"
      />

      {/* ── Quick links ── */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold" style={{ color: "#0f172a" }}>Quick Access</h2>
            <p className="text-sm mt-1" style={{ color: "#8a99b0" }}>Navigate to your most used features</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {quickLinks.map(({ to, icon, label, sub, from, to2 }) => (
            <Link key={to} to={to}
              className="group relative overflow-hidden rounded-2xl no-underline transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl"
              style={{ background: "#ffffff", border: "1px solid #dde3ed", boxShadow: "0 4px 20px rgba(15,23,42,0.08)" }}>
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ background: `linear-gradient(135deg,${from}05,${to2}05)` }} />
              <div className="relative p-6">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300"
                  style={{ background: `linear-gradient(135deg,${from},${to2})`, boxShadow: `0 8px 24px ${from}30` }}>
                  <i className={`fa-solid ${icon} text-white text-xl`} />
                </div>
                <h3 className="text-lg font-bold mb-2" style={{ color: "#0f172a" }}>{label}</h3>
                <p className="text-sm" style={{ color: "#8a99b0" }}>{sub}</p>
                <div className="flex items-center gap-2 mt-4">
                  <span className="text-xs font-semibold" style={{ color: from }}>Get Started</span>
                  <i className="fa-solid fa-arrow-right text-xs transition-transform duration-300 group-hover:translate-x-2" style={{ color: from }} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ── Current courses preview ── */}
      {courseCount > 0 && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold" style={{ color: "#0f172a" }}>Your Courses</h2>
              <p className="text-sm mt-1" style={{ color: "#8a99b0" }}>Quick overview of your assigned courses</p>
            </div>
            <Link to="/prof/subjects" className="px-4 py-2 rounded-xl text-sm font-semibold no-underline transition-all hover:shadow-md"
              style={{ background: "#ffffff", border: "1px solid #dde3ed", color: "#2563eb" }}>
              Manage All →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {prof.courses.slice(0, 6).map((c, i) => {
              const colors = ["#2563eb","#7c3aed","#059669","#d97706","#db2777"];
              const col = colors[i % colors.length];
              return (
                <Link key={i} to={`/prof/Attendance/${c.code}/${c.group}`} 
                  className="group block p-4 rounded-xl transition-all hover:shadow-lg hover:-translate-y-1 no-underline"
                  style={{ background: "#ffffff", border: "1px solid #dde3ed" }}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform"
                      style={{ background: `${col}15`, border: `1px solid ${col}25` }}>
                      <i className="fa-solid fa-book text-sm" style={{ color: col }} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold truncate" style={{ color: "#0f172a" }}>{c.coursename}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded" style={{ background: `${col}12`, color: col }}>
                          {c.code}
                        </span>
                        <span className="text-[10px]" style={{ color: "#8a99b0" }}>
                          Group {c.group}
                        </span>
                      </div>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <i className="fa-solid fa-arrow-right text-sm" style={{ color: col }} />
                    </div>
                  </div>
                </Link>
              );
            })}
            {courseCount > 6 && (
              <div className="flex items-center justify-center p-4 rounded-xl border-2 border-dashed"
                style={{ background: "#f7f9fc", borderColor: "#dde3ed" }}>
                <div className="text-center">
                  <p className="text-sm font-semibold" style={{ color: "#0f172a" }}>+{courseCount - 6} more</p>
                  <p className="text-xs mt-1" style={{ color: "#8a99b0" }}>View all courses</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
