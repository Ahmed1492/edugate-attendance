import React, { useContext, useEffect, useMemo, useState } from "react";
import { useOutletContext, Link } from "react-router-dom";
import { ProfessorGenerateQrCode } from "./ProfessorGenerateQrCode";
import { ProfessorGenerateForm } from "./ProfessorGenerateForm";
import { LocationTimeContext } from "./GetLocationAndTime";
import { PillButton } from "../admin/editorial/AdminLayout";

const KICKER = "text-xs font-semibold uppercase tracking-[0.14em] text-ed-muted";
const LOG_MAX = 20;
const logKey = (id) => `edugate.prof.qrLog.${id || "me"}`;

const readLog = (id) => {
  try {
    const raw = sessionStorage.getItem(logKey(id));
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

const ymd = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// "2026-12-21 10:02:14" → "Today" / "18 Dec"
const dayLabel = (issued) => {
  const day = (issued || "").slice(0, 10);
  if (!day) return "—";
  if (day === ymd(new Date())) return "Today";
  const d = new Date(`${day}T00:00:00`);
  return Number.isNaN(d.getTime()) ? day : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
};

const locationProblem = (error) => {
  if (!error) return "";
  if (error.code === 1) return "Allow location for Edugate in your browser, then try again.";
  if (error.code === 0) return "This browser doesn't support location.";
  return "Your device couldn't find a position. Check location services, then try again.";
};

export const ProfessorGeneratePage = () => {
  const { prof } = useOutletContext();
  const courses = useMemo(() => prof?.courses || [], [prof]);
  const { location, currentTime, setCurrentLocation } = useContext(LocationTimeContext);

  const [session, setSession] = useState(null);
  const [log, setLog] = useState([]);
  const [retrying, setRetrying] = useState(false);

  // Recent codes live only in this browser tab (sessionStorage) — nothing goes to the server
  const profId = prof?._id;
  useEffect(() => {
    if (prof) setLog(readLog(profId));
  }, [prof, profId]);

  // A fresh location result (success or failure) ends a retry
  useEffect(() => {
    setRetrying(false);
  }, [location]);

  const handleGenerated = (s) => {
    const entry = { ...s, id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}` };
    setSession(entry);
    setLog((prev) => {
      const next = [
        { id: entry.id, code: entry.course.code, group: entry.course.group, week: entry.week, issued: entry.issued },
        ...prev,
      ].slice(0, LOG_MAX);
      try {
        sessionStorage.setItem(logKey(profId), JSON.stringify(next));
      } catch {
        /* storage full or blocked — keep the in-memory log */
      }
      return next;
    });
  };

  const retryLocation = () => {
    setRetrying(true);
    setCurrentLocation((v) => !v);
  };

  const located = location.coordinates.lat !== "" && location.coordinates.lng !== "";
  const blocked = location.loaded && !!location.error;
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="editorial prof-theme bg-ed-bg text-ed-ink min-h-full px-[20px] md:px-[40px] pb-14">
      <div className="max-w-[1320px] mx-auto">
        {/* ── Masthead ── */}
        <header className="flex flex-wrap gap-x-6 gap-y-[12px] justify-between items-end pt-10 pb-[20px] border-b-[1.5px] border-ed-ink">
          <div>
            <p className={KICKER}>Generate QR · {today}</p>
            <h1 className="mt-2.5 font-display text-[36px] md:text-[44px] leading-[1.05] font-medium tracking-[-0.02em]">
              Today&#8217;s <em className="text-ed-accent">session</em> desk
            </h1>
          </div>
          <p className="font-mono text-sm text-ed-muted" aria-label="Current time">{currentTime || "—"}</p>
        </header>

        {!prof ? (
          <div className="mt-[26px] bg-ed-paper border border-ed-line rounded-[6px] px-[22px] py-6 flex flex-col gap-2">
            {[1, 2, 3].map((i) => <div key={i} className="h-12 rounded bg-ed-soft animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-[32px] mt-[26px] items-start">
            <div className="flex flex-col gap-[22px] min-w-0">
              {!courses.length ? (
                <section aria-label="No courses" className="border border-dashed border-ed-line rounded-[6px] py-16 px-6 text-center">
                  <p className="font-display text-[24px]">No subjects to generate QR for</p>
                  <p className="mt-1.5 mb-[20px] text-[13px] text-ed-muted">Courses assigned to you appear here.</p>
                  <Link to="/prof/subjects" className="no-underline">
                    <PillButton variant="outline">Open My Subjects</PillButton>
                  </Link>
                </section>
              ) : (
                <>
                  <ProfessorGenerateQrCode session={session} onEnd={() => setSession(null)} />

                  <ProfessorGenerateForm courses={courses} hasSession={!!session} onGenerated={handleGenerated} />

                  {/* ── Location state ── */}
                  {blocked ? (
                    <section aria-label="Location unavailable" role="alert" className="border border-ed-line rounded-[6px] px-[18px] py-[16px] bg-ed-warn-soft">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ed-warn">Location blocked</p>
                      <p className="mt-2 text-sm text-ed-ink">
                        We couldn&#8217;t read your location, so the QR would carry no coordinates. {locationProblem(location.error)}
                      </p>
                      <button
                        type="button"
                        onClick={retryLocation}
                        disabled={retrying}
                        className="mt-[12px] h-[38px] px-[16px] rounded-full border border-ed-warn bg-transparent text-ed-warn text-[13px] font-semibold cursor-pointer disabled:opacity-60"
                      >
                        {retrying ? "Trying…" : "Retry location"}
                      </button>
                    </section>
                  ) : !located ? (
                    <p className="text-[13px] text-ed-muted" role="status">
                      <i className="fa-solid fa-location-crosshairs mr-2" aria-hidden="true" />
                      Reading your location…
                    </p>
                  ) : (
                    <p className="text-[13px] text-ed-muted" role="status">
                      <i className="fa-solid fa-location-dot mr-2 text-ed-success" aria-hidden="true" />
                      Location ready · {Number(location.coordinates.lat).toFixed(4)}, {Number(location.coordinates.lng).toFixed(4)}
                    </p>
                  )}
                </>
              )}
            </div>

            {/* ── Session log ── */}
            <aside aria-label="Session log" className="lg:border-l border-ed-line lg:pl-6">
              <p className={KICKER}>Session log</p>
              <h2 className="mt-1.5 pb-[12px] border-b-[1.5px] border-ed-ink font-display text-[24px] font-medium">Recent codes</h2>
              {!log.length ? (
                <p className="py-[16px] text-[13px] text-ed-muted border-b border-ed-line">No codes generated in this tab yet.</p>
              ) : (
                <ul className="list-none pl-0 mb-0">
                  {log.map((g) => {
                    const live = session?.id === g.id;
                    return (
                      <li key={g.id} className="grid grid-cols-[56px_minmax(0,1fr)_auto] gap-2.5 items-baseline py-[11px] border-b border-ed-line">
                        <span className="font-mono text-xs text-ed-muted">{dayLabel(g.issued)}</span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold truncate">{g.code} · Group {g.group}</span>
                          <span className="block text-xs text-ed-muted">Week {g.week} · {(g.issued || "").slice(11, 16)}</span>
                        </span>
                        <span
                          className={`h-[22px] px-[9px] rounded-full text-[11px] font-bold flex items-center ${
                            live ? "bg-ed-success-soft text-ed-success" : "bg-ed-soft text-ed-muted"
                          }`}
                        >
                          {live ? "Live" : "Ended"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
              <p className="mt-2.5 text-xs text-ed-muted">
                Kept in this browser tab only — not saved to the server, cleared when the tab closes.
              </p>
              <Link
                to="/prof/attendance"
                className="inline-block mt-[14px] text-[13px] font-semibold text-ed-accent hover:text-ed-accent no-underline border-b border-ed-accent"
              >
                Open attendance sheets
              </Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};
