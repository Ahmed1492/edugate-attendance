import React, { useEffect, useMemo, useState } from "react";
import { useOutletContext, Link } from "react-router-dom";
import { studentAPI } from "../../services/api";

const KICKER = "text-xs font-semibold uppercase tracking-[0.14em] text-ed-muted";

export const courseKey = (c) => `${c.code}_${c.group}`;

/**
 * One subject card. Used on the picker and as the course strip above a sheet.
 * `current` marks the sheet that is open; `meta` is the left footer text.
 */
export const AttendanceCourseCard = ({ course, current = false, meta }) => (
  <Link
    to={`/prof/Attendance/${course.code}/${course.group}`}
    aria-current={current ? "page" : undefined}
    className={`group text-left bg-ed-paper rounded-[6px] px-[16px] py-3.5 flex flex-col gap-1.5 no-underline text-ed-ink hover:text-ed-ink transition-colors ${
      current ? "border-[1.5px] border-ed-ink" : "border border-ed-line hover:border-ed-ink"
    }`}
  >
    <span className="flex gap-2 items-center text-xs text-ed-muted">
      <span className="font-mono font-semibold bg-ed-accent-soft text-ed-accent px-1.5 py-0.5 rounded">{course.code}</span>
      Group {course.group}
    </span>
    <span className="font-display text-[18px] leading-snug text-ed-ink">{course.coursename}</span>
    <span className="mt-auto flex justify-between items-center gap-2 pt-2 border-t border-ed-soft text-xs text-ed-muted">
      <span>{meta}</span>
      <span className="font-semibold text-ed-accent whitespace-nowrap">
        {current ? "Open ↓" : (
          <>View attendance <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-0.5">→</span></>
        )}
      </span>
    </span>
  </Link>
);

export const ProfessorAttendancePage = () => {
  const { prof } = useOutletContext();
  const courses = useMemo(() => prof?.courses || [], [prof]);
  const [counts, setCounts] = useState({}); // key -> number of students (undefined while loading)

  // Student count per course, for the card footers
  useEffect(() => {
    let alive = true;
    courses.forEach((c) => {
      studentAPI
        .getByCourseAndGroup(c.code, c.group)
        .then((r) => alive && setCounts((p) => ({ ...p, [courseKey(c)]: r.success ? r.data.length : null })))
        .catch(() => alive && setCounts((p) => ({ ...p, [courseKey(c)]: null })));
    });
    return () => { alive = false; };
  }, [courses]);

  const metaOf = (c) => {
    const n = counts[courseKey(c)];
    if (n === undefined) return "Counting students…";
    if (n === null) return "Active subject";
    return n ? `${n} student${n !== 1 ? "s" : ""} · active` : "No students yet";
  };

  return (
    <div className="editorial prof-theme bg-ed-bg text-ed-ink min-h-full px-[20px] md:px-[40px] pb-14">
      <div className="max-w-[1320px] mx-auto">
        {/* ── Masthead ── */}
        <section className="pt-10 pb-[22px]">
          <p className={KICKER}>Attendance repositories</p>
          <h1 className="mt-2 font-display text-[36px] md:text-[44px] leading-[1.05] font-medium tracking-[-0.02em]">
            Pick a subject, then <em className="text-ed-accent">tap the weeks</em>.
          </h1>
          <p className="mt-2.5 text-sm text-ed-muted max-w-[40rem]">
            Open a subject to see every student's fourteen weeks. Tap a week to mark it present or absent — it saves straight away.
          </p>
        </section>

        {!prof ? (
          <div aria-label="Loading professor data" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[12px]">
            {[1, 2, 3, 4].map((i) => <div key={i} className="h-[118px] rounded-[6px] bg-ed-soft animate-pulse" />)}
          </div>
        ) : !courses.length ? (
          <div className="bg-ed-paper border border-ed-line rounded-[6px] py-20 px-6 text-center">
            <p className="font-display text-[28px]">No courses found</p>
            <p className="mt-2 mb-[20px] text-sm text-ed-muted">
              Add courses from the My Subjects page to manage attendance.
            </p>
            <Link
              to="/prof/subjects"
              className="inline-flex h-11 px-[20px] rounded-full items-center justify-center text-sm font-semibold no-underline bg-ed-accent text-ed-accent-ink hover:text-ed-accent-ink hover:opacity-90 transition-opacity"
            >
              Go to My Subjects
            </Link>
          </div>
        ) : (
          <nav aria-label="Courses" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[12px]">
            {courses.map((c) => (
              <AttendanceCourseCard key={courseKey(c)} course={c} meta={metaOf(c)} />
            ))}
          </nav>
        )}
      </div>
    </div>
  );
};
