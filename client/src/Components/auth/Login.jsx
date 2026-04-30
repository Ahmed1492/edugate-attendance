import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Joi from "joi";
import LoginImage from "../../images/LoginBackGround.png";
import EduGateLogo from "../../images/EduGateLogo.png";
import Swal from "sweetalert2";
import { useAuthStandalone } from "../../hooks/useAuth";

export const Login = ({ setAuth }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [userLogin, setUserLogin] = useState({ email: "", password: "" });

  const navigate = useNavigate();
  const { login, loading, isAuthenticated, user } = useAuthStandalone();

  const getUserData = (e) => {
    setUserLogin((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleLogin = async () => {
    try {
      const result = await login(userLogin.email, userLogin.password);
      if (result.success) {
        setAuth(result.user.role);
        await Swal.fire({
          icon: "success",
          title: "Welcome back!",
          text: result.user.name,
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
          text: result.message || "Invalid email or password",
        });
      }
    } catch {
      await Swal.fire({ icon: "error", title: "Error", text: "An unexpected error occurred." });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const schema = Joi.object({
      email: Joi.string().min(5).max(50).email({ tlds: { allow: false } }).required()
        .messages({ "string.email": "Please enter a valid email address", "string.empty": "Email is required" }),
      password: Joi.string().min(6).required()
        .messages({ "string.empty": "Password is required", "string.min": "Password must be at least 6 characters" }),
    });
    const { error } = schema.validate(userLogin, { abortEarly: false });
    if (error) {
      Swal.fire({
        icon: "error",
        title: "Validation Error",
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

  const fillDemo = (email, password) => setUserLogin({ email, password });

  return (
    <div className="min-h-screen flex bg-[#0a0f1e] text-white overflow-hidden">

      {/* ── Left panel ── */}
      <div className="w-full lg:w-[45%] flex flex-col justify-center px-8 sm:px-14 lg:px-20 py-12 relative z-10">

        {/* Glow */}
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none -translate-x-1/2 -translate-y-1/2" />

        {/* Logo */}
        <div className="flex items-center gap-3 mb-12">
          <img src={EduGateLogo} alt="EduGate" className="w-10 h-10 object-contain" />
          <span className="text-xl font-bold tracking-tight">EduGate</span>
        </div>

        {/* Heading */}
        <div className="mb-8">
          <p className="text-sm font-semibold text-blue-400 uppercase tracking-widest mb-2">Welcome back</p>
          <h1 className="text-4xl font-extrabold leading-tight">Sign in to your<br />account</h1>
          <p className="text-white/40 mt-3 text-sm">Enter your credentials to continue</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">

          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-xs font-semibold text-white/50 uppercase tracking-wider">
              Email address
            </label>
            <div className="relative">
              <i className="fa-regular fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-white/20 text-sm pointer-events-none" />
              <input
                id="email"
                type="email"
                value={userLogin.email}
                onChange={getUserData}
                autoComplete="username"
                placeholder="you@edugate.edu"
                disabled={loading}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm text-white placeholder:text-white/20 outline-none focus:border-blue-500/60 focus:bg-white/8 transition-all disabled:opacity-50"
              />
            </div>
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-xs font-semibold text-white/50 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <i className="fa-solid fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-white/20 text-sm pointer-events-none" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={userLogin.password}
                onChange={getUserData}
                autoComplete="current-password"
                placeholder="••••••••"
                disabled={loading}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-11 pr-12 text-sm text-white placeholder:text-white/20 outline-none focus:border-blue-500/60 focus:bg-white/8 transition-all disabled:opacity-50"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                disabled={loading}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/60 transition-colors bg-transparent border-none cursor-pointer"
              >
                <i className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"} text-sm`} />
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full h-12 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-sm tracking-wide shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Signing in…
              </>
            ) : (
              <>
                Sign In
                <i className="fa-solid fa-arrow-right text-xs" />
              </>
            )}
          </button>
        </form>

        {/* Demo accounts */}
        <div className="mt-8 border border-white/8 rounded-2xl p-5 bg-white/3">
          <p className="text-xs font-bold text-white/30 uppercase tracking-widest mb-4">Demo accounts</p>
          <div className="flex flex-col gap-3">
            {[
              { role: "Admin", icon: "fa-crown", color: "text-amber-400", email: "admin@edugate.com", password: "admin123" },
              { role: "Professor", icon: "fa-chalkboard-user", color: "text-blue-400", email: "sarah.johnson@edugate.edu", password: "Professor123!" },
            ].map(({ role, icon, color, email, password }) => (
              <div key={role} className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-3">
                <div className="flex items-center gap-3">
                  <i className={`fa-solid ${icon} ${color} text-sm`} />
                  <div>
                    <p className="text-xs font-semibold text-white/70">{role}</p>
                    <p className="text-[11px] text-white/30 font-mono">{email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => fillDemo(email, password)}
                  className="text-[11px] font-bold px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors border-none cursor-pointer text-white/60 hover:text-white"
                >
                  Fill
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right panel ── */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden items-center justify-center">
        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/30 via-indigo-900/20 to-[#0a0f1e]" />

        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        {/* Glow orbs */}
        <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-blue-500/15 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 left-1/4 w-[300px] h-[300px] bg-indigo-500/15 rounded-full blur-[80px]" />

        {/* Image */}
        <div className="relative z-10 w-[80%] max-w-[560px]">
          <img
            src={LoginImage}
            alt="EduGate platform"
            className="w-full h-auto object-contain drop-shadow-2xl"
          />
        </div>

        {/* Floating badge */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl px-6 py-4 flex items-center gap-4 shadow-xl">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <i className="fa-solid fa-graduation-cap text-white text-sm" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">Smart Attendance</p>
            <p className="text-xs text-white/40">QR-based tracking system</p>
          </div>
        </div>
      </div>

    </div>
  );
};
