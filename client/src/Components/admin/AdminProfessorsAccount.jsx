import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { adminProfAccountAPI } from "../../services/api";
import { Kicker, PillButton } from "./editorial/AdminLayout";
import { UserAccountModal } from "./UserAccountModal";
import { DialogShell, DialogNote, Spinner } from "./editorial/Dialog";

const PAGE_STEP = 12; // cards shown at first, and added by "Show more"

const ROLE_FILTERS = [
  { key: "all", label: "Everyone" },
  { key: "Doctor", label: "Professors" },
  { key: "Admin", label: "Admins" },
];

const SORTS = [
  { key: "name", label: "A–Z" },
  { key: "date", label: "Newest" },
];

const roleLabel = (role) => (role === "Doctor" ? "Professor" : role);
const initialOf = (name = "") => name.replace(/^Dr\.?\s*/i, "").trim()[0]?.toUpperCase() || "?";

// ── Delete confirmation ────────────────────────────────────────────────────
const DeleteModal = ({ account, deleting, onCancel, onConfirm }) => (
  <DialogShell
    id="dlg-delete-account"
    kicker="Accounts"
    danger
    title="Delete account"
    name={account.name}
    onClose={onCancel}
    busy={deleting}
    width="max-w-[30rem]"
    footer={
      <>
        <PillButton variant="quiet" onClick={onCancel} disabled={deleting}>
          Cancel
        </PillButton>
        <PillButton variant="danger" onClick={onConfirm} disabled={deleting}>
          {deleting && <Spinner />}
          {deleting ? "Deleting…" : "Delete"}
        </PillButton>
      </>
    }
  >
    <DialogNote tone="danger">
      This permanently deletes the {roleLabel(account.role).toLowerCase()} account
      {account.email ? (
        <>
          {" "}<span className="font-semibold">{account.email}</span>
        </>
      ) : null}
      . They will no longer be able to sign in. This can't be undone.
    </DialogNote>
  </DialogShell>
);

