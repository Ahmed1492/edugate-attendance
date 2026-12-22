import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useOutletContext, Link } from "react-router-dom";
import Swal from "sweetalert2";
import { professorAPI, studentAPI } from "../../services/api";
import { AssignCourseModal } from "./ProfessorCourseModal";
import { PillButton } from "../admin/editorial/AdminLayout";

const WEEKS = 14;
const WORDS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen"];
const KICKER = "text-xs font-semibold uppercase tracking-[0.14em] text-ed-muted";
const RIBBON_COLS = "260px minmax(0, 1fr)";
const WEEK_COLS = `repeat(${WEEKS}, minmax(0, 1fr))`;

const keyOf = (c) => `${c.code}_${c.group}`;

// Which slot in a student's course list belongs to this course + group
const slotOf = (student, course) =>
  (student.courses || []).findIndex(
    (c) => (c.coursename === course.coursename || c.code === course.code) && c.group === course.group
  );

/** Per-week present counts and rates for one course, from its students' records. */
const summarise = (course, students) => {
  const n = students.length;
  const present = Array(WEEKS).fill(0);
  students.forEach((st) => {
    const idx = slotOf(st, course);
    const row = idx === -1 ? null : st.studentAttend?.[idx];
    if (!Array.isArray(row)) return;
    for (let w = 0; w < WEEKS; w++) if (row[w] === true) present[w]++;
  });
  // A week counts as run once anyone was marked present in it
  let last = -1;
  present.forEach((p, w) => { if (p > 0) last = w; });
  const rates = present.map((p) => (n ? Math.round((p / n) * 100) : 0));
  const run = rates.slice(0, last + 1);
  // Average from raw counts (rounded once), matching the attendance sheet
  const held = last + 1;
  const avg = held && n ? Math.round((present.slice(0, held).reduce((a, b) => a + b, 0) / (n * held)) * 100) : null;
  let best = null;
  let low = null;
  run.forEach((r, w) => {
    if (best === null || r > run[best]) best = w;
    if (low === null || r < run[low]) low = w;
  });
  return { n, present, rates, last, avg, best, low };
};

const tone = (rate) =>
  rate >= 90
    ? { background: "var(--ed-accent)", color: "var(--ed-accent-ink)" }
    : rate >= 80
    ? { background: "var(--ed-accent-soft)", color: "var(--ed-ink)" }
    : { background: "var(--ed-warn-soft)", color: "var(--ed-warn)" };

