import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { studentAccountAPI, studentAPI } from "../../services/api";
import { Kicker, PillButton } from "./editorial/AdminLayout";

const PAGE_SIZE = 8;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const SORTS = [
  { key: "name", asc: "Name A–Z", desc: "Name Z–A" },
  { key: "date", asc: "Oldest", desc: "Newest" },
];

const toDate = (v) => {
  const d = v ? new Date(v) : null;
  return d && !Number.isNaN(d.getTime()) ? d : null;
};
const longDate = (v) => {
  const d = toDate(v);
  return d ? `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` : "—";
};
const shortDate = (v) => {
  const d = toDate(v);
  return d ? `${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}` : "";
};
const initial = (name) => name?.trim()?.[0]?.toUpperCase() || "?";
const idOf = (ref) => (ref && typeof ref === "object" ? ref._id : ref);

// ── Index (left) ───────────────────────────────────────────────────────────
const AccountRow = ({ acc, selected, onPick }) => (
  <button
    type="button"
    onClick={onPick}
    aria-pressed={selected}
    className={`w-full text-left border-0 px-[22px] py-[11px] flex items-center gap-3 cursor-pointer transition-colors ${
      selected ? "bg-ed-soft" : "bg-transparent hover:bg-ed-soft"
    }`}
  >
    <span className="w-[38px] h-[38px] flex-none rounded-full bg-ed-soft border border-ed-line flex items-center justify-center font-display text-base text-ed-ink">
      {initial(acc.name)}
    </span>
    <span className="flex-1 min-w-0">
      <span className={`block truncate font-display text-lg ${selected ? "text-ed-accent" : "text-ed-ink"}`}>
        {acc.name || "Unnamed"}
      </span>
      <span className="block truncate text-xs font-mono text-ed-muted">@{acc.username}</span>
    </span>
    <span className="text-xs text-ed-muted flex-none">{shortDate(acc.createdAt)}</span>
  </button>
);

// ── Dossier (right) ────────────────────────────────────────────────────────
const Fact = ({ label, children, mono }) => (
  <div className="py-3 border-b border-ed-soft min-w-0">
    <dt className="text-xs font-semibold text-ed-muted">{label}</dt>
    <dd className={`mt-1.5 mb-0 ml-0 text-base text-ed-ink break-words ${mono ? "font-mono" : ""}`}>{children}</dd>
  </div>
);