// ── One person card ────────────────────────────────────────────────────────
const PersonCard = ({ acc, onDelete }) => {
  const isAdmin = acc.role === "Admin";
  return (
    <article className="bg-ed-paper border border-ed-line rounded-md p-[22px] flex flex-col gap-4">
      <div className="flex justify-between items-start gap-2.5">
        <span
          className="w-14 h-14 rounded-full bg-ed-soft border border-ed-line font-display text-2xl text-ed-ink flex items-center justify-center"
          aria-hidden="true"
        >
          {initialOf(acc.name)}
        </span>
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
            isAdmin ? "bg-ed-warn-soft text-ed-warn" : "bg-ed-soft text-ed-ink"
          }`}
        >
          {roleLabel(acc.role)}
        </span>
      </div>

      <div className="min-w-0">
        <Link
          to={`/admin/profile/${acc._id}`}
          className="font-display text-[1.375rem] leading-tight font-medium text-ed-ink no-underline hover:text-ed-accent break-words"
        >
          {acc.name}
        </Link>
        {acc.username && (
          <p className="m-0 mt-1 text-[13px] text-ed-muted font-mono truncate">@{acc.username}</p>
        )}
      </div>

      <dl className="m-0 grid grid-cols-[56px_minmax(0,1fr)] gap-x-2.5 gap-y-1.5 text-[13px] border-t border-dashed border-ed-line pt-3.5">
        <dt className="text-ed-muted">Email</dt>
        <dd className="m-0 truncate text-ed-ink" title={acc.email}>{acc.email || "—"}</dd>
        <dt className="text-ed-muted">Phone</dt>
        <dd className={`m-0 ${acc.phoneNumber ? "text-ed-ink" : "text-ed-muted italic"}`}>
          {acc.phoneNumber || "Not added"}
        </dd>
      </dl>

      <div className="flex gap-2 mt-auto">
        <Link
          to={`/admin/profile/${acc._id}`}
          className="flex-1 h-[38px] rounded-full border border-ed-ink text-ed-ink text-[13px] font-semibold flex items-center justify-center no-underline hover:bg-ed-soft transition-colors"
        >
          View profile
        </Link>
        <button
          type="button"
          onClick={() => onDelete(acc)}
          aria-label={`Delete ${acc.name}`}
          title="Delete account"
          className="w-[38px] h-[38px] rounded-full border border-ed-line bg-transparent text-ed-danger cursor-pointer hover:border-ed-danger transition-colors"
        >
          <i className="fa-solid fa-trash-can text-[13px]" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
};

// ── Page ───────────────────────────────────────────────────────────────────
export const AdminProfessorsAccount = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [sortKey, setSortKey] = useState("name");
  const [visible, setVisible] = useState(PAGE_STEP);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [showCreate, setShowCreate] = useState(false);

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const res = await adminProfAccountAPI.getAll();
      if (res.success) setAccounts(res.data);
    } catch (e) {
      console.error(e);
      Swal.fire({ icon: "error", title: "Error", text: "Failed to load accounts" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  // Start again from the first cards whenever the view changes
  useEffect(() => setVisible(PAGE_STEP), [search, roleFilter, sortKey]);

  const confirmDelete = async () => {
    try {
      setDeleting(true);
      await adminProfAccountAPI.delete(toDelete._id);
      setToDelete(null);
      fetchAccounts();
      Swal.fire({ icon: "success", title: "Account deleted", showConfirmButton: false, timer: 1200 });
    } catch (e) {
      Swal.fire({ icon: "error", title: "Error", text: e.message });
    } finally {
      setDeleting(false);
    }
  };

  const counts = useMemo(
    () => ({
      all: accounts.length,
      Doctor: accounts.filter((a) => a.role === "Doctor").length,
      Admin: accounts.filter((a) => a.role === "Admin").length,
    }),
    [accounts],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accounts
      .filter((a) => roleFilter === "all" || a.role === roleFilter)
      .filter(
        (a) =>
          !q ||
          a.name?.toLowerCase().includes(q) ||
          a.email?.toLowerCase().includes(q) ||
          a.username?.toLowerCase().includes(q) ||
          roleLabel(a.role)?.toLowerCase().includes(q),
      )
      .sort((a, b) =>
        sortKey === "name"
          ? (a.name || "").localeCompare(b.name || "")
          : new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
      );
  }, [accounts, search, roleFilter, sortKey]);

  const shown = filtered.slice(0, visible);
  const remaining = filtered.length - shown.length;

  return (
    <div className="flex flex-col pb-14">
      {toDelete && (
        <DeleteModal
          account={toDelete}
          deleting={deleting}
          onCancel={() => setToDelete(null)}
          onConfirm={confirmDelete}
        />
      )}
      {showCreate && (
        <UserAccountModal onClose={() => setShowCreate(false)} onAccountAdded={fetchAccounts} />
      )}

      {/* Masthead */}
      <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-10 items-end pt-11 pb-8 border-b border-ed-line">
        <div>
          <Kicker>
            The directory · {counts.all} {counts.all === 1 ? "person" : "people"}
          </Kicker>
          <h1 className="mt-3 mb-0 font-display text-4xl md:text-[3.75rem] leading-[1.02] font-medium tracking-[-0.02em] text-ed-ink">
            Who runs and teaches <span className="italic text-ed-accent">Edugate</span>.
          </h1>
        </div>

        <div className="flex flex-col gap-3.5">
          <label className="flex items-center gap-2.5 h-12 border-b-[1.5px] border-ed-ink text-ed-muted">
            <i className="fa-solid fa-magnifying-glass text-sm" aria-hidden="true" />
            <span className="sr-only">Search the directory</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              type="text"
              placeholder="Search by name, email or role…"
              className="flex-1 bg-transparent border-0 outline-none text-[17px] text-ed-ink placeholder:text-ed-faint"
            />
          </label>
          <div className="flex flex-wrap gap-2 items-center">
            {ROLE_FILTERS.map((f) => {
              const on = roleFilter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setRoleFilter(f.key)}
                  className={`h-9 px-3.5 rounded-full text-[13px] font-semibold cursor-pointer transition-colors border ${
                    on ? "bg-ed-ink text-ed-bg border-ed-ink" : "bg-transparent text-ed-ink border-ed-line hover:border-ed-ink"
                  }`}
                >
                  {f.label} <span className={on ? "opacity-75" : "text-ed-muted"}>{counts[f.key]}</span>
                </button>
              );
            })}
            <span className="flex-1" />
            <PillButton variant="solid" className="h-10 px-[18px] text-[13px]" onClick={() => setShowCreate(true)}>
              <i className="fa-solid fa-plus text-xs" aria-hidden="true" /> New account
            </PillButton>
          </div>
        </div>
      </section>

      {/* Result line + sort */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-6">
        <p className="m-0 text-[13px] text-ed-muted">
          {loading ? "Loading accounts…" : (
            <>
              <span className="font-semibold text-ed-ink">{filtered.length}</span>{" "}
              {filtered.length === 1 ? "account" : "accounts"}
              {search && <> matching “{search}”</>}
            </>
          )}
        </p>
        <div className="flex gap-4 text-[13px] font-semibold" role="group" aria-label="Sort accounts">
          {SORTS.map((s) => (
            <button
              key={s.key}
              type="button"
              aria-pressed={sortKey === s.key}
              onClick={() => setSortKey(s.key)}
              className={`pb-1 bg-transparent border-0 border-b-2 cursor-pointer ${
                sortKey === s.key ? "text-ed-accent border-ed-accent" : "text-ed-muted border-transparent hover:text-ed-ink"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cards */}
      {loading ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-[18px] pt-5" aria-hidden="true">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-[260px] rounded-md border border-ed-line bg-ed-paper animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-24 text-center">
          <p className="m-0 font-display text-2xl text-ed-ink">No one matches.</p>
          <p className="m-0 mt-2 text-sm text-ed-muted">Try another name, or show everyone.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-[18px] pt-5">
            {shown.map((acc, i) => (
              <PersonCard key={acc._id || i} acc={acc} onDelete={setToDelete} />
            ))}
          </div>
          {remaining > 0 && (
            <div className="flex justify-center pt-8">
              <PillButton variant="quiet" className="h-[46px] px-[26px]" onClick={() => setVisible((v) => v + PAGE_STEP)}>
                Show {Math.min(PAGE_STEP, remaining)} more
                <span className="text-ed-muted font-medium">· {remaining} left</span>
              </PillButton>
            </div>
          )}
        </>
      )}
    </div>
  );
};