export const ProfessorDashboard = () => {
  const { prof, setProfessor } = useOutletContext();
  const courses = useMemo(() => prof?.courses || [], [prof]);

  const [records, setRecords] = useState({}); // key -> students[] (undefined while loading)
  const [mode, setMode] = useState("rate"); // "rate" | "count"
  const [selKey, setSelKey] = useState(null);
  const [showAssign, setShowAssign] = useState(false);
  const [removing, setRemoving] = useState(false);

  // Load every course's students (and their weekly attendance) once the courses are known
  useEffect(() => {
    let alive = true;
    courses.forEach((c) => {
      studentAPI
        .getByCourseAndGroup(c.code, c.group)
        .then((r) => alive && setRecords((p) => ({ ...p, [keyOf(c)]: r.success ? r.data : [] })))
        .catch(() => alive && setRecords((p) => ({ ...p, [keyOf(c)]: [] })));
    });
    return () => { alive = false; };
  }, [courses]);

  const rows = courses.map((c) => {
    const students = records[keyOf(c)];
    return { course: c, loading: students === undefined, ...summarise(c, students || []) };
  });

  const sel = rows.find((r) => keyOf(r.course) === selKey) || rows[0] || null;
  const latest = rows.reduce((m, r) => Math.max(m, r.last), -1); // latest week run, 0-based

  const refreshProf = async () => {
    const res = await professorAPI.getAll();
    if (res.success) {
      const updated = res.data.find((p) => p._id === prof._id);
      if (updated) setProfessor(updated);
    }
  };

  const removeCourse = async (course) => {
    const r = await Swal.fire({
      title: `Remove ${course.code}?`,
      text: `${course.coursename} · Group ${course.group} will leave your subjects.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Remove",
    });
    if (!r.isConfirmed) return;
    try {
      setRemoving(true);
      await professorAPI.removeCourse(prof._id, course.code);
      setSelKey(null);
      await refreshProf();
    } catch (err) {
      Swal.fire({ icon: "error", title: "Failed", text: err.message });
    } finally {
      setRemoving(false);
    }
  };

  const name = prof?.name || "—";

  return (
    <div className="editorial prof-theme bg-ed-bg text-ed-ink min-h-full px-[20px] md:px-[40px] pb-14">
      <div className="max-w-[1320px] mx-auto">
        {/* ── Masthead ── */}
        <section className="flex flex-wrap gap-x-8 gap-y-5 justify-between items-end pt-10 pb-[26px]">
          <div>
            <p className={KICKER}>The term ribbon · Dr. {name}</p>
            <h1 className="mt-[12px] font-display text-[40px] md:text-[56px] leading-[1.04] font-medium tracking-[-0.02em]">
              {!prof ? (
                "Loading your term…"
              ) : latest < 0 ? (
                <>Fourteen weeks, <em className="text-ed-accent">none</em> recorded yet.</>
              ) : (
                <>Week <em className="text-ed-accent">{WORDS[latest]}</em> of fourteen.</>
              )}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2.5 items-center">
            <span className="text-[13px] text-ed-muted">Show</span>
            {[["rate", "Rate %"], ["count", "Present count"]].map(([k, label]) => (
              <button
                key={k}
                type="button"
                aria-pressed={mode === k}
                onClick={() => setMode(k)}
                className={`h-9 px-3.5 rounded-full text-[13px] font-semibold border cursor-pointer transition-colors ${
                  mode === k ? "bg-ed-ink text-ed-bg border-ed-ink" : "bg-transparent text-ed-ink border-ed-line hover:border-ed-ink"
                }`}
              >
                {label}
              </button>
            ))}
            <PillButton variant="solid" className="h-10 ml-2.5" onClick={() => setShowAssign(true)} disabled={!prof?._id}>
              + Assign course
            </PillButton>
          </div>
        </section>

        {!prof ? (
          <div className="bg-ed-paper border border-ed-line rounded-[6px] px-[22px] py-6 flex flex-col gap-2">
            {[1, 2, 3].map((i) => <div key={i} className="h-12 rounded bg-ed-soft animate-pulse" />)}
          </div>
        ) : !courses.length ? (
          <div className="bg-ed-paper border border-ed-line rounded-[6px] py-20 px-6 text-center">
            <p className="font-display text-[28px]">No courses yet.</p>
            <p className="mt-2 mb-[20px] text-sm text-ed-muted">
              Assign a course and its weekly attendance will run along this ribbon.
            </p>
            <div className="flex flex-wrap justify-center gap-2.5">
              <PillButton variant="accent" onClick={() => setShowAssign(true)} disabled={!prof?._id}>+ Assign course</PillButton>
              <Link to="/prof/subjects" className="no-underline">
                <PillButton variant="outline">Open My Subjects</PillButton>
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* ── Ribbon: courses × weeks ── */}
            <section aria-label="Attendance by week" className="bg-ed-paper border border-ed-line rounded-[6px] px-[22px] pt-2 pb-[16px]">
              <div className="overflow-x-auto ed-scroll">
                <div className="min-w-[900px]">
                  <div className="grid gap-[16px] items-end py-[12px] border-b-[1.5px] border-ed-ink" style={{ gridTemplateColumns: RIBBON_COLS }}>
                    <span className="text-xs font-semibold tracking-[0.08em] uppercase text-ed-muted">Course</span>
                    <div className="grid gap-1" style={{ gridTemplateColumns: WEEK_COLS }}>
                      {Array.from({ length: WEEKS }, (_, w) => (
                        <span key={w} className={`text-center text-xs font-semibold ${w === latest ? "text-ed-accent" : "text-ed-muted"}`}>
                          {w + 1}{w === latest ? " · latest" : ""}
                        </span>
                      ))}
                    </div>
                  </div>

                  {rows.map((r) => {
                    const on = sel && keyOf(sel.course) === keyOf(r.course);
                    return (
                      <div key={keyOf(r.course)} className="grid gap-[16px] items-center py-2 border-b border-ed-line" style={{ gridTemplateColumns: RIBBON_COLS }}>
                        <button
                          type="button"
                          aria-pressed={!!on}
                          onClick={() => setSelKey(keyOf(r.course))}
                          className={`text-left border-0 rounded-[6px] px-2.5 py-2 cursor-pointer transition-colors ${on ? "bg-ed-soft" : "bg-transparent hover:bg-ed-soft"}`}
                        >
                          <span className="block font-display text-[18px] text-ed-ink truncate">{r.course.coursename}</span>
                          <span className="block text-xs text-ed-muted">
                            <span className="font-mono">{r.course.code}</span> · Group {r.course.group}
                            {!r.loading && ` · ${r.n} student${r.n !== 1 ? "s" : ""}`}
                          </span>
                        </button>

                        {r.loading ? (
                          <div className="h-10 rounded bg-ed-soft animate-pulse" />
                        ) : !r.n ? (
                          <div className="h-10 rounded bg-ed-soft flex items-center px-3.5 text-[13px] text-ed-muted italic">
                            No students enrolled in Group {r.course.group} yet — nothing to record.
                          </div>
                        ) : (
                          <div className="grid gap-1" style={{ gridTemplateColumns: WEEK_COLS }}>
                            {r.rates.map((rate, w) => {
                              const label = `Week ${w + 1}`;
                              if (w <= r.last) {
                                return (
                                  <span
                                    key={w}
                                    title={`${label}: ${r.present[w]} of ${r.n} present (${rate}%)`}
                                    className="h-10 rounded flex items-center justify-center text-[13px] font-semibold"
                                    style={tone(rate)}
                                  >
                                    {mode === "rate" ? `${rate}%` : r.present[w]}
                                  </span>
                                );
                              }
                              if (w === r.last + 1) {
                                return (
                                  <Link
                                    key={w}
                                    to="/prof/generate"
                                    title={`${label}: not run yet — generate a QR code`}
                                    aria-label={`Generate QR for ${r.course.code}, week ${w + 1}`}
                                    className="h-10 rounded flex items-center justify-center text-[13px] font-semibold no-underline text-ed-accent border-[1.5px] border-dashed border-ed-accent hover:bg-ed-accent-soft"
                                  >
                                    QR
                                  </Link>
                                );
                              }
                              return <span key={w} className="h-10 rounded bg-ed-bg" />;
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap gap-x-[20px] gap-y-2 pt-3.5 text-xs text-ed-muted items-center">
                <span className="flex gap-1.5 items-center"><span className="w-3.5 h-3.5 rounded-[3px] bg-ed-accent" />90% and up</span>
                <span className="flex gap-1.5 items-center"><span className="w-3.5 h-3.5 rounded-[3px] bg-ed-accent-soft" />80–89%</span>
                <span className="flex gap-1.5 items-center"><span className="w-3.5 h-3.5 rounded-[3px] bg-ed-warn-soft" />Below 80%</span>
                <span className="flex gap-1.5 items-center"><span className="w-3.5 h-3.5 rounded-[3px] border-[1.5px] border-dashed border-ed-accent" />Next week to run · opens Generate QR</span>
              </div>
            </section>

            {/* ── Selected course ── */}
            {sel && (
              <section aria-label="Selected course" className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-x-10 gap-y-6 mt-[30px] border-t-[1.5px] border-ed-ink pt-[22px]">
                <div>
                  <p className={KICKER}>
                    {sel.course.code} · Group {sel.course.group}
                    {!sel.loading && ` · ${sel.n} student${sel.n !== 1 ? "s" : ""}`}
                  </p>
                  <h2 className="mt-2 font-display text-[32px] md:text-[40px] font-medium tracking-[-0.01em]">{sel.course.coursename}</h2>
                  <dl className="mt-[22px] grid grid-cols-2 md:grid-cols-4 gap-[20px]">
                    {[
                      ["Average", sel.avg === null ? "—" : `${sel.avg}%`],
                      ["Best week", sel.best === null ? "—" : `Wk ${sel.best + 1} · ${sel.rates[sel.best]}%`],
                      ["Lowest week", sel.low === null ? "—" : `Wk ${sel.low + 1} · ${sel.rates[sel.low]}%`],
                      ["Weeks run", `${sel.last + 1} of ${WEEKS}`],
                    ].map(([l, v]) => (
                      <div key={l} className="border-t border-ed-line pt-2.5">
                        <dt className="text-xs text-ed-muted">{l}</dt>
                        <dd className="mt-1 font-display text-[28px]">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <div className="flex flex-col gap-2.5 justify-end">
                  {sel.n && sel.last + 1 < WEEKS ? (
                    <Link
                      to="/prof/generate"
                      className="h-12 rounded-full flex items-center justify-center text-sm font-semibold no-underline bg-ed-accent text-ed-accent-ink hover:opacity-90 transition-opacity"
                    >
                      Generate QR for week {sel.last + 2}
                    </Link>
                  ) : (
                    <div className="h-12 rounded-full flex items-center justify-center text-sm font-semibold bg-ed-soft text-ed-muted">
                      {sel.n ? `All ${WEEKS} weeks run` : "Assign students to start"}
                    </div>
                  )}
                  <Link
                    to={`/prof/Attendance/${sel.course.code}/${sel.course.group}`}
                    className="h-[46px] rounded-full border border-ed-ink text-ed-ink flex items-center justify-center text-sm font-semibold no-underline hover:bg-ed-paper"
                  >
                    Open attendance sheet
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeCourse(sel.course)}
                    disabled={removing}
                    className="h-[42px] rounded-full border border-ed-line bg-transparent text-ed-danger text-[13px] font-semibold cursor-pointer hover:border-ed-danger disabled:opacity-50"
                  >
                    {removing ? "Removing…" : "Remove from my subjects"}
                  </button>
                </div>
              </section>
            )}
          </>
        )}
      </div>

      {/* Rendered on <body> so it covers the sidebar and escapes the scrolling <main> */}
      {showAssign && createPortal(
        <div className="editorial prof-theme">
          <AssignCourseModal professor={prof} onClose={() => setShowAssign(false)} onDone={refreshProf} />
        </div>,
        document.body
      )}
    </div>
  );
};
