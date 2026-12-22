import React from "react";

// ── Small helpers shared by the Student courses views ─────────────────────
export const initialOf = (name = "") => name.trim()[0]?.toUpperCase() || "?";

export const accountIdOf = (std) =>
  typeof std?.accountId === "object" ? std.accountId?._id : std?.accountId;

export const emailOf = (std) => std?.accountId?.email || "";

export const fmtDate = (d) => {
  if (!d) return "";
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

/** Level of a course from the first digit of its code ("CS305" → "3"), or null. */
export const levelOf = (code = "") => code.match(/\d/)?.[0] || null;

// ── Pagination (same look as the dashboard's) ──────────────────────────────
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

const edgeBtn =
  "h-10 px-4 rounded-full border border-ed-line bg-ed-paper text-[13px] font-semibold text-ed-ink cursor-pointer hover:border-ed-ink transition-all disabled:opacity-40 disabled:cursor-default disabled:hover:border-ed-line";

export const Pagination = ({ page, pageCount, from, to, total, noun, onChange }) => (
  <nav aria-label={`${noun} pages`} className="flex flex-wrap items-center justify-between gap-4 pt-6">
    <p className="m-0 text-[13px] text-ed-muted">
      Showing <span className="font-semibold text-ed-ink">{from}–{to}</span> of {total} {noun}
    </p>
    <div className="flex flex-wrap items-center gap-1.5">
      <button type="button" onClick={() => onChange(page - 1)} disabled={page === 1} className={edgeBtn}>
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
      <button type="button" onClick={() => onChange(page + 1)} disabled={page === pageCount} className={edgeBtn}>
        Next →
      </button>
    </div>
  </nav>
);

/** Pill toggle used for filters, sorts and chips. */
export const ChipButton = ({ on, className = "", ...props }) => (
  <button
    type="button"
    aria-pressed={on}
    className={`h-9 px-4 rounded-full text-[13px] font-semibold cursor-pointer transition-colors border ${
      on ? "bg-ed-ink text-ed-bg border-ed-ink" : "bg-transparent text-ed-ink border-ed-line hover:border-ed-ink"
    } ${className}`}
    {...props}
  />
);

/** Underlined search field (label is visually hidden). */
export const SearchField = ({ label, value, onChange, placeholder, className = "" }) => (
  <label className={`flex items-center gap-2 h-10 border-b-[1.5px] border-ed-ink text-ed-muted ${className}`}>
    <i className="fa-solid fa-magnifying-glass text-sm" aria-hidden="true" />
    <span className="sr-only">{label}</span>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm text-ed-ink placeholder:text-ed-muted"
    />
  </label>
);
