import { useEffect } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import authService from "../../../services/authService";
import { useTheme } from "../../../context/ThemeContext";
import EduGateLogo from "../../EduGateLogo";

const NAV = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/profAccount", label: "Professors" },
  { to: "/admin/profStatus", label: "Professor status" },
  { to: "/admin/stdAccount", label: "Students" },
  { to: "/admin/stdList", label: "Student list" },
  { to: "/admin/stdCourse", label: "Student courses" },
];

// ── Shared building blocks for every admin page ────────────────────────────
export const Kicker = ({ children, className = "" }) => (
  <p className={`m-0 text-xs font-semibold uppercase tracking-[0.14em] text-ed-muted ${className}`}>
    {children}
  </p>
);

export const PillButton = ({ variant = "outline", className = "", ...props }) => {
  const styles = {
    solid: "bg-ed-ink text-ed-bg border-ed-ink hover:opacity-90",
    accent: "bg-ed-accent text-ed-accent-ink border-ed-accent hover:opacity-90",
    danger: "bg-ed-danger text-ed-accent-ink border-ed-danger hover:opacity-90",
    outline: "bg-transparent text-ed-ink border-ed-ink hover:bg-ed-paper",
    quiet: "bg-ed-paper text-ed-ink border-ed-line hover:border-ed-ink",
  };
  return (
    <button
      type="button"
      className={`h-11 px-5 rounded-full border text-sm font-semibold transition-all cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-2 ${styles[variant]} ${className}`}
      {...props}
    />
  );
};

/** Page masthead: kicker, serif headline, optional figures and actions. */
export const PageMasthead = ({ kicker, title, children, actions }) => (
  <section className="flex flex-wrap items-end justify-between gap-6 pt-10 pb-7">
    <div className="max-w-[48rem]">
      {kicker && <Kicker>{kicker}</Kicker>}
      <h1 className="mt-3 mb-0 font-display text-4xl md:text-[3.25rem] leading-[1.05] font-medium tracking-[-0.02em] text-ed-ink">
        {title}
      </h1>
      {children}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
  </section>
);

/** Row of big serif figures between two rules. */
export const Figures = ({ items }) => (
  <section aria-label="Summary" className="grid grid-cols-2 lg:grid-cols-4 border-y border-ed-line mb-8">
    {items.map((s) => (
      <div key={s.label} className="py-5 pr-6 flex flex-col gap-1">
        <span className="font-display text-[2.6rem] leading-none font-medium tracking-[-0.02em] text-ed-ink">{s.value}</span>
        <span className="text-sm font-semibold text-ed-ink">{s.label}</span>
        {s.sub && <span className="text-[13px] text-ed-muted">{s.sub}</span>}
      </div>
    ))}
  </section>
);

// ── Header ─────────────────────────────────────────────────────────────────
const EditorialHeader = () => {
  const navigate = useNavigate();
  const { dark, toggle } = useTheme();

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 py-5 border-b-[1.5px] border-ed-ink">
      <Link to="/admin" aria-label="Edugate home" className="flex items-center gap-2.5 font-display text-[1.65rem] font-semibold text-ed-ink no-underline hover:opacity-80 transition-opacity">
        <EduGateLogo className="w-9 h-9 flex-shrink-0" />
        <span>Edugate<span className="text-ed-accent">.</span></span>
      </Link>
      <nav aria-label="Admin" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
        {NAV.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            className={({ isActive }) =>
              `pb-1 no-underline transition-colors border-b-2 ${
                isActive ? "text-ed-accent border-ed-accent" : "text-ed-ink hover:text-ed-accent border-transparent"
              }`
            }
          >
            {n.label}
          </NavLink>
        ))}
      </nav>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggle}
          aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          className="w-10 h-10 rounded-full border border-ed-line bg-ed-paper text-ed-ink flex items-center justify-center cursor-pointer hover:border-ed-ink transition-all"
        >
          <i className={`fa-solid ${dark ? "fa-sun" : "fa-moon"} text-sm`} aria-hidden="true" />
        </button>
        <PillButton
          className="h-10 px-4 text-[13px]"
          onClick={() => {
            authService.logout();
            navigate("/login");
          }}
        >
          Sign out
        </PillButton>
      </div>
    </header>
  );
};

// ── Layout: wraps every /admin route ───────────────────────────────────────
export const AdminLayout = () => {
  // Put the theme class on <body> so modals and SweetAlert popups (which
  // render outside this tree) are themed too. Removed when leaving /admin.
  useEffect(() => {
    document.body.classList.add("editorial");
    return () => document.body.classList.remove("editorial");
  }, []);

  return (
    <div className="min-h-screen bg-ed-bg text-ed-ink">
      <div className="max-w-[1320px] mx-auto px-5 md:px-10">
        <EditorialHeader />
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
};
