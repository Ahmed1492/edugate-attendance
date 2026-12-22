import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useOutletContext, Link } from "react-router-dom";
import { professorAPI, courseAPI, studentAPI } from "../../services/api";
import Swal from "sweetalert2";
import { PillButton } from "../admin/editorial/AdminLayout";

const WEEKS = 14;
const PER_PAGE = 8;
const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen", "Twenty"];
const KICKER = "text-xs font-semibold uppercase tracking-[0.14em] text-ed-muted";
const WEEK_COLS = `repeat(${WEEKS}, minmax(0, 1fr))`;
const EMPTY = { coursename: "", code: "", group: "" };

const keyOf = (c) => `${c.code}_${c.group}`;

// Which slot in a student's course list belongs to this course + group
const slotOf = (student, course) =>
  (student.courses || []).findIndex(
    (c) => (c.coursename === course.coursename || c.code === course.code) && c.group === course.group
  );

/** Per-week rates for one course: a week counts as run once anyone is present; rate = present / students. */
const summarise = (course, students) => {
  const n = students.length;
  const present = Array(WEEKS).fill(0);
  students.forEach((st) => {
    const idx = slotOf(st, course);
    const row = idx === -1 ? null : st.studentAttend?.[idx];
    if (!Array.isArray(row)) return;
    for (let w = 0; w < WEEKS; w++) if (row[w] === true) present[w]++;
  });
  let last = -1;
  present.forEach((p, w) => { if (p > 0) last = w; });
  const rates = present.map((p) => (n ? Math.round((p / n) * 100) : 0));
  // Average from raw counts (rounded once), matching the attendance sheet
  const held = last + 1;
  const avg = held && n ? Math.round((present.slice(0, held).reduce((a, b) => a + b, 0) / (n * held)) * 100) : null;
  return { n, present, rates, last, avg };
};

const toneClass = (rate) => (rate >= 90 ? "bg-ed-accent" : rate >= 80 ? "bg-ed-accent-soft" : "bg-ed-warn-soft");

