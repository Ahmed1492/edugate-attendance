import React, { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate, useOutletContext } from "react-router-dom";
import { studentAPI, attendanceAPI } from "../../services/api";
import Swal from "sweetalert2";
import { showToast } from "../../utils/toast";
import { PillButton } from "../admin/editorial/AdminLayout";
import { AttendanceCourseCard, courseKey } from "./ProfessorAttendancePage";

const WEEKS = 14;
const PAGE = 24;
const KICKER = "text-xs font-semibold uppercase tracking-[0.14em] text-ed-muted";

// Score pill against weeks held so far
const rateTone = (p) =>
  p >= 75 ? "bg-ed-success-soft text-ed-success" : p >= 50 ? "bg-ed-warn-soft text-ed-warn" : "bg-ed-danger-soft text-ed-danger";

const initialsOf = (name = "") =>
  name.split(" ").filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

export const StudentAttendance = () => {
  const { group: groupId, coursename: courseName } = useParams();
  const { prof } = useOutletContext() || {};
  const [allStudents, setAllStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortKey, setSortKey] = useState("name");
  const [sortDir, setSortDir] = useState("asc");
  const [search, setSearch] = useState("");
  const [visible, setVisible] = useState(PAGE);
  const [saving, setSaving] = useState({}); // "studentId|week" -> true while saving
  const [status, setStatus] = useState("");
  const navigate = useNavigate();

  const courses = prof?.courses || [];
  const course = courses.find((c) => (c.code === courseName || c.coursename === courseName) && c.group === groupId);
  const title = course?.coursename || courseName;
  const code = course?.code || courseName;

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  };

  const loadStudents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await studentAPI.getByCourseAndGroup(courseName, groupId);
      if (response.success) {
        setAllStudents(response.data);
        console.log(`Found ${response.data.length} students for course ${courseName}, group ${groupId}`);
      } else {
        setError("Failed to load students.");
      }
    } catch (err) {
      console.error("Error loading students:", err);
      setError("Could not connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [courseName, groupId]);

  useEffect(() => { loadStudents(); setVisible(PAGE); setStatus(""); }, [loadStudents]);

  const slotOf = (student) =>
    (student.courses || []).findIndex((c) => (c.coursename === courseName || c.code === courseName) && c.group === groupId);

  const getWeekAttendance = (student) => {
    const idx = slotOf(student);
    if (idx === -1) return new Array(WEEKS).fill(false);
    const raw = student?.studentAttend;
    if (!raw || !Array.isArray(raw) || !raw[idx]) return new Array(WEEKS).fill(false);
    const result = new Array(WEEKS).fill(false);
    for (let i = 0; i < WEEKS; i++) result[i] = raw[idx][i] === true;
    return result;
  };

  const toggleWeek = async (student, weekIndex) => {
    const idx = slotOf(student);
    if (idx === -1) return;

    const weeks = getWeekAttendance(student);
    const newValue = !weeks[weekIndex];
    const key = `${student._id}|${weekIndex}`;
    if (saving[key]) return;
    setSaving((p) => ({ ...p, [key]: true }));

    try {
      await attendanceAPI.update(student._id, idx, weekIndex, newValue);
      setAllStudents((prev) => prev.map((s) => {
        if (s._id !== student._id) return s;
        const newAttend = [...(s.studentAttend || [])];
        newAttend[idx] = newAttend[idx] ? [...newAttend[idx]] : new Array(WEEKS).fill(false);
        newAttend[idx][weekIndex] = newValue;
        return { ...s, studentAttend: newAttend };
      }));
      setStatus(`${student.studentname} marked ${newValue ? "Present" : "Absent"} — Week ${weekIndex + 1}`);

      // Toast alert — top-right, auto-dismiss, no click needed
      showToast(
        `${student.studentname} marked ${newValue ? "Present" : "Absent"} — Week ${weekIndex + 1}`,
        newValue ? "success" : "info",
        { timer: 1800 }
      );
    } catch (error) {
      console.error("Failed to update attendance:", error);
      Swal.fire({ icon: "error", title: "Error", text: "Failed to update attendance" });
    } finally {
      setSaving((p) => { const n = { ...p }; delete n[key]; return n; });
    }
  };

  const goBack = () => navigate(-1);

  const shell = (content) => (
    <div className="editorial prof-theme bg-ed-bg text-ed-ink min-h-full px-[20px] md:px-[40px] pb-14">
      <div className="max-w-[1320px] mx-auto">{content}</div>
    </div>
  );

  // ── Loading ──
  if (loading) return shell(
    <div role="status" className="min-h-[60vh] flex flex-col items-center justify-center gap-[12px]">
      <div className="w-10 h-10 rounded-full border-[3px] border-ed-line border-t-ed-accent animate-spin" aria-hidden="true" />
      <p className="text-sm text-ed-muted">Loading attendance data…</p>
    </div>
  );

  // ── Error ──
  if (error) return shell(
    <div role="alert" className="min-h-[60vh] flex items-center justify-center">
      <div className="bg-ed-paper border border-ed-line rounded-[6px] px-6 py-10 max-w-[420px] w-full text-center">
        <span aria-hidden="true" className="mx-auto w-12 h-12 rounded-full bg-ed-danger-soft text-ed-danger flex items-center justify-center">
          <i className="fa-solid fa-triangle-exclamation" />
        </span>
        <p className="mt-[16px] font-display text-[24px]">Something went wrong</p>
        <p className="mt-1.5 text-sm text-ed-muted">{error}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <PillButton variant="outline" onClick={goBack}>← Go Back</PillButton>
          <PillButton variant="accent" onClick={loadStudents}>Try Again</PillButton>
        </div>
      </div>
    </div>
  );

  // ── Stats ──
  const rows = allStudents.map((s) => {
    const weeks = getWeekAttendance(s);
    return { student: s, weeks, score: weeks.filter(Boolean).length };
  });
  // A week counts as held once anyone in the course was marked present in it
  const held = rows.reduce((h, r) => {
    let last = 0;
    r.weeks.forEach((on, w) => { if (on) last = w + 1; });
    return Math.max(h, last);
  }, 0);
  const totalPresent = rows.reduce((sum, r) => sum + r.score, 0);
  const totalPossible = rows.length * held;
  const overallPct = totalPossible > 0 ? Math.round((totalPresent / totalPossible) * 100) : 0;

  const q = search.trim().toLowerCase();
  const shown = rows
    .filter((r) => !q || r.student.studentname?.toLowerCase().includes(q) || r.student.accountId?.username?.toLowerCase().includes(q))
    .sort((a, b) => {
      if (sortKey === "name") {
        const valA = a.student.studentname?.toLowerCase() || "";
        const valB = b.student.studentname?.toLowerCase() || "";
        return sortDir === "asc" ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return sortDir === "asc" ? a.score - b.score : b.score - a.score;
    });
  const page = shown.slice(0, visible);

  const n = allStudents.length;

  return shell(
    <>
      {/* ── Masthead ── */}
      <section className="pt-10 pb-[22px]">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-2 h-9 px-3.5 -ml-1 rounded-full border border-ed-line bg-transparent text-[13px] font-semibold text-ed-ink cursor-pointer hover:border-ed-ink transition-colors"
        >
          <i className="fa-solid fa-arrow-left text-xs" aria-hidden="true" /> Back
        </button>
        <p className={`${KICKER} mt-[20px]`}>Attendance repositories</p>
        <p className="mt-2 font-display text-[32px] md:text-[44px] leading-[1.05] font-medium tracking-[-0.02em]">
          Pick a subject, then <em className="text-ed-accent">tap the weeks</em>.
        </p>
      </section>

      {/* ── Course strip ── */}
      {courses.length > 1 && (
        <nav aria-label="Courses" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[12px]">
          {courses.map((c) => {
            const on = course && courseKey(c) === courseKey(course);
            return (
              <AttendanceCourseCard
                key={courseKey(c)}
                course={c}
                current={!!on}
                meta={on ? `${n} student${n !== 1 ? "s" : ""} · active` : "Active subject"}
              />
            );
          })}
        </nav>
      )}

      {/* ── Sheet ── */}
      <section aria-label="Attendance sheet" className="mt-[28px] border-t-[1.5px] border-ed-ink pt-[18px]">
        <div className="flex flex-wrap justify-between items-end gap-x-[20px] gap-y-[16px]">
          <div className="min-w-0">
            <p className={KICKER}>
              <span className="font-mono">{code}</span> · Group {groupId} · {n} student{n !== 1 ? "s" : ""}
            </p>
            <h1 className="mt-1.5 font-display text-[28px] md:text-[34px] font-medium tracking-[-0.01em] break-words">{title}</h1>
          </div>
          <dl className="flex flex-wrap gap-x-7 gap-y-[12px]">
            {[
              ["Students", String(n)],
              ["Present", String(totalPresent)],
              ["Attendance", n && held ? `${overallPct}%` : "—"],
            ].map(([l, v]) => (
              <div key={l} className="border-t border-ed-line pt-1.5 min-w-[90px]">
                <dt className="text-xs text-ed-muted">{l}</dt>
                <dd className="mt-0.5 font-display text-[26px]">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {n === 0 ? (
          <div className="mt-[16px] bg-ed-paper border border-ed-line rounded-[6px] py-20 px-6 text-center">
            <p className="font-display text-[26px]">No students enrolled</p>
            <p className="mt-2 text-sm text-ed-muted">No students found for this course and group.</p>
          </div>
        ) : (
          <>
            {/* Toolbar */}
            <div className="flex flex-wrap justify-between items-center gap-[14px] mt-[16px] mb-3.5">
              <div className="flex flex-wrap items-center gap-[14px]">
                <label className="flex items-center gap-2 h-9 w-[240px] max-w-full border-b border-ed-ink text-ed-muted">
                  <i className="fa-solid fa-magnifying-glass text-xs" aria-hidden="true" />
                  <span className="sr-only">Search student</span>
                  <input
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setVisible(PAGE); }}
                    type="text"
                    placeholder="Search student..."
                    className="flex-1 min-w-0 border-0 outline-none bg-transparent text-[13px] text-ed-ink"
                  />
                  {search && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => { setSearch(""); setVisible(PAGE); }}
                      className="border-0 bg-transparent cursor-pointer text-ed-muted hover:text-ed-ink"
                    >
                      <i className="fa-solid fa-xmark text-xs" aria-hidden="true" />
                    </button>
                  )}
                </label>
                {[["name", "Name"], ["score", "Score"]].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={sortKey === key}
                    onClick={() => toggleSort(key)}
                    className={`h-9 px-3.5 rounded-full text-[13px] font-semibold border cursor-pointer transition-colors ${
                      sortKey === key ? "bg-ed-ink text-ed-bg border-ed-ink" : "bg-transparent text-ed-ink border-ed-line hover:border-ed-ink"
                    }`}
                  >
                    {label}{sortKey === key ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                  </button>
                ))}
                <span className="text-[13px] text-ed-muted">
                  {q ? `${shown.length} of ${n} students` : `${n} students`}
                </span>
              </div>
              <span role="status" className="text-[13px] font-medium text-ed-success">{status}</span>
            </div>

            {/* Student cards */}
            {shown.length === 0 ? (
              <div className="bg-ed-paper border border-ed-line rounded-[6px] py-[48px] px-6 text-center">
                <p className="font-display text-[22px]">No student matches “{search}”</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-[12px]">
                {page.map(({ student, weeks, score }) => {
                  const pct = held ? Math.round((score / held) * 100) : 0;
                  return (
                    <article key={student._id} className="bg-ed-paper border border-ed-line rounded-[6px] px-[16px] py-3.5">
                      <div className="flex items-center gap-[12px]">
                        <span aria-hidden="true" className="w-[38px] h-[38px] flex-none rounded-full bg-ed-soft font-display text-[15px] flex items-center justify-center">
                          {initialsOf(student.studentname)}
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="block font-display text-[18px] truncate">{student.studentname}</span>
                          <span className="block font-mono text-xs text-ed-muted truncate">{student.accountId?.username || "—"}</span>
                        </span>
                        <span className="text-right flex-none">
                          <span className="block font-display text-[24px] leading-none">
                            {score}<span className="text-sm text-ed-muted"> / {WEEKS}</span>
                          </span>
                          <span className={`inline-block mt-1 px-2 py-px rounded-full text-xs font-semibold ${held ? rateTone(pct) : "bg-ed-soft text-ed-muted"}`}>
                            {held ? `${pct}% of ${held} held` : "No weeks held"}
                          </span>
                        </span>
                      </div>
                      <div className="mt-[12px] grid grid-cols-7 sm:grid-cols-[repeat(14,minmax(0,1fr))] gap-1 justify-items-center">
                        {weeks.map((on, w) => {
                          const busy = !!saving[`${student._id}|${w}`];
                          const look = on
                            ? "bg-ed-accent text-ed-accent-ink border-ed-accent"
                            : w < held
                            ? "bg-ed-danger-soft text-ed-danger border-ed-danger-soft hover:border-ed-danger"
                            : "bg-ed-paper text-ed-muted border-dashed border-ed-muted hover:border-ed-ink";
                          return (
                            <button
                              key={w}
                              type="button"
                              aria-pressed={on}
                              aria-label={`${student.studentname}, week ${w + 1}: ${on ? "present" : "absent"}`}
                              title={`Week ${w + 1}: ${on ? "present" : w < held ? "absent" : "not held yet"} — click to toggle`}
                              disabled={busy}
                              onClick={() => toggleWeek(student, w)}
                              className={`w-full max-w-[34px] aspect-square rounded-full border text-xs font-semibold cursor-pointer transition-colors disabled:cursor-wait disabled:opacity-60 ${look}`}
                            >
                              {w + 1}
                            </button>
                          );
                        })}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <div className="flex flex-wrap justify-between items-center gap-[12px] mt-3.5 text-xs text-ed-muted">
              <span>Each circle is a week. Teal = present, red = absent, dashed = not held yet. Click to toggle; it saves straight away.</span>
              {shown.length > visible && (
                <PillButton variant="quiet" className="h-9" onClick={() => setVisible((v) => v + PAGE)}>
                  Show more ({shown.length - visible} left)
                </PillButton>
              )}
            </div>
          </>
        )}
      </section>
    </>
  );
};
