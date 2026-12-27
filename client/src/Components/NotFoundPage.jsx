import React from "react";
import { Link, useNavigate } from "react-router-dom";
import authService from "../services/authService";
import EduGateLogo from "./EduGateLogo";

// Where "home" is for whoever is looking at the 404.
const homeFor = (user) => {
  if (user?.role === "Admin") return { to: "/admin", label: "Back to dashboard" };
  if (user?.role === "Doctor") return { to: "/prof", label: "Back to dashboard" };
  return { to: "/login", label: "Go to sign in" };
};

export const NotFoundPage = () => {
  const navigate = useNavigate();
  const home = homeFor(authService.getCurrentUser());

  // With no page to go back to (link opened directly), "Go back" goes home.
  const goBack = () => (window.history.length > 1 ? navigate(-1) : navigate(home.to));

  return (
    // Full-screen and above the global navbar, so the page keeps its own header.
    <div className="editorial fixed inset-0 z-[9999] overflow-y-auto bg-ed-bg text-ed-ink">
      <div className="mx-auto flex min-h-full max-w-6xl flex-col px-6 md:px-11">
        <header className="flex items-center py-5 border-b-[1.5px] border-ed-ink">
          <Link
            to={home.to}
            aria-label="Edugate home"
            className="flex items-center gap-2.5 font-display text-[1.65rem] font-semibold text-ed-ink no-underline hover:opacity-80 transition-opacity"
          >
            <EduGateLogo className="w-9 h-9 flex-shrink-0" />
            <span>Edugate<span className="text-ed-accent">.</span></span>
          </Link>
        </header>

        <main className="flex flex-1 flex-col items-start justify-center gap-8 py-16 md:flex-row md:items-center md:gap-14">
          <p
            aria-hidden="true"
            className="m-0 font-display text-[8rem] md:text-[13rem] font-medium leading-[0.85] tracking-[-0.04em] text-ed-accent select-none"
          >
            404
          </p>

          <div className="flex max-w-xl flex-col gap-4">
            <p className="m-0 font-mono text-xs uppercase tracking-[0.1em] text-ed-danger">
              Error 404 · Page not found
            </p>
            <h1 className="m-0 font-display text-4xl md:text-[2.75rem] leading-[1.08] font-medium tracking-[-0.02em] text-ed-ink">
              This page isn't on the timetable.
            </h1>
            <p className="m-0 text-base leading-relaxed text-ed-muted">
              The link may be old, or the page may have moved. Check the address, or head back
              somewhere familiar.
            </p>
            <div className="mt-2 flex flex-wrap gap-2.5">
              <Link
                to={home.to}
                className="inline-flex min-h-[46px] items-center rounded-full bg-ed-ink px-6 text-sm font-semibold text-ed-bg no-underline transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-accent"
              >
                {home.label}
              </Link>
              <button
                type="button"
                onClick={goBack}
                className="inline-flex min-h-[46px] items-center rounded-full border border-ed-ink bg-transparent px-5 text-sm font-semibold text-ed-ink transition-colors hover:bg-ed-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ed-accent"
              >
                Go back
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