const Dossier = ({ acc, student, coursesState, asking, deleting, onAsk, onCancel, onConfirm, onView }) => {
  const courses = student?.courses || [];
  const groups = [...new Set(courses.map((c) => c.group).filter(Boolean))];
  const coursesKnown = coursesState === "ready";

  return (
    <div className="flex flex-col gap-[26px] lg:sticky lg:top-6">
      <div className="flex flex-wrap justify-between items-start gap-4">
        <div className="flex items-center gap-[18px] min-w-0">
          <span className="w-[76px] h-[76px] flex-none rounded-full bg-ed-soft border border-ed-line flex items-center justify-center font-display text-[32px] text-ed-ink">
            {initial(acc.name)}
          </span>
          <div className="min-w-0">
            <Kicker>Student account · joined {longDate(acc.createdAt)}</Kicker>
            <h2 className="mt-1.5 mb-0 font-display text-[2.1rem] md:text-[2.75rem] leading-[1.05] font-medium tracking-[-0.02em] text-ed-ink break-words">
              {acc.name || "Unnamed"}
            </h2>
          </div>
        </div>
        <PillButton className="h-10 px-4 text-[13px]" onClick={onView}>
          View profile <span aria-hidden="true">→</span>
        </PillButton>
      </div>

      <section aria-labelledby="dossier-login" className="border-t-[1.5px] border-ed-ink pt-[18px]">
        <h3 id="dossier-login" className="m-0 mb-4 !font-sans text-xs !font-semibold uppercase !tracking-[0.14em] text-ed-muted">
          Login account
        </h3>
        <dl className="m-0 grid grid-cols-1 sm:grid-cols-2 gap-x-7">
          <Fact label="Full name">{acc.name || "—"}</Fact>
          <Fact label="Username" mono>{acc.username || "—"}</Fact>
          <Fact label="Email">{acc.email || "—"}</Fact>
          <Fact label="Phone">{acc.phoneNumber || "—"}</Fact>
          <Fact label="Account created">{longDate(acc.createdAt)}</Fact>
          <Fact label="Last updated">{longDate(acc.updatedAt)}</Fact>
        </dl>
      </section>

      <section aria-labelledby="dossier-courses">
        <h3 id="dossier-courses" className="sr-only">Enrolment</h3>
        <div className="grid grid-cols-2 border-y border-ed-line">
          <div className="py-4 pr-4">
            <div className="font-display text-[34px] leading-tight font-medium text-ed-ink">
              {coursesKnown ? courses.length : "—"}
            </div>
            <div className="text-[13px] text-ed-muted">Enrolled courses</div>
          </div>
          <div className="p-4">
            <div className="font-display text-[34px] leading-tight font-medium text-ed-ink">
              {coursesKnown && groups.length ? groups.join(", ") : "—"}
            </div>
            <div className="text-[13px] text-ed-muted">{groups.length > 1 ? "Groups" : "Group"}</div>
          </div>
        </div>
        {coursesState === "loading" && <p className="mt-3 mb-0 text-[13px] text-ed-muted">Loading courses…</p>}
        {coursesState === "error" && (
          <p className="mt-3 mb-0 text-[13px] text-ed-muted">Course data couldn't be loaded.</p>
        )}
        {coursesKnown && courses.length > 0 && (
          <ul className="list-none m-0 mt-4 p-0 flex flex-wrap gap-2" aria-label="Courses">
            {courses.map((c, i) => (
              <li
                key={`${c.code}-${c.group}-${i}`}
                className="px-3 py-1.5 rounded-full border border-ed-line bg-ed-bg text-[13px] text-ed-ink"
              >
                <span className="font-semibold">{c.code}</span>
                <span className="text-ed-muted"> · {c.coursename} · {c.group}</span>
              </li>
            ))}
          </ul>
        )}
        {coursesKnown && courses.length === 0 && (
          <p className="mt-3 mb-0 text-[13px] text-ed-muted">Not enrolled in any course yet.</p>
        )}
      </section>

      <section className="flex flex-wrap gap-3 justify-between items-center">
        <p className="m-0 text-[13px] text-ed-muted max-w-[420px]">
          Deleting removes the login for <strong className="text-ed-ink break-all">{acc.email}</strong>. This cannot be
          undone.
        </p>
        {asking ? (
          <div role="alertdialog" aria-label="Confirm delete" className="flex flex-wrap gap-2 items-center">
            <span className="text-sm font-semibold text-ed-danger">Delete this account?</span>
            <PillButton onClick={onCancel} disabled={deleting}>
              Cancel
            </PillButton>
            <PillButton variant="danger" onClick={onConfirm} disabled={deleting} autoFocus>
              {deleting ? "Deleting…" : "Yes, delete"}
            </PillButton>
          </div>
        ) : (
          <button
            type="button"
            onClick={onAsk}
            className="h-11 px-5 rounded-full border border-ed-line bg-transparent text-ed-danger text-sm font-semibold cursor-pointer inline-flex items-center gap-2 transition-all hover:border-ed-danger hover:bg-ed-danger-soft"
          >
            <i className="fa-solid fa-user-xmark text-xs" aria-hidden="true" />
            Delete account
          </button>
        )}
      </section>
    </div>
  );
};

