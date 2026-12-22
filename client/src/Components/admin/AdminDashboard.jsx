import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Swal from "sweetalert2";
import authService from "../../services/authService";
import { Kicker, PillButton } from "./editorial/AdminLayout";
import {
  courseAPI,
  groupAPI,
  professorAPI,
  studentAPI,
} from "../../services/api";
import { AssignCourseModal, RemoveCourseModal } from "../professor/ProfessorCourseModal";
import { UserAccountModal } from "./UserAccountModal";
import { GroupsModal } from "./GroupsModal";

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
};

const todayLabel = () =>
  new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const PAGE_SIZE = 8;
const STICKY_TOP = 24; // px from the top of the window while sticky

const listOf = (res) => (res?.success && Array.isArray(res.data) ? res.data : []);

// ── Small building blocks ──────────────────────────────────────────────────
const LineInput = ({ label, id, ...props }) => (
  <label htmlFor={id} className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-ed-muted">
    {label}
    <input
      id={id}
      className="h-11 bg-transparent border-0 border-b-[1.5px] border-ed-ink text-base normal-case tracking-normal text-ed-ink placeholder:text-ed-faint outline-none focus:border-ed-accent"
      {...props}
    />
  </label>
);

// ── Faculty list ───────────────────────────────────────────────────────────
const Faculty = ({ professors, loading, onAssign, onRemoveCourse, onRemoveProf }) => {
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("name");

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return professors
      .filter((p) => !q || p.name?.toLowerCase().includes(q))
      .sort((a, b) =>
        sortKey === "name"
          ? (a.name || "").localeCompare(b.name || "")
          : new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
      );
  }, [professors, search, sortKey]);

  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const start = (current - 1) * PAGE_SIZE;
  const pageRows = rows.slice(start, start + PAGE_SIZE);

  // Back to the first page whenever the search or sort changes
  useEffect(() => setPage(1), [search, sortKey]);

  // Stick to the top while scrolling, but only when the whole card fits in the
  // window (otherwise its bottom, with the pagination, could never be reached)
  // and only when it sits beside the sidebar (wide screens).
  const sectionRef = useRef(null);
  const [canStick, setCanStick] = useState(false);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const check = () =>
      setCanStick(window.innerWidth >= 1024 && el.offsetHeight + STICKY_TOP * 2 <= window.innerHeight);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    window.addEventListener("resize", check);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", check);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="flex-[3_1_560px] min-w-0 self-start"
      style={canStick ? { position: "sticky", top: STICKY_TOP } : undefined}
    >
      <div className="flex flex-wrap items-end justify-between gap-4 mb-2">
        <h2 className="m-0 font-display text-[1.9rem] font-medium text-ed-ink">The faculty</h2>
        <div className="flex flex-wrap items-end gap-4">
          <label className="flex items-center gap-2 border-b-[1.5px] border-ed-ink h-10 text-ed-muted">
            <i className="fa-solid fa-magnifying-glass text-xs" aria-hidden="true" />
            <span className="sr-only">Search professor</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search professor…"
              className="w-44 bg-transparent border-0 outline-none text-sm text-ed-ink placeholder:text-ed-faint"
            />
          </label>
          <div className="flex gap-4 text-[13px] font-semibold" role="group" aria-label="Sort professors">
            {[
              { key: "name", label: "A–Z" },
              { key: "date", label: "Newest" },
            ].map((s) => (
              <button
                key={s.key}
                type="button"
                aria-pressed={sortKey === s.key}
                onClick={() => setSortKey(s.key)}
                className={`pb-1 bg-transparent border-0 border-b-2 cursor-pointer ${
                  sortKey === s.key ? "text-ed-accent border-ed-accent" : "text-ed-muted border-transparent"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading && professors.length === 0 ? (
        <p className="py-10 text-sm text-ed-muted">Loading the faculty…</p>
      ) : rows.length === 0 ? (
        <p className="py-10 text-sm text-ed-muted">No professors found.</p>
      ) : (
        pageRows.map((prof, idx) => {
          const i = start + idx;
          const courses = prof.courses || [];
          return (
            <article
              key={prof._id || i}
              className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] gap-4 items-center py-[1.1rem] border-b border-ed-line"
            >
              <span className="font-display text-[1.35rem] text-ed-faint">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <p className="m-0 font-display text-[1.3rem] font-medium text-ed-ink">{prof.name}</p>
                <p className="m-0 mt-1 text-[13px] text-ed-muted">
                  {courses.length > 0
                    ? courses.map((c) => `${c.coursename} (${c.group})`).join(" · ")
                    : "No courses assigned yet"}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onAssign(prof)}
                  className="h-9 px-4 rounded-full border border-ed-line bg-ed-paper text-[13px] font-semibold text-ed-ink cursor-pointer hover:border-ed-ink transition-all"
                >
                  Assign
                </button>
                {courses.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => onRemoveCourse(prof)}
                    aria-label={`Remove a course from ${prof.name}`}
                    title="Remove course"
                    className="w-9 h-9 rounded-full border border-ed-line bg-ed-paper text-ed-danger cursor-pointer hover:border-ed-danger transition-all"
                  >
                    <i className="fa-solid fa-minus text-xs" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onRemoveProf(prof)}
                    aria-label={`Remove ${prof.name}`}
                    title="Remove professor"
                    className="w-9 h-9 rounded-full border border-ed-line bg-ed-paper text-ed-danger cursor-pointer hover:border-ed-danger transition-all"
                  >
                    <i className="fa-solid fa-xmark text-xs" aria-hidden="true" />
                  </button>
                )}
              </div>
            </article>
          );
        })
      )}

      {rows.length > PAGE_SIZE && (
        <Pagination
          page={current}
          pageCount={pageCount}
          from={start + 1}
          to={start + pageRows.length}
          total={rows.length}
          onChange={setPage}
        />
      )}
    </section>
  );
};

// ── Pagination ─────────────────────────────────────────────────────────────
const pageList = (page, count) => {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const set = new Set([1, count, page - 1, page, page + 1]);
  const pages = [...set].filter((p) => p >= 1 && p <= count).sort((a, b) => a - b);
  const out = [];
  pages.forEach((p, k) => {
    if (k > 0 && p - pages[k - 1] > 1) out.push(`gap-${p}`);
    out.push(p);
  });
  return out;
};

const Pagination = ({ page, pageCount, from, to, total, onChange }) => (
  <nav aria-label="Professors pages" className="flex flex-wrap items-center justify-between gap-4 pt-6">
    <p className="m-0 text-[13px] text-ed-muted">
      Showing <span className="font-semibold text-ed-ink">{from}–{to}</span> of {total} professors
    </p>
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        className="h-10 px-4 rounded-full border border-ed-line bg-ed-paper text-[13px] font-semibold text-ed-ink cursor-pointer hover:border-ed-ink transition-all disabled:opacity-40 disabled:cursor-default disabled:hover:border-ed-line"
      >
        ← Previous
      </button>
      {pageList(page, pageCount).map((p) =>
        typeof p === "string" ? (
          <span key={p} className="w-6 text-center text-ed-faint" aria-hidden="true">…</span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-current={p === page ? "page" : undefined}
            aria-label={`Page ${p}`}
            className={`w-10 h-10 rounded-full font-display text-base cursor-pointer transition-all border ${
              p === page
                ? "bg-ed-ink text-ed-bg border-ed-ink"
                : "bg-transparent text-ed-ink border-transparent hover:border-ed-line"
            }`}
          >
            {p}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page === pageCount}
        className="h-10 px-4 rounded-full border border-ed-line bg-ed-paper text-[13px] font-semibold text-ed-ink cursor-pointer hover:border-ed-ink transition-all disabled:opacity-40 disabled:cursor-default disabled:hover:border-ed-line"
      >
        Next →
      </button>
    </div>
  </nav>
);

// ── New subject form ───────────────────────────────────────────────────────
const NewSubject = ({ onAdded }) => {
  const [form, setForm] = useState({ courseName: "", code: "", groups: "" });
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.courseName.trim() || !form.code.trim()) {
      Swal.fire({ icon: "warning", title: "Required", text: "Fill course name and code" });
      return;
    }
    const groups = [...new Set(form.groups.split(",").map((g) => g.trim()).filter(Boolean))];
    try {
      setSaving(true);
      await courseAPI.create({
        code: form.code.toUpperCase().trim(),
        courseName: form.courseName.trim(),
        groups,
      });
      setForm({ courseName: "", code: "", groups: "" });
      Swal.fire({ icon: "success", title: "Course Added!", showConfirmButton: false, timer: 1200 });
      onAdded();
    } catch (err) {
      Swal.fire({ icon: "error", title: "Error", text: err.message || "Failed" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="bg-ed-paper border border-ed-line rounded p-6">
      <h2 className="m-0 mb-1 font-display text-2xl font-medium text-ed-ink">New subject</h2>
      <p className="m-0 mb-5 text-sm text-ed-muted">Add a course to the catalogue and open its groups.</p>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <LineInput id="ed-course-name" label="Course name" placeholder="e.g. Computer Science" value={form.courseName} onChange={set("courseName")} disabled={saving} />
        <div className="grid grid-cols-2 gap-4">
          <LineInput id="ed-course-code" label="Code" placeholder="CSC101" value={form.code} onChange={set("code")} disabled={saving} />
          <LineInput id="ed-course-groups" label="Groups" placeholder="G1, G2" value={form.groups} onChange={set("groups")} disabled={saving} />
        </div>
        <PillButton type="submit" variant="accent" className="mt-1 w-full" disabled={saving}>
          {saving ? "Adding…" : "Add to catalogue"}
        </PillButton>
      </form>
    </section>
  );
};

// ── Catalogue ──────────────────────────────────────────────────────────────
const Catalogue = ({ courses, assignedCodes, onDelete }) => {
  const [search, setSearch] = useState("");
  const q = search.trim().toLowerCase();
  const rows = courses.filter(
    (c) => !q || c.courseName?.toLowerCase().includes(q) || c.code?.toLowerCase().includes(q),
  );

  return (
    <section className="bg-ed-paper border border-ed-line rounded overflow-hidden">
      <div className="flex flex-wrap items-end justify-between gap-3 px-6 pt-6 pb-4 border-b-[1.5px] border-ed-ink">
        <div>
          <h2 className="m-0 font-display text-2xl font-medium text-ed-ink">
            Catalogue <span className="text-base text-ed-muted">({courses.length})</span>
          </h2>
          <p className="m-0 mt-1 text-[13px] text-ed-muted">Every subject and the groups it is open to.</p>
        </div>
        <label className="flex items-center gap-2 border-b border-ed-line h-9 text-ed-muted">
          <i className="fa-solid fa-magnifying-glass text-[11px]" aria-hidden="true" />
          <span className="sr-only">Search subjects</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search…"
            className="w-28 bg-transparent border-0 outline-none text-sm text-ed-ink placeholder:text-ed-faint"
          />
        </label>
      </div>
      <div className="ed-scroll max-h-[26rem] overflow-y-auto px-6 pb-2">
        {rows.length === 0 ? (
          <p className="py-6 text-sm text-ed-muted">No subjects found.</p>
        ) : (
          rows.map((c) => (
            <div key={c._id || c.code} className="flex items-center justify-between gap-3 py-3 border-b border-dashed border-ed-line last:border-b-0">
              <div className="min-w-0">
                <p className="m-0 text-[15px] text-ed-ink truncate">{c.courseName}</p>
                <p className="m-0 text-[13px] text-ed-muted">
                  {c.code}
                  {c.groups?.length ? ` · ${c.groups.join(", ")}` : ""}
                  {!assignedCodes.has(c.code) && <span className="ml-2 font-semibold text-ed-accent">needs a professor</span>}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onDelete(c)}
                aria-label={`Delete ${c.courseName}`}
                title="Delete subject"
                className="w-8 h-8 flex-none rounded-full border border-ed-line bg-transparent text-ed-muted cursor-pointer hover:text-ed-danger hover:border-ed-danger transition-all"
              >
                <i className="fa-solid fa-trash-can text-[11px]" aria-hidden="true" />
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
};

// ── Page ───────────────────────────────────────────────────────────────────
export const AdminDashboard = () => {
  const currentUser = authService.getCurrentUser();
  const adminName = currentUser?.name || "Admin";

  const [professors, setProfessors] = useState([]);
  const [courses, setCourses] = useState([]);
  const [studentCount, setStudentCount] = useState(null);
  const [groupCount, setGroupCount] = useState(null);
  const [loading, setLoading] = useState(true);

  const [showGroups, setShowGroups] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const [assignTarget, setAssignTarget] = useState(null);
  const [removeTarget, setRemoveTarget] = useState(null);

  const fetchProfessors = useCallback(async () => {
    try {
      const res = await professorAPI.getAll();
      setProfessors(listOf(res).filter((p) => p.isActive));
    } catch {
      Swal.fire({ icon: "error", title: "Error", text: "Failed to load professors" });
    }
  }, []);

  const fetchCourses = useCallback(async () => {
    try {
      setCourses(listOf(await courseAPI.getAll()));
    } catch (e) {
      console.error(e);
    }
  }, []);

  const fetchCounts = useCallback(async () => {
    const [students, groups] = await Promise.allSettled([studentAPI.getAll(), groupAPI.getAll()]);
    if (students.status === "fulfilled") setStudentCount(listOf(students.value).length);
    if (groups.status === "fulfilled") setGroupCount(listOf(groups.value).length);
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await Promise.all([fetchProfessors(), fetchCourses(), fetchCounts()]);
      setLoading(false);
    })();
  }, [fetchProfessors, fetchCourses, fetchCounts]);

  const assignedCodes = useMemo(
    () => new Set(professors.flatMap((p) => (p.courses || []).map((c) => c.code))),
    [professors],
  );
  const openSubjects = courses.filter((c) => !assignedCodes.has(c.code)).length;
  const teaching = professors.filter((p) => p.courses?.length > 0).length;

  const removeEmptyProf = async (prof) => {
    const r = await Swal.fire({
      title: "Remove Professor?",
      text: `Remove ${prof.name}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#9a3412",
      confirmButtonText: "Remove",
    });
    if (!r.isConfirmed) return;
    try {
      await professorAPI.updateStatus(prof._id, false);
      fetchProfessors();
    } catch {
      Swal.fire({ icon: "error", title: "Error", text: "Failed" });
    }
  };

  const deleteCourse = async (course) => {
    const r = await Swal.fire({
      title: "Delete Course?",
      text: `Remove "${course.courseName}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#9a3412",
      confirmButtonText: "Delete",
    });
    if (!r.isConfirmed) return;
    try {
      await courseAPI.delete(course.code);
      fetchCourses();
    } catch (e) {
      Swal.fire({ icon: "error", title: "Error", text: e.message });
    }
  };

  const fmt = (n) => (n == null ? "—" : n.toLocaleString());
  const stats = [
    { value: fmt(professors.length), label: "Professors", sub: `${teaching} teaching this term` },
    { value: fmt(studentCount), label: "Students", sub: "Enrolled accounts" },
    { value: fmt(courses.length), label: "Subjects", sub: `${courses.length - openSubjects} assigned, ${openSubjects} open` },
    { value: fmt(groupCount), label: "Groups", sub: "Manage from the button above" },
  ];

  return (
    <>
      {showGroups && <GroupsModal onClose={() => setShowGroups(false)} />}
      {showAccount && (
        <UserAccountModal onClose={() => setShowAccount(false)} onAccountAdded={() => { fetchProfessors(); fetchCounts(); }} />
      )}
      {assignTarget && (
        <AssignCourseModal professor={assignTarget} onClose={() => setAssignTarget(null)} onDone={fetchProfessors} />
      )}
      {removeTarget && (
        <RemoveCourseModal professor={removeTarget} onClose={() => setRemoveTarget(null)} onDone={fetchProfessors} />
      )}


        {/* Masthead */}
        <section className="flex flex-wrap items-end justify-between gap-8 pt-11 pb-8">
          <div className="max-w-[46rem]">
            <Kicker>{todayLabel()}</Kicker>
            <h1 className="mt-3 mb-0 font-display text-4xl md:text-[3.75rem] leading-[1.04] font-medium tracking-[-0.02em]">
              {greeting()}, {adminName}.{" "}
              {loading ? null : openSubjects > 0 ? (
                <>
                  <span className="italic text-ed-accent">
                    {openSubjects} {openSubjects === 1 ? "subject" : "subjects"}
                  </span>{" "}
                  still {openSubjects === 1 ? "needs" : "need"} a professor.
                </>
              ) : (
                <>
                  Every subject <span className="italic text-ed-accent">has a professor</span>.
                </>
              )}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <PillButton variant="solid" onClick={() => setShowAccount(true)}>
              Create account
            </PillButton>
            <PillButton onClick={() => setShowGroups(true)}>Manage groups</PillButton>
          </div>
        </section>

        {/* Figures */}
        <section aria-label="Summary" className="grid grid-cols-2 lg:grid-cols-4 border-y border-ed-line">
          {stats.map((s) => (
            <div key={s.label} className="py-6 pr-6 flex flex-col gap-1">
              <span className="font-display text-5xl font-medium tracking-[-0.02em]">{s.value}</span>
              <span className="text-sm font-semibold">{s.label}</span>
              <span className="text-[13px] text-ed-muted">{s.sub}</span>
            </div>
          ))}
        </section>

        {/* Body */}
        <div className="flex flex-wrap gap-12 pt-9 pb-14">
          <Faculty
            professors={professors}
            loading={loading}
            onAssign={setAssignTarget}
            onRemoveCourse={setRemoveTarget}
            onRemoveProf={removeEmptyProf}
          />
          <aside className="flex-[2_1_340px] min-w-0 flex flex-col gap-7">
            <NewSubject onAdded={fetchCourses} />
            <Catalogue courses={courses} assignedCodes={assignedCodes} onDelete={deleteCourse} />
          </aside>
        </div>
    </>
  );
};
