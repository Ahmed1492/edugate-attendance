import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { studentAPI, studentAccountAPI } from "../../services/api";
import { Kicker, PageMasthead, PillButton } from "./editorial/AdminLayout";

const PAGE_STEP = 10; // rows shown at first, and added by "Load more"
const STICKY_TOP = 24; // px from the top of the window while sticky

const EMPTY_FORM = {
  name: "",
  username: "",
  email: "",
  phoneNumber: "",
  password: "",
};

const accountIdOf = (std) =>
  typeof std.accountId === "object" ? std.accountId?._id : std.accountId;

// ── Intake desk: the always-open Add-student form ──────────────────────────
const UnderlineField = ({ id, label, className = "", inputClassName = "", ...props }) => (
  <label htmlFor={id} className={`flex flex-col gap-1.5 text-xs font-semibold text-ed-muted ${className}`}>
    {label}
    <input
      id={id}
      className={`h-10 min-w-0 p-0 bg-transparent border-0 border-b-[1.5px] border-ed-ink text-base text-ed-ink placeholder:text-ed-faint outline-none focus:border-ed-accent disabled:opacity-60 ${inputClassName}`}
      {...props}
    />
  </label>
);

const IntakeDesk = ({ onAdded }) => {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const update = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (Object.values(form).some((v) => !v)) {
      Swal.fire({
        title: "Incomplete",
        text: "All fields are required",
        icon: "warning",
      });
      return;
    }
    try {
      setLoading(true);
      await studentAccountAPI.create(form);
      await Swal.fire({
        icon: "success",
        title: "Student added",
        showConfirmButton: false,
        timer: 1200,
      });
      setForm(EMPTY_FORM);
      if (onAdded) onAdded();
    } catch (err) {
      Swal.fire({ icon: "error", title: "Error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Kicker>Intake</Kicker>
      <h2 className="mt-2 mb-1 font-display text-[2rem] font-medium tracking-[-0.01em] text-ed-ink">Add student</h2>
      <p className="m-0 mb-5 pb-4 border-b-[1.5px] border-ed-ink text-[13px] text-ed-muted">
        Create a new student account.
      </p>
      <div className="flex flex-col gap-[18px]">
        <UnderlineField id="add-std-name" name="name" label="Full name" placeholder="Full name"
          value={form.name} onChange={update} disabled={loading} autoComplete="off" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-[18px]">
          <UnderlineField id="add-std-username" name="username" label="Username" placeholder="username"
            value={form.username} onChange={update} disabled={loading} autoComplete="off"
            inputClassName="font-mono text-[15px]" />
          <UnderlineField id="add-std-phone" name="phoneNumber" label="Phone" placeholder="01XXXXXXXXX"
            value={form.phoneNumber} onChange={update} disabled={loading} inputMode="tel"
            inputClassName="text-[15px]" />
        </div>
        <UnderlineField id="add-std-email" name="email" label="Email" type="email" placeholder="email@example.com"
          value={form.email} onChange={update} disabled={loading} autoComplete="off" />
        <UnderlineField id="add-std-password" name="password" label="Password" type="password" placeholder="••••••••"
          value={form.password} onChange={update} disabled={loading} autoComplete="new-password" />
      </div>
      <PillButton type="submit" variant="accent" disabled={loading} className="w-full h-12 mt-6">
        {loading ? (
          <span className="w-4 h-4 border-2 border-ed-accent-ink border-t-transparent rounded-full animate-spin" aria-hidden="true" />
        ) : (
          <i className="fa-solid fa-plus text-xs" aria-hidden="true" />
        )}
        {loading ? "Adding…" : "Add student"}
      </PillButton>
      <p className="mt-3 mb-0 text-xs text-ed-muted text-center">All fields are required.</p>
    </form>
  );
};

// ── Inline delete confirmation, shown right under its row ──────────────────
const ConfirmBar = ({ student, deleting, onCancel, onConfirm }) => (
  <div
    role="alertdialog"
    aria-label={`Confirm delete ${student.studentname || "student"}`}
    className="flex flex-wrap items-center justify-between gap-4 px-[22px] py-4 bg-ed-warn-soft border-b border-ed-line"
  >
    <div>
      <div className="font-display text-xl font-medium text-ed-ink">Delete {student.studentname}?</div>
      <div className="mt-0.5 text-[13px] text-ed-warn">
        This permanently deletes the student and all associated data.
      </div>
    </div>
    <div className="flex gap-2">
      <PillButton variant="outline" className="h-10 px-[18px] text-[13px]" onClick={onCancel} disabled={deleting} autoFocus>
        Cancel
      </PillButton>
      <PillButton variant="danger" className="h-10 px-[18px] text-[13px]" onClick={onConfirm} disabled={deleting}>
        {deleting ? "Deleting…" : "Delete"}
      </PillButton>
    </div>
  </div>
);

const SORTS = [
  { key: "name", label: "Name" },
  { key: "date", label: "Date" },
];

export const AdminStudentList = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [sortKey, setSortKey] = useState("name");
  const [sortDir, setSortDir] = useState("asc");
  const [visible, setVisible] = useState(PAGE_STEP);
  const navigate = useNavigate();

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const fetchStudents = async ({ quiet = false } = {}) => {
    try {
      if (!quiet) setLoading(true);
      const res = await studentAPI.getAll();
      if (res.success) setStudents(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      setDeleting(true);
      await studentAccountAPI.delete(
        toDelete.accountId?._id || toDelete.accountId,
      );
      setToDelete(null);
      fetchStudents({ quiet: true });
      Swal.fire({
        icon: "success",
        title: "Student deleted",
        showConfirmButton: false,
        timer: 1200,
      });
    } catch (e) {
      Swal.fire({ icon: "error", title: "Error", text: e.message });
    } finally {
      setDeleting(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students
      .filter(
        (s) =>
          !q ||
          s.studentname?.toLowerCase().includes(q) ||
          s.accountId?.email?.toLowerCase().includes(q),
      )
      .sort((a, b) => {
        const valA = sortKey === "name" ? a.studentname?.toLowerCase() || "" : new Date(a.createdAt || 0);
        const valB = sortKey === "name" ? b.studentname?.toLowerCase() || "" : new Date(b.createdAt || 0);
        if (valA < valB) return sortDir === "asc" ? -1 : 1;
        if (valA > valB) return sortDir === "asc" ? 1 : -1;
        return 0;
      });
  }, [students, search, sortKey, sortDir]);

  // Back to the first batch whenever the search or sort changes
  useEffect(() => setVisible(PAGE_STEP), [search, sortKey, sortDir]);

  const shown = filtered.slice(0, visible);
  const remaining = filtered.length - shown.length;

  // The intake desk sticks to the top while scrolling, but only beside the
  // roster (wide screens) and only when the whole form fits in the window.
  const deskRef = useRef(null);
  const [canStick, setCanStick] = useState(false);
  useEffect(() => {
    const el = deskRef.current;
    if (!el) return undefined;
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
  }, [loading]);

  const openProfile = (std) => {
    const accountId = accountIdOf(std);
    if (accountId) navigate(`/admin/profile/${accountId}`);
  };

  if (loading)
    return (
      <div className="py-32 flex items-center justify-center" role="status" aria-label="Loading students">
        <div className="w-10 h-10 border-[3px] border-ed-line border-t-ed-accent rounded-full animate-spin" />
      </div>
    );

  return (
    <div className="flex flex-col pb-14">
      <PageMasthead
        kicker="Admin panel · Students"
        title={
          <>
            The roll, <span className="italic">and the desk</span>
          </>
        }
        actions={
          <p className="m-0 max-w-[380px] text-sm leading-relaxed text-ed-muted">
            Every registered student on the left. Enrol a new one on the right — all five fields are required.
          </p>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_400px] gap-8 items-start">
        {/* ── Roster ── */}
        <section aria-label="Registered students" className="min-w-0 bg-ed-paper border border-ed-line rounded-md">
          <div className="flex flex-wrap items-end justify-between gap-4 px-[22px] pt-[18px] pb-3.5 border-b-[1.5px] border-ed-ink">
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-[2.1rem] font-medium leading-none text-ed-ink">{filtered.length}</span>
              <span className="text-[13px] font-semibold text-ed-muted">
                {search.trim() ? `of ${students.length} students` : "students"}
              </span>
            </div>
            <div className="flex flex-wrap items-end gap-3.5">
              <div role="group" aria-label="Sort students" className="flex gap-1 p-[3px] bg-ed-soft rounded-full">
                {SORTS.map(({ key, label }) => {
                  const active = sortKey === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleSort(key)}
                      aria-label={
                        active
                          ? `Sort by ${label.toLowerCase()}, ${sortDir === "asc" ? "ascending" : "descending"}`
                          : `Sort by ${label.toLowerCase()}`
                      }
                      className={`h-[34px] px-3.5 rounded-full border-0 text-xs font-semibold cursor-pointer transition-all ${
                        active ? "bg-ed-paper text-ed-ink" : "bg-transparent text-ed-muted hover:text-ed-ink"
                      }`}
                    >
                      {label}
                      {active && <span aria-hidden="true">{sortDir === "asc" ? " ↑" : " ↓"}</span>}
                    </button>
                  );
                })}
              </div>
              <label className="flex items-center gap-2 h-10 border-b-[1.5px] border-ed-ink text-ed-muted">
                <i className="fa-solid fa-magnifying-glass text-xs" aria-hidden="true" />
                <span className="sr-only">Search students by name or email</span>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Name or email…"
                  className="w-[190px] max-w-full bg-transparent border-0 outline-none text-sm text-ed-ink placeholder:text-ed-faint"
                />
              </label>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-3 text-ed-muted">
              <i className="fa-solid fa-users-viewfinder text-4xl text-ed-faint" aria-hidden="true" />
              <p className="m-0 text-sm font-medium">
                {students.length === 0 ? "No students registered yet" : "No students found"}
              </p>
            </div>
          ) : (
            <ul className="list-none m-0 p-0">
              {shown.map((std, i) => {
                const pending = toDelete && toDelete._id === std._id;
                return (
                  <li key={std._id || i}>
                    <div
                      className={`grid grid-cols-[minmax(0,1fr)_auto] xl:grid-cols-[minmax(180px,1.3fr)_minmax(0,1.5fr)_120px_84px] gap-x-3.5 gap-y-1 items-center px-[22px] py-[11px] border-b border-ed-soft ${
                        pending ? "bg-ed-warn-soft" : ""
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-9 h-9 rounded-full bg-ed-soft border border-ed-line font-display text-base text-ed-ink flex items-center justify-center flex-none"
                          aria-hidden="true"
                        >
                          {std.studentname?.[0]?.toUpperCase() || "?"}
                        </span>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => openProfile(std)}
                            className="block max-w-full truncate p-0 border-0 bg-transparent text-left font-display text-lg font-medium text-ed-ink hover:text-ed-accent cursor-pointer"
                          >
                            {std.studentname || "Unnamed student"}
                          </button>
                          <span className="block text-xs font-mono text-ed-muted">
                            ID: {std._id?.slice(-8).toUpperCase()}
                          </span>
                          {/* Contact details under the name on narrower screens */}
                          <span className="xl:hidden block text-[13px] text-ed-muted truncate">
                            {std.accountId?.email || "—"}
                            {std.accountId?.phoneNumber ? ` · ${std.accountId.phoneNumber}` : ""}
                          </span>
                        </div>
                      </div>
                      <div className="hidden xl:block text-sm text-ed-ink truncate">
                        {std.accountId?.email || "—"}
                      </div>
                      <div className="hidden xl:block text-sm text-ed-muted">
                        {std.accountId?.phoneNumber || "—"}
                      </div>
                      <div className="flex gap-1.5 justify-end">
                        <button
                          type="button"
                          onClick={() => openProfile(std)}
                          aria-label={`View profile of ${std.studentname || "student"}`}
                          title="View profile"
                          className="w-9 h-9 rounded-full border border-ed-line bg-ed-paper text-ed-ink hover:border-ed-ink inline-flex items-center justify-center cursor-pointer transition-all"
                        >
                          <i className="fa-solid fa-eye text-[13px]" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setToDelete(std)}
                          aria-label={`Delete ${std.studentname || "student"}`}
                          aria-expanded={!!pending}
                          title="Delete"
                          className="w-9 h-9 rounded-full border border-ed-line bg-ed-paper text-ed-danger hover:border-ed-danger inline-flex items-center justify-center cursor-pointer transition-all"
                        >
                          <i className="fa-solid fa-trash-can text-[13px]" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    {pending && (
                      <ConfirmBar
                        student={std}
                        deleting={deleting}
                        onCancel={() => setToDelete(null)}
                        onConfirm={confirmDelete}
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {filtered.length > 0 && (
            <div className="flex flex-wrap justify-between items-center gap-3 px-[22px] py-3.5 text-[13px] text-ed-muted">
              <span>
                Showing {shown.length} of {filtered.length}
              </span>
              {remaining > 0 && (
                <PillButton
                  variant="quiet"
                  className="h-[38px] px-[18px] text-[13px]"
                  onClick={() => setVisible((v) => v + PAGE_STEP)}
                >
                  Load more ({Math.min(PAGE_STEP, remaining)})
                </PillButton>
              )}
            </div>
          )}
        </section>

        {/* ── Intake desk ── */}
        <aside
          ref={deskRef}
          aria-label="Add student"
          className="self-start bg-ed-paper border border-ed-line rounded-md px-[26px] pt-6 pb-[26px]"
          style={canStick ? { position: "sticky", top: STICKY_TOP } : undefined}
        >
          <IntakeDesk onAdded={() => fetchStudents({ quiet: true })} />
        </aside>
      </div>
    </div>
  );
};