// ── Page ───────────────────────────────────────────────────────────────────
export const AdminStudentAccount = () => {
  const navigate = useNavigate();
  const dossierRef = useRef(null);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [coursesState, setCoursesState] = useState("loading"); // loading | ready | error
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("name");
  const [sortDir, setSortDir] = useState("asc");
  const [page, setPage] = useState(1);
  const [selId, setSelId] = useState(null);
  const [asking, setAsking] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchAccounts = async () => {
    try {
      const res = await studentAccountAPI.getAll();
      if (res.success) setAccounts(res.data || []);
    } catch (e) {
      console.error(e);
      Swal.fire({ icon: "error", title: "Error", text: "Failed to load student accounts" });
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const res = await studentAPI.getAll();
      if (!res.success) throw new Error(res.message || "Failed to load students");
      setStudents(res.data || []);
      setCoursesState("ready");
    } catch (e) {
      console.error(e);
      setCoursesState("error");
    }
  };

  useEffect(() => {
    fetchAccounts();
    fetchStudents();
  }, []);

  const studentByAccount = useMemo(() => {
    const map = new Map();
    students.forEach((s) => {
      const id = idOf(s.accountId);
      if (id) map.set(String(id), s);
    });
    return map;
  }, [students]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accounts
      .filter(
        (a) =>
          !q ||
          a.name?.toLowerCase().includes(q) ||
          a.email?.toLowerCase().includes(q) ||
          a.username?.toLowerCase().includes(q),
      )
      .sort((a, b) => {
        const valA = sortKey === "name" ? a.name?.toLowerCase() || "" : toDate(a.createdAt)?.getTime() || 0;
        const valB = sortKey === "name" ? b.name?.toLowerCase() || "" : toDate(b.createdAt)?.getTime() || 0;
        if (valA < valB) return sortDir === "asc" ? -1 : 1;
        if (valA > valB) return sortDir === "asc" ? 1 : -1;
        return 0;
      });
  }, [accounts, search, sortKey, sortDir]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const start = (current - 1) * PAGE_SIZE;
  const pageRows = filtered.slice(start, start + PAGE_SIZE);

  // Back to the first page whenever the search or sort changes
  useEffect(() => setPage(1), [search, sortKey, sortDir]);

  // Keep the selection valid: fall back to the first visible account
  const selected = filtered.find((a) => a._id === selId) || pageRows[0] || null;
  const selectedId = selected?._id;

  // A different account closes any open delete confirmation
  useEffect(() => setAsking(false), [selectedId]);

  const pickSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir(key === "date" ? "desc" : "asc");
    }
  };

  const pick = (acc) => {
    setSelId(acc._id);
    // When the two parts are stacked, bring the dossier into view
    if (window.matchMedia?.("(max-width: 1023px)").matches) {
      dossierRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const goPage = (p) => {
    setPage(p);
    const first = filtered[(p - 1) * PAGE_SIZE];
    if (first) setSelId(first._id);
  };

  const confirmDelete = async () => {
    if (!selected) return;
    setDeleting(true);
    try {
      await studentAccountAPI.delete(selected._id);
      setAsking(false);
      setAccounts((list) => list.filter((a) => a._id !== selected._id));
      setSelId(null);
      fetchAccounts();
      Swal.fire({ icon: "success", title: "Account deleted", showConfirmButton: false, timer: 1200 });
    } catch (e) {
      Swal.fire({ icon: "error", title: "Error", text: e.message });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="pt-7 pb-14">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(320px,430px)_minmax(0,1fr)] bg-ed-paper border border-ed-line rounded-md overflow-hidden">
        {/* Index */}
        <section
          aria-label="Student accounts"
          className="min-w-0 flex flex-col border-b lg:border-b-0 lg:border-r border-ed-line"
        >
          <div className="px-[22px] pt-6 pb-3.5 flex flex-col gap-3 border-b-[1.5px] border-ed-ink">
            <div className="flex justify-between items-baseline gap-3">
              <h1 className="m-0 font-display text-[2rem] font-medium text-ed-ink">Students</h1>
              <span className="text-[13px] text-ed-muted" aria-live="polite">
                {loading
                  ? "Loading…"
                  : search.trim()
                    ? `${filtered.length} of ${accounts.length} accounts`
                    : `${accounts.length} ${accounts.length === 1 ? "account" : "accounts"}`}
              </span>
            </div>
            <label className="flex items-center gap-2 h-10 border-b border-ed-line text-ed-muted focus-within:border-ed-ink">
              <i className="fa-solid fa-magnifying-glass text-[13px]" aria-hidden="true" />
              <span className="sr-only">Search student accounts</span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email or username…"
                className="flex-1 min-w-0 border-0 outline-none bg-transparent text-sm text-ed-ink placeholder:text-ed-muted"
              />
            </label>
            <div role="group" aria-label="Sort" className="flex flex-wrap items-center gap-[18px] text-[13px] font-semibold">
              <span className="text-ed-muted font-medium">Sort</span>
              {SORTS.map((s) => {
                const on = sortKey === s.key;
                const label = on ? s[sortDir] : s.key === "date" ? s.desc : s.asc;
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => pickSort(s.key)}
                    aria-pressed={on}
                    title={on ? "Click again to reverse" : undefined}
                    className={`bg-transparent border-0 border-b-2 px-0 pt-0 pb-1 text-[13px] font-semibold cursor-pointer transition-colors ${
                      on ? "text-ed-accent border-ed-accent" : "text-ed-muted border-transparent hover:text-ed-ink"
                    }`}
                  >
                    {label}
                    {on && (
                      <i
                        className={`fa-solid fa-arrow-${sortDir === "asc" ? "up" : "down"} text-[10px] ml-1.5`}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col py-1.5">
            {loading ? (
              Array.from({ length: PAGE_SIZE }).map((_, i) => (
                <div key={i} className="px-[22px] py-[11px] flex items-center gap-3" aria-hidden="true">
                  <span className="w-[38px] h-[38px] rounded-full bg-ed-soft animate-pulse" />
                  <span className="flex-1 h-9 rounded bg-ed-soft animate-pulse" />
                </div>
              ))
            ) : pageRows.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16 px-6 text-center text-ed-muted">
                <i className="fa-solid fa-user-slash text-3xl" aria-hidden="true" />
                <p className="m-0 text-sm font-medium">
                  {search.trim() ? `No accounts match “${search.trim()}”` : "No student accounts yet"}
                </p>
              </div>
            ) : (
              pageRows.map((acc) => (
                <AccountRow key={acc._id} acc={acc} selected={acc._id === selectedId} onPick={() => pick(acc)} />
              ))
            )}
          </div>

          {!loading && filtered.length > 0 && (
            <nav
              aria-label="Student account pages"
              className="mt-auto flex justify-between items-center gap-3 px-[22px] py-3 border-t border-ed-line text-[13px] text-ed-muted"
            >
              <span>
                <span className="font-semibold text-ed-ink">
                  {start + 1}–{start + pageRows.length}
                </span>{" "}
                of {filtered.length}
              </span>
              <span className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Previous page"
                  disabled={current === 1}
                  onClick={() => goPage(current - 1)}
                  className="w-9 h-9 rounded-full border border-ed-line bg-transparent text-ed-ink cursor-pointer hover:border-ed-ink transition-all disabled:opacity-40 disabled:cursor-default disabled:hover:border-ed-line"
                >
                  ←
                </button>
                <span className="px-1.5 tabular-nums">
                  {current} / {pageCount}
                </span>
                <button
                  type="button"
                  aria-label="Next page"
                  disabled={current === pageCount}
                  onClick={() => goPage(current + 1)}
                  className="w-9 h-9 rounded-full border border-ed-line bg-transparent text-ed-ink cursor-pointer hover:border-ed-ink transition-all disabled:opacity-40 disabled:cursor-default disabled:hover:border-ed-line"
                >
                  →
                </button>
              </span>
            </nav>
          )}
        </section>

        {/* Dossier */}
        <section
          ref={dossierRef}
          aria-label="Selected account"
          className="min-w-0 px-5 py-7 md:px-10 md:pt-[30px] md:pb-9 scroll-mt-6"
        >
          {loading ? (
            <div className="flex flex-col gap-5" aria-hidden="true">
              <div className="flex items-center gap-[18px]">
                <span className="w-[76px] h-[76px] rounded-full bg-ed-soft animate-pulse" />
                <span className="flex-1 max-w-[360px] h-12 rounded bg-ed-soft animate-pulse" />
              </div>
              <div className="h-48 rounded bg-ed-soft animate-pulse" />
            </div>
          ) : selected ? (
            <Dossier
              acc={selected}
              student={studentByAccount.get(String(selected._id))}
              coursesState={coursesState}
              asking={asking}
              deleting={deleting}
              onAsk={() => setAsking(true)}
              onCancel={() => setAsking(false)}
              onConfirm={confirmDelete}
              onView={() => navigate(`/admin/profile/${selected._id}`)}
            />
          ) : (
            <div className="h-full min-h-[240px] flex flex-col items-center justify-center gap-2 text-center text-ed-muted">
              <Kicker>Dossier</Kicker>
              <p className="m-0 text-sm">Select an account to see its details.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