export const ProfessorSubjectsPage = () => {
  const { prof, setProfessor } = useOutletContext();
  const courses = useMemo(() => prof?.courses || [], [prof]);

  const [allCourses, setAllCourses] = useState([]);
  const [allGroups, setAllGroups] = useState([]);
  const [records, setRecords] = useState({}); // key -> students[] (undefined while loading)
  const [removeLoading, setRemoveLoading] = useState(null);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(EMPTY);
  const [customLoading, setCustomLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    courseAPI.getAll().then((r) => { if (r.success) setAllCourses(r.data); }).catch(() => {});
  }, []);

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

  // Pagination
  const courseCount = courses.length;
  const totalPages = Math.max(1, Math.ceil(courseCount / PER_PAGE));
  const paginatedCourses = courses.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  // Reset to page 1 when courses change
  useEffect(() => { setCurrentPage(1); }, [courseCount]);

  const refreshProf = async () => {
    const res = await professorAPI.getAll();
    if (res.success) {
      const updated = res.data.find((p) => p._id === prof._id);
      if (updated) setProfessor(updated);
    }
  };

  const handleRemove = async (course) => {
    const r = await Swal.fire({
      title: `Remove ${course.code}?`,
      text: `${course.coursename} · Group ${course.group} will leave your subjects.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Remove",
    });
    if (!r.isConfirmed) return;
    try {
      setRemoveLoading(course.code);
      await professorAPI.removeCourse(prof._id, course.code);
      await refreshProf();
    } catch (err) {
      Swal.fire({ icon: "error", title: "Failed", text: err.message });
    } finally {
      setRemoveLoading(null);
    }
  };

  const closeModal = () => {
    setShowCustomModal(false);
    setSelectedCourse(EMPTY);
    setAllGroups([]);
  };

  // Close the modal on Escape
  useEffect(() => {
    if (!showCustomModal) return undefined;
    const onKey = (e) => { if (e.key === "Escape" && !customLoading) closeModal(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showCustomModal, customLoading]);

  const handleCourseSelectForModal = (e) => {
    const opt = e.target.options[e.target.selectedIndex];
    const code = opt.getAttribute("data-code") || "";
    setSelectedCourse({ coursename: e.target.value, code, group: "" });
    const course = allCourses.find((c) => c.code === code);
    setAllGroups(course?.groups || []);
  };

  const handleAssignCourse = async () => {
    if (!selectedCourse.coursename || !selectedCourse.group) {
      Swal.fire({ icon: "warning", title: "Missing Information", text: "Please select a course and group" });
      return;
    }
    try {
      setCustomLoading(true);
      await professorAPI.addCourse(prof._id, selectedCourse);
      await refreshProf();
      const done = selectedCourse;
      closeModal();
      Swal.fire({
        icon: "success",
        title: "Course Assigned!",
        text: `${done.coursename} (${done.group}) has been assigned to you`,
        showConfirmButton: false,
        timer: 2000,
      });
    } catch (err) {
      console.error("Error assigning course:", err);
      Swal.fire({
        icon: "error",
        title: "Failed to Assign Course",
        text: err.message || "Could not assign course. Please try again.",
      });
    } finally {
      setCustomLoading(false);
    }
  };

  const countWord = WORDS[courseCount] || String(courseCount);

  const renderCard = (c) => {
    const students = records[keyOf(c)];
    const loading = students === undefined;
    const s = summarise(c, students || []);
    const removing = removeLoading === c.code;
    const meta = loading
      ? "Loading attendance…"
      : `${s.n} student${s.n !== 1 ? "s" : ""} · ${s.last >= 0 ? `Week ${s.last + 1} of ${WEEKS} recorded` : "nothing recorded"}`;

    return (
      <article key={keyOf(c)} className="bg-ed-paper border border-ed-line rounded-[6px] px-6 pt-[22px] flex flex-col min-w-0">
        <div className="flex justify-between items-center gap-2.5">
          <span className="flex flex-wrap gap-2 items-center">
            <span className="font-mono text-[13px] font-semibold">{c.code}</span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-ed-soft">Group {c.group}</span>
          </span>
          <button
            type="button"
            onClick={() => handleRemove(c)}
            disabled={removing}
            aria-label={`Remove ${c.code} ${c.coursename}`}
            title="Remove from my subjects"
            className="w-9 h-9 flex-none rounded-full border border-ed-line bg-transparent text-ed-danger flex items-center justify-center cursor-pointer transition-colors hover:border-ed-danger hover:bg-ed-danger-soft disabled:opacity-50"
          >
            {removing ? (
              <span className="w-3.5 h-3.5 rounded-full border-2 border-ed-line border-t-ed-ink animate-spin" aria-hidden="true" />
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg>
            )}
          </button>
        </div>
        <h2 className="mt-2.5 font-display text-[24px] md:text-[28px] font-medium tracking-[-0.01em] break-words">{c.coursename}</h2>
        <p className="mt-1 mb-[16px] text-[13px] text-ed-muted">{meta}</p>

        {loading ? (
          <div className="h-[22px] rounded-[3px] bg-ed-soft animate-pulse" />
        ) : !s.n ? (
          <div className="h-[22px] flex items-center text-[13px] italic text-ed-muted">No students enrolled in Group {c.group} yet.</div>
        ) : (
          <div role="img" aria-label={`Attendance weeks 1 to ${WEEKS}`} className="grid gap-[3px]" style={{ gridTemplateColumns: WEEK_COLS }}>
            {s.rates.map((rate, w) => (
              <span
                key={w}
                title={w <= s.last ? `Week ${w + 1}: ${s.present[w]} of ${s.n} present (${rate}%)` : `Week ${w + 1}: not run yet`}
                className={`h-[22px] rounded-[3px] ${w <= s.last ? toneClass(rate) : "bg-ed-soft"}`}
              />
            ))}
          </div>
        )}

        <div className="flex justify-between items-center gap-2.5 mt-[18px] min-h-[54px] border-t border-ed-line">
          <span className="text-[13px] text-ed-muted">
            {loading ? "" : s.avg === null ? "No sessions yet" : `${s.avg}% average attendance`}
          </span>
          <Link
            to={`/prof/Attendance/${c.code || c.courseId}/${c.group}`}
            className="text-sm font-semibold text-ed-accent hover:text-ed-ink no-underline"
          >
            Open attendance <span aria-hidden="true">→</span>
          </Link>
        </div>
      </article>
    );
  };

  return (
    <div className="editorial prof-theme bg-ed-bg text-ed-ink min-h-full px-[20px] md:px-[40px] pb-14">
      <div className="max-w-[1320px] mx-auto">
        {/* ── Masthead ── */}
        <section className="flex flex-wrap justify-between items-end gap-6 pt-10 pb-[22px] border-b-[1.5px] border-ed-ink">
          <div>
            <p className={KICKER}>My Subjects · {courseCount} total · {allCourses.length} available</p>
            <h1 className="mt-2.5 font-display text-[40px] md:text-[52px] leading-[1.04] font-medium tracking-[-0.02em]">
              {!prof ? (
                "Loading your subjects…"
              ) : (
                <>
                  {countWord} course{courseCount !== 1 ? "s" : ""}, <em className="text-ed-accent">one term</em>.
                </>
              )}
            </h1>
            <p className="mt-2 text-[15px] text-ed-muted">Manage your teaching schedule and course assignments</p>
          </div>
          <PillButton variant="solid" onClick={() => setShowCustomModal(true)} disabled={!prof?._id}>
            + Assign course
          </PillButton>
        </section>

        {!prof ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px] mt-[26px]">
            {[1, 2].map((i) => <div key={i} className="h-[220px] rounded-[6px] bg-ed-soft animate-pulse" />)}
          </div>
        ) : !courseCount ? (
          <div className="mt-[26px] bg-ed-paper border border-ed-line rounded-[6px] py-20 px-6 text-center">
            <p className="font-display text-[28px]">No courses yet.</p>
            <p className="mt-2 mb-[20px] text-sm text-ed-muted">Assign a course and its fourteen-week attendance strip will appear here.</p>
            <PillButton variant="accent" onClick={() => setShowCustomModal(true)}>+ Assign course</PillButton>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px] mt-[26px]">
              {paginatedCourses.map(renderCard)}
            </div>

            <div className="flex flex-wrap justify-between items-center gap-2.5 mt-[20px] text-[13px] text-ed-muted">
              <span>Showing {paginatedCourses.length} of {courseCount} · {PER_PAGE} per page</span>
              <span className="flex gap-2.5 items-center">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="h-9 px-3.5 rounded-full border border-ed-line bg-transparent text-ed-muted cursor-pointer hover:border-ed-ink hover:text-ed-ink disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Prev
                </button>
                <span className="text-ed-ink font-semibold" aria-live="polite">Page {currentPage} of {totalPages}</span>
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="h-9 px-3.5 rounded-full border border-ed-line bg-transparent text-ed-muted cursor-pointer hover:border-ed-ink hover:text-ed-ink disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </span>
            </div>
          </>
        )}
      </div>

      {/* ── Assign Course Modal ── */}
      {showCustomModal && createPortal(
        // Rendered on <body> so it covers the sidebar and escapes the scrolling <main>
        <div className="editorial prof-theme">
        <div
          className="fixed inset-0 z-[9999] flex justify-center items-start md:items-center px-[16px] py-10 overflow-y-auto"
          style={{ background: "var(--ed-overlay)" }}
          onMouseDown={(e) => { if (e.target === e.currentTarget && !customLoading) closeModal(); }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="assign-title"
            className="w-full max-w-[520px] bg-ed-paper text-ed-ink border border-ed-line rounded-[6px] px-6 md:px-8 pt-7 pb-[30px]"
            style={{ boxShadow: "var(--ed-shadow)" }}
          >
            <div className="flex justify-between items-start gap-[16px] pb-[16px] border-b-[1.5px] border-ed-ink">
              <div>
                <p className={KICKER}>My Subjects</p>
                <h2 id="assign-title" className="mt-1.5 font-display text-[30px] md:text-[34px] font-medium tracking-[-0.01em]">
                  Assign <em className="text-ed-accent">course</em>
                </h2>
                <p className="mt-1 text-sm text-ed-muted">Link a course to your teaching schedule</p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={customLoading}
                aria-label="Close"
                className="w-10 h-10 flex-none rounded-full border border-ed-line bg-transparent text-ed-ink flex items-center justify-center cursor-pointer hover:border-ed-ink disabled:opacity-50"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>

            <label htmlFor="assign-course" className="flex flex-col gap-1.5 mt-[22px] text-xs font-semibold text-ed-muted">
              Select Course
              <select
                id="assign-course"
                autoFocus
                value={selectedCourse.coursename}
                onChange={handleCourseSelectForModal}
                className="h-11 border-0 border-b-[1.5px] border-ed-ink bg-transparent text-base text-ed-ink outline-none focus:border-ed-accent cursor-pointer"
              >
                <option value="">Choose Course</option>
                {allCourses.map((course, index) => (
                  <option key={index} value={course.courseName} data-code={course.code}>
                    {course.courseName} ({course.code})
                  </option>
                ))}
              </select>
            </label>

            <fieldset className="mt-[22px]">
              <legend className="text-xs font-semibold text-ed-muted mb-2">Select Group</legend>
              <div className="flex flex-wrap gap-2">
                {allGroups.map((group) => {
                  const on = selectedCourse.group === group;
                  return (
                    <button
                      key={group}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setSelectedCourse((prev) => ({ ...prev, group }))}
                      className={`h-10 px-[18px] rounded-full border text-sm font-semibold cursor-pointer transition-colors ${
                        on ? "bg-ed-accent border-ed-accent text-ed-accent-ink" : "bg-transparent border-ed-line text-ed-ink hover:border-ed-ink"
                      }`}
                    >
                      Group {group}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-ed-muted">
                {!selectedCourse.code
                  ? "Groups load once a course is chosen."
                  : allGroups.length
                  ? "Pick the group you teach."
                  : "This course has no groups yet."}
              </p>
            </fieldset>

            {selectedCourse.coursename && selectedCourse.group && (
              <p className="mt-[20px] px-3.5 py-2.5 rounded-[6px] bg-ed-accent-soft text-sm text-ed-ink">
                {selectedCourse.coursename} <b>({selectedCourse.group})</b> will be added to My Subjects.
              </p>
            )}

            <div className="flex gap-2.5 mt-[22px]">
              <PillButton variant="outline" className="flex-1 h-[46px]" onClick={closeModal} disabled={customLoading}>
                Cancel
              </PillButton>
              <PillButton variant="accent" className="flex-1 h-[46px]" onClick={handleAssignCourse} disabled={customLoading}>
                {customLoading ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-ed-accent-soft border-t-ed-accent-ink animate-spin" aria-hidden="true" />
                    Assigning…
                  </>
                ) : (
                  "Assign course"
                )}
              </PillButton>
            </div>
          </section>
        </div>
        </div>,
        document.body
      )}
    </div>
  );
};
