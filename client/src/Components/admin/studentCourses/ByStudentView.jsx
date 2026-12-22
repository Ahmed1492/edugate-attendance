import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ChipButton,
  Pagination,
  SearchField,
  accountIdOf,
  emailOf,
  fmtDate,
  initialOf,
} from "./shared";

const PAGE_SIZE = 10;

const SORTS = [
  { key: "name", label: "Name" },
  { key: "date", label: "Date" },
];

const COLS = "grid grid-cols-[minmax(240px,1.2fr)_2.4fr_70px_210px] gap-[18px] px-[22px]";

/** Student ledger: one row per student with course chips, Assign and Remove. */
export const ByStudentView = ({ students, onAssign, onRemove }) => {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sortKey, setSortKey] = useState("name");
  const [sortDir, setSortDir] = useState("asc");
  const [page, setPage] = useState(1);

  const counts = useMemo(() => {
    const enrolled = students.filter((s) => s.courses?.length > 0).length;
    return { all: students.length, in: enrolled, none: students.length - enrolled };
  }, [students]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students
      .filter((s) => {
        const n = s.courses?.length || 0;
        return filter === "all" || (filter === "in" ? n > 0 : n === 0);
      })
      .filter((s) => !q || s.studentname?.toLowerCase().includes(q) || emailOf(s).toLowerCase().includes(q))
      .sort((a, b) => {
        let valA;
        let valB;
        if (sortKey === "name") {
          valA = a.studentname?.toLowerCase() || "";
          valB = b.studentname?.toLowerCase() || "";
        } else {
          valA = new Date(a.createdAt || 0);
          valB = new Date(b.createdAt || 0);
        }
        if (valA < valB) return sortDir === "asc" ? -1 : 1;
        if (valA > valB) return sortDir === "asc" ? 1 : -1;
        return 0;
      });
  }, [students, search, filter, sortKey, sortDir]);

  useEffect(() => setPage(1), [search, filter, sortKey, sortDir]);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const start = (current - 1) * PAGE_SIZE;
  const pageRows = rows.slice(start, start + PAGE_SIZE);

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const FILTERS = [
    { key: "all", label: "All", n: counts.all },
    { key: "in", label: "Enrolled", n: counts.in },
    { key: "none", label: "Not enrolled", n: counts.none },
  ];

  return (
    <>
      <div className="flex flex-wrap gap-4 items-end justify-between mb-2">
        <div className="flex flex-wrap gap-[22px]" role="group" aria-label="Filter students">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={`bg-transparent border-0 border-b-2 pb-1.5 px-0 text-sm font-semibold cursor-pointer ${
                filter === f.key ? "text-ed-accent border-ed-accent" : "text-ed-muted border-transparent hover:text-ed-ink"
              }`}
            >
              {f.label} · {f.n}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-5 items-end">
          <div role="group" aria-label="Sort" className="flex items-center gap-1 pb-0.5">
            <span className="text-[13px] text-ed-muted mr-1">Sort</span>
            {SORTS.map((s) => {
              const on = sortKey === s.key;
              return (
                <ChipButton
                  key={s.key}
                  on={on}
                  onClick={() => toggleSort(s.key)}
                  aria-label={on ? `Sort by ${s.label}, ${sortDir === "asc" ? "ascending" : "descending"}` : `Sort by ${s.label}`}
                  className="px-3.5 inline-flex items-center gap-1.5"
                >
                  {s.label}
                  {on && <i className={`fa-solid fa-arrow-${sortDir === "asc" ? "up" : "down"} text-[10px]`} aria-hidden="true" />}
                </ChipButton>
              );
            })}
          </div>
          <SearchField
            label="Search students"
            value={search}
            onChange={setSearch}
            placeholder="Search by name or email…"
            className="w-full sm:w-[16rem]"
          />
        </div>
      </div>

      <div className="bg-ed-paper border border-ed-line rounded-md overflow-x-auto mt-3">
        <div className="min-w-[960px]">
          <div
            className={`${COLS} py-3.5 border-b-[1.5px] border-ed-ink text-[11px] font-semibold tracking-[0.12em] uppercase text-ed-muted`}
            aria-hidden="true"
          >
            <div>Student</div>
            <div>Enrolled courses · group</div>
            <div className="text-center">Total</div>
            <div className="text-right">Actions</div>
          </div>
          {pageRows.length === 0 ? (
            <div className="py-20 text-center">
              <p className="m-0 font-display text-2xl text-ed-ink">No students found.</p>
              <p className="m-0 mt-2 text-sm text-ed-muted">Try another name, or show everyone.</p>
            </div>
          ) : (
            <ul className="list-none m-0 p-0">
              {pageRows.map((std, i) => {
                const n = std.courses?.length || 0;
                const accId = accountIdOf(std);
                const joined = fmtDate(std.createdAt);
                return (
                  <li key={std._id || i} className={`${COLS} items-center py-[13px] border-b border-ed-line last:border-b-0 min-h-[46px]`}>
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-9 h-9 flex-none rounded-full bg-ed-soft border border-ed-line font-display text-base text-ed-ink flex items-center justify-center"
                        aria-hidden="true"
                      >
                        {initialOf(std.studentname)}
                      </span>
                      <div className="min-w-0">
                        {accId ? (
                          <Link
                            to={`/admin/profile/${accId}`}
                            className="block font-display text-lg font-medium text-ed-ink no-underline hover:text-ed-accent truncate"
                          >
                            {std.studentname}
                          </Link>
                        ) : (
                          <span className="block font-display text-lg font-medium text-ed-ink truncate">{std.studentname}</span>
                        )}
                        <span className="block text-xs text-ed-muted truncate">
                          {emailOf(std) || "—"}
                          {joined && <> · joined {joined}</>}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {n > 0 ? (
                        std.courses.map((c, ci) => (
                          <span
                            key={`${c.code}-${ci}`}
                            title={c.code}
                            className="inline-flex items-center gap-1.5 h-7 px-[11px] rounded-full bg-ed-soft border border-ed-line text-xs font-medium text-ed-ink"
                          >
                            {c.coursename}
                            <span className="text-ed-muted">· {c.group}</span>
                          </span>
                        ))
                      ) : (
                        <span className="font-display italic text-[15px] text-ed-muted">No courses assigned</span>
                      )}
                    </div>
                    <div className={`text-center font-display text-[22px] ${n ? "text-ed-ink" : "text-ed-muted"}`}>{n}</div>
                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => onAssign(std)}
                        aria-label={`Assign a course to ${std.studentname}`}
                        className="h-9 px-3.5 rounded-full border border-ed-ink bg-ed-ink text-ed-bg text-[13px] font-semibold cursor-pointer hover:opacity-90"
                      >
                        + Assign
                      </button>
                      {n > 0 && (
                        <button
                          type="button"
                          onClick={() => onRemove(std)}
                          aria-label={`Remove a course from ${std.studentname}`}
                          className="h-9 px-3.5 rounded-full border border-ed-line bg-ed-paper text-ed-danger text-[13px] font-semibold cursor-pointer hover:border-ed-danger"
                        >
                          − Remove
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {rows.length > PAGE_SIZE && (
        <Pagination
          page={current}
          pageCount={pageCount}
          from={start + 1}
          to={start + pageRows.length}
          total={rows.length}
          noun="students"
          onChange={setPage}
        />
      )}
    </>
  );
};
