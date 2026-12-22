import React, { useEffect, useMemo, useState } from "react";
import { professorAPI } from "../../services/api";
import Swal from "sweetalert2";
import { showToast } from "../../utils/toast";
import { PageMasthead, Figures, Kicker } from "./editorial/AdminLayout";

const PAGE_SIZE = 10;
const GRID = "grid grid-cols-[minmax(220px,1.4fr)_1.4fr_1.6fr_130px_170px] gap-4 items-center px-[22px]";

const SORTS = [
  { key: "name", label: "Name" },
  { key: "date", label: "Date joined" },
];

const formatDate = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

const courseLine = (courses) => {
  if (!Array.isArray(courses) || courses.length === 0) return "No courses yet";
  return courses
    .map((c) => [c.code || c.coursename, c.group].filter(Boolean).join(" · "))
    .filter(Boolean)
    .join(", ") || "No courses yet";
};

export const AdminProfessorStatus = () => {
  const [professors, setProfessors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("name");
  const [sortDir, setSortDir] = useState("asc");
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState({}); // id -> true while its request is in flight

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const fetchProfessors = async () => {
    try {
      setLoading(true);
      const res = await professorAPI.getAll();
      if (res.success) setProfessors(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (prof) => {
    if (pending[prof._id]) return;
    const newStatus = !prof.isActive;
    const setActive = (value) =>
      setProfessors((prev) => prev.map((p) => (p._id === prof._id ? { ...p, isActive: value } : p)));

    // Optimistic: flip immediately, roll back if the request fails
    setActive(newStatus);
    setPending((prev) => ({ ...prev, [prof._id]: true }));
    try {
      await professorAPI.updateStatus(prof._id, newStatus);
      showToast(`Professor marked ${newStatus ? "Active" : "Inactive"}`, newStatus ? "success" : "info");
    } catch (e) {
      setActive(!newStatus);
      Swal.fire({ icon: "error", title: "Error", text: e.message });
    } finally {
      setPending((prev) => {
        const next = { ...prev };
        delete next[prof._id];
        return next;
      });
    }
  };

  useEffect(() => {
    fetchProfessors();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return professors
      .filter((p) => !q || p.name?.toLowerCase().includes(q) || p.accountId?.email?.toLowerCase().includes(q))
      .sort((a, b) => {
        const valA = sortKey === "name" ? a.name?.toLowerCase() || "" : new Date(a.createdAt || 0).getTime();
        const valB = sortKey === "name" ? b.name?.toLowerCase() || "" : new Date(b.createdAt || 0).getTime();
        if (valA < valB) return sortDir === "asc" ? -1 : 1;
        if (valA > valB) return sortDir === "asc" ? 1 : -1;
        return 0;
      });
  }, [professors, search, sortKey, sortDir]);

  // Back to the first page whenever the search or sort changes
  useEffect(() => setPage(1), [search, sortKey, sortDir]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const start = (current - 1) * PAGE_SIZE;
  const pageRows = filtered.slice(start, start + PAGE_SIZE);

  const active = professors.filter((p) => p.isActive).length;
  const inactive = professors.length - active;

  if (loading)
    return (
      <div className="py-32 flex items-center justify-center" role="status">
        <span className="sr-only">Loading professors…</span>
        <div className="w-10 h-10 border-[3px] border-ed-line border-t-ed-accent rounded-full animate-spin" />
      </div>
    );

  return (
    <div className="flex flex-col pb-14">
      <PageMasthead
        kicker="Admin panel · Faculty"
        title={
          <>
            Professor <span className="italic">status</span>
          </>
        }
      >
        <p className="mt-2.5 mb-0 text-[15px] text-ed-muted max-w-[40rem]">
          Active professors can sign in and manage their courses. Switch a professor to Inactive to pause access
          without deleting anything.
        </p>
      </PageMasthead>

      <Figures
        items={[
          { value: professors.length, label: "Professors", sub: "On the faculty roll" },
          { value: active, label: "Active", sub: "Can sign in and teach" },
          { value: inactive, label: "Inactive", sub: "Access paused" },
          { value: filtered.length, label: "Showing", sub: search ? "Matching your search" : "All professors" },
        ]}
      />

      {/* Toolbar: search + sort */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-3">
        <label className="flex items-center gap-2 h-10 border-b-[1.5px] border-ed-ink text-ed-muted w-full sm:w-auto">
          <i className="fa-solid fa-magnifying-glass text-sm" aria-hidden="true" />
          <span className="sr-only">Search professors</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            type="text"
            placeholder="Search by name or email…"
            className="w-full sm:w-[280px] bg-transparent border-0 outline-none text-sm text-ed-ink placeholder:text-ed-muted"
          />
        </label>
        <div role="group" aria-label="Sort" className="flex flex-wrap items-center gap-1.5">
          <Kicker className="mr-1.5">Sort</Kicker>
          {SORTS.map(({ key, label }) => {
            const on = sortKey === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={on}
                onClick={() => toggleSort(key)}
                aria-label={
                  on ? `Sort by ${label}, ${sortDir === "asc" ? "ascending" : "descending"}` : `Sort by ${label}`
                }
                className={`h-[38px] px-4 rounded-full text-[13px] font-semibold cursor-pointer transition-colors border ${
                  on
                    ? "bg-ed-ink text-ed-bg border-ed-ink"
                    : "bg-transparent text-ed-ink border-ed-line hover:border-ed-ink"
                }`}
              >
                {label}
                {on && <span aria-hidden="true">{sortDir === "asc" ? " ↑" : " ↓"}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Ledger */}
      <div className="bg-ed-paper border border-ed-line rounded-md overflow-x-auto">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-ed-muted">
            <i className="fa-solid fa-user-slash text-4xl" aria-hidden="true" />
            <p className="m-0 text-sm font-medium">No professors found</p>
          </div>
        ) : (
          <div role="table" aria-label="Professors" className="min-w-[900px]">
            <div role="rowgroup">
              <div
                role="row"
                className={`${GRID} py-3.5 border-b-[1.5px] border-ed-ink text-[11px] font-semibold uppercase tracking-[0.12em] text-ed-muted`}
              >
                <div role="columnheader">Professor</div>
                <div role="columnheader">Email</div>
                <div role="columnheader">Assigned courses</div>
                <div role="columnheader">Joined</div>
                <div role="columnheader" className="text-right">
                  Status
                </div>
              </div>
            </div>
            <div role="rowgroup">
              {pageRows.map((prof, i) => {
                const on = !!prof.isActive;
                const busy = !!pending[prof._id];
                return (
                  <div
                    role="row"
                    key={prof._id || i}
                    className={`${GRID} py-3 border-b border-ed-soft last:border-b-0`}
                  >
                    <div role="cell" className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-9 h-9 rounded-full bg-ed-soft border border-ed-line font-display text-base text-ed-ink flex items-center justify-center flex-none"
                        aria-hidden="true"
                      >
                        {prof.name?.replace(/^Dr\.?\s+/i, "")?.[0]?.toUpperCase() || "?"}
                      </span>
                      <span
                        className={`font-display text-lg font-medium truncate ${on ? "text-ed-ink" : "text-ed-muted"}`}
                      >
                        {prof.name}
                      </span>
                    </div>
                    <div role="cell" className="text-sm text-ed-muted truncate">
                      {prof.accountId?.email || "—"}
                    </div>
                    <div role="cell" className="text-[13px] text-ed-muted">
                      {courseLine(prof.courses)}
                    </div>
                    <div role="cell" className="text-[13px] text-ed-muted">
                      {formatDate(prof.createdAt)}
                    </div>
                    <div role="cell" className="flex justify-end">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={on}
                        aria-label={`${prof.name || "Professor"} status, ${on ? "active" : "inactive"}`}
                        aria-busy={busy}
                        disabled={busy}
                        onClick={() => toggleStatus(prof)}
                        className="flex items-center gap-2.5 h-[38px] pl-3.5 pr-1.5 rounded-full border border-ed-line bg-ed-paper cursor-pointer transition-all hover:border-ed-ink disabled:cursor-wait disabled:opacity-60 disabled:hover:border-ed-line"
                      >
                        <span
                          className={`w-[58px] text-left text-[13px] font-semibold ${on ? "text-ed-success" : "text-ed-muted"}`}
                        >
                          {on ? "Active" : "Inactive"}
                        </span>
                        <span
                          className={`relative w-[46px] h-[26px] rounded-full transition-colors ${on ? "bg-ed-success" : "bg-ed-line"}`}
                          aria-hidden="true"
                        >
                          <span
                            className={`absolute top-[3px] w-5 h-5 rounded-full bg-ed-paper transition-all ${on ? "left-[23px]" : "left-[3px]"}`}
                          />
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {filtered.length > PAGE_SIZE && (
        <Pagination
          page={current}
          pageCount={pageCount}
          from={start + 1}
          to={start + pageRows.length}
          total={filtered.length}
          onChange={setPage}
        />
      )}
    </div>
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
  <nav aria-label="Pages" className="flex flex-wrap items-center justify-between gap-4 pt-6">
    <p className="m-0 text-[13px] text-ed-muted">
      Showing <span className="font-semibold text-ed-ink">{from}–{to}</span> of {total} professors
    </p>
    <div className="flex flex-wrap items-center gap-1.5">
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
          <span key={p} className="w-6 text-center text-ed-faint" aria-hidden="true">
            …
          </span>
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
