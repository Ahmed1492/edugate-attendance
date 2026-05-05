import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Joi from "joi";
import LoginImage from "../../images/LoginBackGround.png";
import EduGateLogo from "../../images/EduGateLogo.png";
import Swal from "sweetalert2";
import { useAuthStandalone } from "../../hooks/useAuth";

const DEMO = [
  {
    role: "Admin",
    icon: "fa-crown ",
    color: "#f59e0b",
    email: "admin@edugate.com",
    password: "admin123",
  },
  {
    role: "Professor",
    icon: "fa-chalkboard-user",
    color: "#60a5fa",
    email: "prof1@gmail.com",
    password: "prof1@gmail.com",
  },
];

const FEATURES = [
  { icon: "fa-qrcode", label: "QR Attendance", color: "#60a5fa" },
  { icon: "fa-chart-line", label: "Live Analytics", color: "#a78bfa" },
  { icon: "fa-shield-halved", label: "Secure Access", color: "#34d399" },
  { icon: "fa-users", label: "Multi-Role", color: "#fbbf24" },
];

export const Login = ({ setAuth }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const [focused, setFocused] = useState("");
  const [userLogin, setUserLogin] = useState({ email: "", password: "" });

  const navigate = useNavigate();
  const { login, loading, isAuthenticated, user } = useAuthStandalone();

  const handleChange = (e) =>
    setUserLogin((p) => ({ ...p, [e.target.id]: e.target.value }));

  const handleLogin = async () => {
    try {
      const result = await login(userLogin.email, userLogin.password);
      if (result.success) {
        setAuth(result.user.role);
        await Swal.fire({
          icon: "success",
          title: `Welcome, ${result.user.name}!`,
          showConfirmButton: false,
          timer: 1200,
        });
        if (result.user.role === "Admin") navigate("/admin");
        else if (result.user.role === "Doctor") navigate("/prof");
        else if (result.user.role === "Student") navigate("/student");
      } else {
        await Swal.fire({
          icon: "error",
          title: "Login Failed",
          text: result.message || "Invalid credentials",
        });
      }
    } catch {
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: "An unexpected error occurred.",
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { error } = Joi.object({
      email: Joi.string()
        .min(5)
        .max(50)
        .email({ tlds: { allow: false } })
        .required()
        .messages({
          "string.email": "Enter a valid email",
          "string.empty": "Email is required",
        }),
      password: Joi.string().min(6).required().messages({
        "string.empty": "Password is required",
        "string.min": "Min 6 characters",
      }),
    }).validate(userLogin, { abortEarly: false });

    if (error) {
      Swal.fire({
        icon: "error",
        title: "Check your inputs",
        html: error.details.map((e) => `<p>${e.message}</p>`).join(""),
      });
    } else {
      handleLogin();
    }
  };

  useEffect(() => {
    if (isAuthenticated && user) {
      setAuth(user.role);
      if (user.role === "Admin") navigate("/admin");
      else if (user.role === "Doctor") navigate("/prof");
      else if (user.role === "Student") navigate("/student");
    }
  }, [isAuthenticated, user, navigate, setAuth]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&display=swap');

        .login-root *:not(.fa):not(.fas):not(.far):not(.fab):not(.fa-solid):not(.fa-regular):not(.fa-brands) { font-family: 'Sora', sans-serif; }

        @keyframes float-slow  { 0%,100%{transform:translateY(0px) rotate(0deg)}   50%{transform:translateY(-18px) rotate(3deg)}  }
        @keyframes float-med   { 0%,100%{transform:translateY(0px) rotate(0deg)}   50%{transform:translateY(-12px) rotate(-2deg)} }
        @keyframes pulse-ring  { 0%{transform:scale(1);opacity:.4} 100%{transform:scale(1.6);opacity:0} }
        @keyframes slide-up    { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shimmer     { 0%{background-position:-400px 0} 100%{background-position:400px 0} }

        .float-slow  { animation: float-slow  7s ease-in-out infinite; }
        .float-med   { animation: float-med   5s ease-in-out infinite; }
        .slide-up    { animation: slide-up    0.6s cubic-bezier(.16,1,.3,1) both; }
        .slide-up-2  { animation: slide-up    0.6s cubic-bezier(.16,1,.3,1) 0.1s both; }
        .slide-up-3  { animation: slide-up    0.6s cubic-bezier(.16,1,.3,1) 0.2s both; }

        .input-field {
          background: rgba(255,255,255,0.05);
          border: 1.5px solid rgba(255,255,255,0.08);
          transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
        }
        .input-field:focus {
          border-color: #3b82f6;
          background: rgba(59,130,246,0.06);
          box-shadow: 0 0 0 4px rgba(59,130,246,0.12);
          outline: none;
        }
        .input-focused {
          border-color: #3b82f6 !important;
          background: rgba(59,130,246,0.06) !important;
          box-shadow: 0 0 0 4px rgba(59,130,246,0.12) !important;
        }

        .btn-primary {
          background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%);
          box-shadow: 0 4px 20px rgba(37,99,235,0.4), inset 0 1px 0 rgba(255,255,255,0.15);
          transition: transform 0.15s, box-shadow 0.15s;
        }
        .btn-primary:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 8px 28px rgba(37,99,235,0.5), inset 0 1px 0 rgba(255,255,255,0.15);
        }
        .btn-primary:active:not(:disabled) { transform: translateY(0); }

        .glass-card {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.09);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
        }

        .demo-row:hover { background: rgba(255,255,255,0.06) !important; }

        .orb-1 { animation: float-slow 9s ease-in-out infinite; }
        .orb-2 { animation: float-med  6s ease-in-out infinite 1s; }
        .orb-3 { animation: float-slow 11s ease-in-out infinite 2s; }

        .feature-badge {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          transition: background 0.2s, transform 0.2s;
        }
        .feature-badge:hover {
          background: rgba(255,255,255,0.08);
          transform: translateY(-2px);
        }

        .label-float {
          transition: color 0.2s;
        }
      `}</style>

      <div
        className="login-root h-screen flex overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, #060b18 0%, #0a1128 50%, #070d1e 100%)",
        }}
      >
        {/* ── LEFT: Form panel ── */}
        <div className="w-full lg:w-[45%] flex items-center justify-center p-6 lg:p-12 relative">
          {/* Background glow */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full pointer-events-none"
            style={{
              background:
                "radial-gradient(circle, rgba(37,99,235,0.1) 0%, transparent 70%)",
            }}
          />

          <div className="relative z-10 w-full max-w-[420px]">
            {/* Logo */}
            <div className="flex items-center gap-3 mb-10 slide-up">
              <div
                className="w-10 h-10 rounded-lg t-card flex items-center justify-center"
                style={{
                  background: "linear-gradient(135deg,#2563eb,#4f46e5)",
                  boxShadow: "0 4px 16px rgba(37,99,235,0.4)",
                }}
              >
                <img
                  src={EduGateLogo}
                  alt="EduGate"
                  className="w-6 h-6 object-contain"
                />
              </div>
              <div>
                <span className="text-lg font-bold text-white tracking-tight">
                  EduGate
                </span>
                <p className="text-[10px] text-white/30 font-medium tracking-widest uppercase -mt-0.5">
                  Management System
                </p>
              </div>
            </div>

            {/* Heading */}
            <div className="mb-8 slide-up-2">
              <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">
                Welcome back
              </h1>
              <p className="text-white/35 text-sm font-light">
                Sign in to continue to your dashboard
              </p>
            </div>

            {/* How to Use Guide */}
           

            {/* Card */}
            <div className="glass-card rounded-3xl p-7 slide-up-3">
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                {/* Email */}
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="email"
                    className="label-float text-xs font-semibold tracking-wide uppercase"
                    style={{
                      color:
                        focused === "email"
                          ? "#60a5fa"
                          : "rgba(255,255,255,0.35)",
                    }}
                  >
                    Email address
                  </label>
                  <div className="relative">
                    <i
                      className="fa-solid fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-sm pointer-events-none"
                      style={{
                        color:
                          focused === "email"
                            ? "#60a5fa"
                            : "rgba(255,255,255,0.25)",
                      }}
                    />
                    <input
                      id="email"
                      type="email"
                      value={userLogin.email}
                      onChange={handleChange}
                      autoComplete="username"
                      placeholder="you@edugate.edu"
                      disabled={loading}
                      onFocus={() => setFocused("email")}
                      onBlur={() => setFocused("")}
                      className="input-field w-full rounded-lg t-card py-3.5 pl-11 pr-4 text-sm text-white placeholder:text-white/20 disabled:opacity-40"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="password"
                    className="label-float text-xs font-semibold tracking-wide uppercase"
                    style={{
                      color:
                        focused === "password"
                          ? "#60a5fa"
                          : "rgba(255,255,255,0.35)",
                    }}
                  >
                    Password
                  </label>
                  <div className="relative">
                    <i
                      className="fa-solid fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-sm pointer-events-none"
                      style={{
                        color:
                          focused === "password"
                            ? "#60a5fa"
                            : "rgba(255,255,255,0.25)",
                      }}
                    />
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={userLogin.password}
                      onChange={handleChange}
                      autoComplete="current-password"
                      placeholder="••••••••"
                      disabled={loading}
                      onFocus={() => setFocused("password")}
                      onBlur={() => setFocused("")}
                      className="input-field w-full rounded-lg t-card py-3.5 pl-11 pr-12 text-sm text-white placeholder:text-white/20 disabled:opacity-40"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      disabled={loading}
                      className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors bg-transparent border-none cursor-pointer p-0"
                      style={{ color: "rgba(255,255,255,0.3)" }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.color = "rgba(255,255,255,0.7)")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.color = "rgba(255,255,255,0.3)")
                      }
                    >
                      <i
                        className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"} text-sm`}
                      />
                    </button>
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full h-12 rounded-lg t-card text-white font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 border-none cursor-pointer mt-1"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />{" "}
                      Signing in…
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-right-to-bracket fa-user-tie" /> Sign In
                    </>
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="flex items-center gap-3 my-5">
                <div
                  className="flex-1 h-px"
                  style={{ background: "rgba(255,255,255,0.07)" }}
                />
                <span
                  className="text-[10px] font-medium tracking-widest uppercase"
                  style={{ color: "rgba(255,255,255,0.2)" }}
                >
                  Demo
                </span>
                <div
                  className="flex-1 h-px"
                  style={{ background: "rgba(255,255,255,0.07)" }}
                />
              </div>

              {/* Demo accounts */}
              <div className="flex flex-col gap-2">
                {DEMO.map(({ role, icon, color, email, password }) => (
                  <div
                    key={role}
                    className="demo-row flex items-center justify-between px-4 py-3 rounded-lg t-card cursor-pointer transition-all"
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }}
                    onClick={() => setUserLogin({ email, password })}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{
                          background: `${color}18`,
                          border: `1px solid ${color}30`,
                        }}
                      >
                        <i
                          className={`fa-solid ${icon} text-xs`}
                          style={{ color }}
                        />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-white/70">
                          {role}
                        </p>
                        <p
                          className="text-[10px] font-mono mt-0.5"
                          style={{ color: "rgba(255,255,255,0.25)" }}
                        >
                          {email}
                        </p>
                      </div>
                    </div>
                    <span
                      className="text-[10px] font-semibold px-2.5 py-1 rounded-lg t-card"
                      style={{
                        background: "rgba(255,255,255,0.07)",
                        color: "rgba(255,255,255,0.4)",
                      }}
                    >
                      Use
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT: Visual panel ── */}
        <div className="hidden lg:flex w-[55%] relative overflow-hidden items-center justify-center">
          {/* Base bg */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(145deg, #0b1535 0%, #080f24 60%, #050919 100%)",
            }}
          />

          {/* Diagonal separator */}
          <div
            className="absolute inset-y-0 left-0 w-24"
            style={{
              background: "linear-gradient(to right, #060b18, transparent)",
            }}
          />

          {/* Glowing orbs */}
          <div
            className="orb-1 absolute top-[15%] left-[20%] w-80 h-80 rounded-full pointer-events-none"
            style={{
              background:
                "radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 70%)",
              filter: "blur(40px)",
            }}
          />
          <div
            className="orb-2 absolute bottom-[20%] right-[15%] w-60 h-60 rounded-full pointer-events-none"
            style={{
              background:
                "radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)",
              filter: "blur(30px)",
            }}
          />
          <div
            className="orb-3 absolute top-[55%] left-[50%] w-40 h-40 rounded-full pointer-events-none"
            style={{
              background:
                "radial-gradient(circle, rgba(16,185,129,0.1) 0%, transparent 70%)",
              filter: "blur(20px)",
            }}
          />

          {/* Dot grid */}
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "radial-gradient(circle, #ffffff 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />

          {/* Thin grid lines */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
              backgroundSize: "80px 80px",
            }}
          />

          {/* Content */}
          <div className="relative z-10 flex flex-col items-center gap-10 px-16 w-full">
            {/* Image */}
            <div className="float-slowa w-full max-w-[400px] relative">
              {/* Glow under image */}
           <div className="mb-6 slide-up-2">
              <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                {/* Header */}
                <button
                  type="button"
                  onClick={() => setShowDemo(p => !p)}
                  className="w-full flex items-center justify-between px-4 py-3 cursor-pointer border-none bg-transparent"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.25)" }}>
                      <i className="fa-solid fa-circle-info text-[10px]" style={{ color: "#34d399" }} />
                    </div>
                    <span className="text-xs font-semibold tracking-wide" style={{ color: "rgba(255,255,255,0.6)" }}>How to Use EduGate System</span>
                  </div>
                  <i className={`fa-solid fa-chevron-${showDemo ? "up" : "down"} text-[10px]`} style={{ color: "rgba(255,255,255,0.3)" }} />
                </button>

                {/* Expandable content */}
                {showDemo && (
                  <div className="px-4 pb-4 flex flex-col gap-4 max-h-[14rem] instruction-scrollbar overflow-auto" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>

                    {/* Admin */}
                    <div className="pt-3">
                      <div className="flex items-center gap-2 mb-2">
                        <i className="fa-solid fa-crown text-[10px]" style={{ color: "#f59e0b" }} />
                        <span className="text-[11px] font-bold uppercase tracking-widest" style={{ color: "#f59e0b" }}>Admin</span>
                      </div>
                      <ul className="flex flex-col gap-1.5">
                        {[
                          "Create & manage professor and student accounts",
                          "Assign courses + groups to professors",
                          "Enroll students into courses",
                          "View any user's profile with full course & attendance details",
                          "Activate / deactivate professor accounts",
                          "Manage all subjects in the system",
                        ].map((t, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-1.5 w-1 h-1 rounded-full flex-shrink-0" style={{ background: "#f59e0b" }} />
                            <span className="text-[11px] leading-relaxed" style={{ color: "rgba(255,255,255,0.45)" }}>{t}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div style={{ height: "1px", background: "rgba(255,255,255,0.05)" }} />

                    {/* Professor */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <i className="fa-solid fa-chalkboard-user text-[10px]" style={{ color: "#60a5fa" }} />
                        <span className="text-[11px] font-bold uppercase tracking-widest" style={{ color: "#60a5fa" }}>Professor</span>
                      </div>
                      <ul className="flex flex-col gap-1.5">
                        {[
                          "View your assigned courses on the dashboard",
                          "Add or remove courses from your profile",
                          "Generate QR codes for attendance sessions",
                          "Set location & time window for each QR session",
                          "View per-course attendance lists with weekly breakdown",
                          "Track student attendance across 14 weeks",
                        ].map((t, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-1.5 w-1 h-1 rounded-full flex-shrink-0" style={{ background: "#60a5fa" }} />
                            <span className="text-[11px] leading-relaxed" style={{ color: "rgba(255,255,255,0.45)" }}>{t}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div style={{ height: "1px", background: "rgba(255,255,255,0.05)" }} />

                    {/* Student */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <i className="fa-solid fa-user-graduate text-[10px]" style={{ color: "#34d399" }} />
                        <span className="text-[11px] font-bold uppercase tracking-widest" style={{ color: "#34d399" }}>Student</span>
                      </div>
                      <ul className="flex flex-col gap-1.5">
                        {[
                          "Scan professor's QR code to mark attendance",
                          "Attendance is verified by location & time",
                          "View your enrolled courses and attendance record",
                        ].map((t, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-1.5 w-1 h-1 rounded-full flex-shrink-0" style={{ background: "#34d399" }} />
                            <span className="text-[11px] leading-relaxed" style={{ color: "rgba(255,255,255,0.45)" }}>{t}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                  </div>
                )}
              </div>
            </div>
            </div>

            {/* Title */}
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">
                Smart Attendance
              </h2>
              <p className="text-white/30 text-sm font-light">
                Powered by QR technology & real-time analytics
              </p>
            </div>

            {/* Feature badges */}
            <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
              {FEATURES.map(({ icon, label, color }) => (
                <div
                  key={label}
                  className="feature-badge flex items-center gap-3 px-4 py-3 rounded-lg t-card"
                >
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background: `${color}18`,
                      border: `1px solid ${color}25`,
                    }}
                  >
                    <i
                      className={`fa-solid ${icon} text-xs`}
                      style={{ color }}
                    />
                  </div>
                  <span className="text-xs font-medium text-white/50">
                    {label}
                  </span>
                </div>
              ))}
            </div>

            {/* Bottom tag */}
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <p className="text-white/20 text-xs tracking-[0.25em] uppercase font-medium">
                All systems operational
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
