import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Joi from "joi";
import EduGateLogo from "../EduGateLogo";
import Swal from "sweetalert2";
import { useAuthStandalone } from "../../hooks/useAuth";

// Public demo accounts, created and reset by "npm run seed-demo" in the server.
// Their passwords are meant to be shown; never list a real account here.
// Set REACT_APP_SHOW_DEMO=false to hide the box (e.g. on a production site).
const DEMO =
  process.env.REACT_APP_SHOW_DEMO === "false"
    ? []
    : [
        { role: "Admin", email: "demo.admin@edugate.com", password: "Demo@2026" },
        { role: "Professor", email: "demo.prof@edugate.com", password: "Demo@2026" },
      ];

// Front-page "stories": the four features, with what each one does
const FEATURES = [
  {
    label: "QR Attendance",
    text: "Professors generate a QR code for each session; students scan it in the room and the register fills itself.",
    icon: (
      <>
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
        <path d="M14 14h3v3M21 14v7h-7" />
      </>
    ),
  },
  {
    label: "Live Analytics",
    text: "Per-course attendance lists with a weekly breakdown, tracked across all 14 weeks of term.",
    icon: (
      <>
        <path d="M3 3v18h18" />
        <path d="m7 15 4-4 3 3 6-6" />
      </>
    ),
  },
  {
    label: "Secure Access",
    text: "Every scan is verified by location and by the time window the professor set for the session.",
    icon: (
      <>
        <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
  },
  {
    label: "Multi-Role",
    text: "Admins, professors and students each sign in here and land on their own dashboard.",
    icon: (
      <>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6" />
        <path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2.4.6 4 2.6 4 6" />
      </>
    ),
  },
];

const FIGURES = [
  { value: "14", label: "Weeks tracked per term" },
  { value: "3", label: "Roles, one sign-in" },
  { value: "QR", label: "Checked by place & time" },
];

const GUIDE = [
  {
    role: "Admin",
    items: [
      "Create & manage professor and student accounts",
      "Assign courses + groups to professors",
      "Enroll students into courses",
      "View any user's profile with full course & attendance details",
      "Activate / deactivate professor accounts",
      "Manage all subjects in the system",
    ],
  },
  {
    role: "Professor",
    items: [
      "View your assigned courses on the dashboard",
      "Add or remove courses from your profile",
      "Generate QR codes for attendance sessions",
      "Set location & time window for each QR session",
      "View per-course attendance lists with weekly breakdown",
      "Track student attendance across 14 weeks",
    ],
  },
  {
    role: "Student",
    items: [
      "Scan professor's QR code to mark attendance",
      "Attendance is verified by location & time",
      "View your enrolled courses and attendance record",
    ],
  },
];

const KICKER = "text-xs font-semibold tracking-[0.14em] uppercase text-ed-muted";

const loginSchema = Joi.object({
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
});

const Icon = ({ children, size = 16, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    {children}
  </svg>
);

export const Login = ({ setAuth }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showGuide, setShowGuide] = useState(true);
  const [userLogin, setUserLogin] = useState({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({}); // { email?: string, password?: string }
  const [notice, setNotice] = useState(null); // { title, lines: [] } shown under the button

  const navigate = useNavigate();
  const { login, loading, isAuthenticated, user } = useAuthStandalone();

  // Give this page (and its SweetAlert popups) the Editorial theme
  useEffect(() => {
    document.body.classList.add("editorial");
    return () => document.body.classList.remove("editorial");
  }, []);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setUserLogin((p) => ({ ...p, [id]: value }));
    setFieldErrors((p) => ({ ...p, [id]: undefined }));
    setNotice(null);
  };

  const passwordRef = useRef(null);

  // Fill both fields with the demo account; the user just presses Sign in
  const fillDemo = ({ email, password }) => {
    setUserLogin({ email, password });
    setTimeout(() => passwordRef.current?.focus(), 0);
    setFieldErrors({});
    setNotice(null);
  };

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
        setNotice({ title: "Login Failed", lines: [result.message || "Invalid credentials"] });
      }
    } catch {
      setNotice({ title: "Error", lines: ["An unexpected error occurred."] });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { error } = loginSchema.validate(userLogin, { abortEarly: false });

    if (error) {
      const errs = {};
      error.details.forEach((d) => {
        const key = d.path[0];
        if (!errs[key]) errs[key] = d.message;
      });
      setFieldErrors(errs);
      setNotice({ title: "Check your inputs", lines: Object.values(errs) });
    } else {
      setFieldErrors({});
      setNotice(null);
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

  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const failed = notice && notice.title !== "Check your inputs";
  const fieldLine = (name) =>
    fieldErrors[name] || failed
      ? "border-ed-danger"
      : "border-ed-ink focus-within:border-ed-accent";

  return (
    <div className="min-h-screen bg-ed-bg text-ed-ink px-[20px] md:px-10 pb-10">
      <div className="max-w-[1360px] mx-auto">
        {/* ── Date line ── */}
        <div className={`flex flex-wrap justify-between items-center gap-x-6 gap-y-1 py-3.5 border-b border-ed-ink ${KICKER}`}>
          <span>{today}</span>
          <span className="inline-flex items-center gap-2">
            <span className="w-[7px] h-[7px] rounded-full bg-ed-success" />
            All systems operational
          </span>
          <span className="hidden sm:inline">Sign-in edition</span>
        </div>

        {/* ── Masthead ── */}
        <header className="text-center pt-[20px] pb-[12px]">
          <div className="inline-flex items-center gap-[12px] md:gap-[18px]">
            <EduGateLogo className="w-11 h-11 md:w-16 md:h-16 text-ed-ink flex-none" />
            <span className="font-display text-[56px] md:text-[92px] font-semibold tracking-[-0.03em] leading-none">
              Edugate<span className="text-ed-accent">.</span>
            </span>
          </div>
          <div className="mt-[12px] md:mt-[18px] text-xs font-semibold tracking-[0.3em] uppercase text-ed-muted">
            Management System
          </div>
        </header>
        <div className="h-[3px] border-t-[1.5px] border-b border-ed-ink" />

        {/* ── Three columns: lead story · guide · sign-in ── */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1.2fr)_minmax(0,1.1fr)] pt-6 gap-y-10">
          {/* Lead story */}
          <article className="lg:pr-8">
            <p className={`${KICKER}`}>Smart Attendance</p>
            <h2 className="mt-2.5 font-display font-medium tracking-[-0.02em] text-[34px] md:text-[46px] leading-[1.04]">
              QR codes take the register at <em className="text-ed-accent">every</em> lecture
            </h2>
            <p className="mt-[12px] font-display italic text-lg text-ed-muted">
              Powered by QR technology &amp; real-time analytics.
            </p>

            <div className="mt-[20px] pt-[18px] border-t border-ed-line sm:columns-2 gap-7 [column-rule:1px_solid_var(--ed-line)]">
              {FEATURES.map((f) => (
                <div key={f.label} className="break-inside-avoid mb-[16px]">
                  <h3 className="flex items-center gap-2 font-display text-[21px] font-medium">
                    <Icon size={17} className="text-ed-accent flex-none">{f.icon}</Icon>
                    {f.label}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed">{f.text}</p>
                </div>
              ))}
            </div>

            <div className="mt-1.5 py-[16px] border-t border-ed-line grid grid-cols-3">
              {FIGURES.map((x, i) => (
                <div key={x.label} className={i ? "pl-[18px] border-l border-ed-line" : ""}>
                  <div className="font-display font-medium tracking-[-0.02em] text-[36px] leading-tight">{x.value}</div>
                  <div className="text-[13px] text-ed-muted">{x.label}</div>
                </div>
              ))}
            </div>
          </article>

          {/* Guide column */}
          <aside className="lg:px-7 lg:border-x border-ed-line">
            <h2 className="pb-2.5 border-b-[1.5px] border-ed-ink font-display font-medium tracking-[-0.02em] text-2xl leading-tight">
              How to Use EduGate System
            </h2>
            <button
              type="button"
              onClick={() => setShowGuide((v) => !v)}
              aria-expanded={showGuide}
              aria-controls="login-guide"
              className="mt-2 mb-[12px] h-9 p-0 border-0 bg-transparent text-ed-accent text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:underline"
            >
              {showGuide ? "Hide the guide" : "Show the guide"}
              <Icon size={12} className={`transition-transform ${showGuide ? "rotate-180" : ""}`}>
                <path d="m6 9 6 6 6-6" />
              </Icon>
            </button>

            {showGuide ? (
              <div id="login-guide" className="flex flex-col gap-[18px]">
                {GUIDE.map((g) => (
                  <div key={g.role}>
                    <p className="mb-2 pb-1.5 border-b-[1.5px] border-ed-ink text-xs font-semibold tracking-[0.14em] uppercase">
                      {g.role}
                    </p>
                    <ul className="p-0 list-none flex flex-col gap-1.5">
                      {g.items.map((t) => (
                        <li key={t} className="flex gap-2 text-[13px] leading-[1.45]">
                          <span className="flex-none w-[5px] h-[5px] mt-[7px] rounded-full bg-ed-ink" />
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-ed-muted leading-relaxed">
                Guide folded. Admin, Professor and Student instructions are one click away.
              </p>
            )}
          </aside>

          {/* Sign-in box */}
          <section className="max-lg:[order:-1] lg:pl-7">
            <div className="border-[1.5px] border-ed-ink bg-ed-paper px-6 py-[22px] flex flex-col gap-[18px] max-w-[480px] mx-auto lg:max-w-none">
              <div className="text-center pb-3.5 border-b border-ed-line">
                <p className={`${KICKER}`}>Members only · Sign in</p>
                <h1 className="mt-2 font-display font-medium tracking-[-0.02em] text-[36px] leading-none">
                  Welcome back
                </h1>
                <p className="mt-2 text-sm text-ed-muted">Sign in to continue to your dashboard</p>
              </div>

              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-[20px]">
                {/* Email */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="email" className={KICKER}>Email address</label>
                  <span className={`flex items-center gap-2.5 h-[46px] border-b-[1.5px] transition-colors ${fieldLine("email")} ${loading ? "opacity-50" : ""}`}>
                    <Icon className="text-ed-muted flex-none">
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="m3 7 9 6 9-6" />
                    </Icon>
                    <input
                      id="email"
                      type="email"
                      value={userLogin.email}
                      onChange={handleChange}
                      autoComplete="username"
                      placeholder="you@edugate.edu"
                      disabled={loading}
                      aria-invalid={!!fieldErrors.email}
                      aria-describedby={fieldErrors.email ? "email-error" : undefined}
                      className="flex-1 min-w-0 h-11 border-0 outline-none bg-transparent text-base text-ed-ink placeholder:text-ed-faint p-0"
                    />
                  </span>
                  {fieldErrors.email && (
                    <span id="email-error" className="text-[13px] text-ed-danger">{fieldErrors.email}</span>
                  )}
                </div>

                {/* Password */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="password" className={KICKER}>Password</label>
                  <span className={`flex items-center gap-2.5 h-[46px] border-b-[1.5px] transition-colors ${fieldLine("password")} ${loading ? "opacity-50" : ""}`}>
                    <Icon className="text-ed-muted flex-none">
                      <rect x="4" y="11" width="16" height="10" rx="2" />
                      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                    </Icon>
                    <input
                      id="password"
                      ref={passwordRef}
                      type={showPassword ? "text" : "password"}
                      value={userLogin.password}
                      onChange={handleChange}
                      autoComplete="current-password"
                      placeholder="••••••••"
                      disabled={loading}
                      aria-invalid={!!fieldErrors.password}
                      aria-describedby={fieldErrors.password ? "password-error" : undefined}
                      className="flex-1 min-w-0 h-11 border-0 outline-none bg-transparent text-base text-ed-ink placeholder:text-ed-faint p-0"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      disabled={loading}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      className="w-10 h-10 border-0 rounded-full bg-transparent text-ed-muted hover:text-ed-ink flex items-center justify-center cursor-pointer flex-none"
                    >
                      {showPassword ? (
                        <Icon size={18}>
                          <path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2" />
                        </Icon>
                      ) : (
                        <Icon size={18}>
                          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                          <circle cx="12" cy="12" r="3" />
                        </Icon>
                      )}
                    </button>
                  </span>
                  {fieldErrors.password && (
                    <span id="password-error" className="text-[13px] text-ed-danger">{fieldErrors.password}</span>
                  )}
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  aria-busy={loading}
                  className="h-[50px] border-0 rounded-full bg-ed-ink text-ed-bg text-[15px] font-semibold flex items-center justify-center gap-2.5 cursor-pointer hover:opacity-90 transition-opacity disabled:opacity-70 disabled:cursor-progress"
                >
                  {loading ? (
                    <>
                      <span aria-hidden="true" className="w-3.5 h-3.5 rounded-full border-2 border-t-ed-bg animate-spin" style={{ borderColor: "color-mix(in srgb, var(--ed-bg) 40%, transparent)", borderTopColor: "var(--ed-bg)" }} />
                      Signing in…
                    </>
                  ) : (
                    <>
                      <Icon>
                        <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3" />
                      </Icon>
                      Sign In
                    </>
                  )}
                </button>

                {notice && (
                  <div role="alert" className="px-[16px] py-[12px] rounded-[6px] text-sm leading-[1.45] bg-ed-danger-soft text-ed-danger border border-ed-danger">
                    <strong className="font-semibold">{notice.title}</strong>
                    {notice.lines.map((l) => (
                      <div key={l}>{l}</div>
                    ))}
                  </div>
                )}
              </form>

              {/* Demo accounts */}
              {DEMO.length > 0 && (<>
              <div className="flex items-center gap-[12px]">
                <span className="flex-1 h-px bg-ed-line" />
                <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-ed-muted">Demo</span>
                <span className="flex-1 h-px bg-ed-line" />
              </div>
              <div className="flex flex-col gap-2">
                {DEMO.map((d) => (
                  <div key={d.role} className="flex items-center justify-between gap-[12px] py-2.5 pr-2.5 pl-[16px] border border-ed-line rounded-[6px]">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold">{d.role}</div>
                      <div className="text-[13px] text-ed-muted font-mono truncate">{d.email}</div>
                      <div className="text-[13px] text-ed-muted font-mono truncate">{d.password}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => fillDemo(d)}
                      disabled={loading}
                      aria-label={`Use the ${d.role} demo account`}
                      className="h-9 px-[16px] rounded-full border border-ed-ink bg-transparent text-ed-ink text-[13px] font-semibold cursor-pointer hover:bg-ed-ink hover:text-ed-bg transition-colors flex-none"
                    >
                      Use
                    </button>
                  </div>
                ))}
              </div>
              <p className="m-0 text-xs leading-[1.5] text-ed-muted">
                Shared test accounts. Changes you make are visible to everyone and may be reset.
              </p>
              </>)}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
