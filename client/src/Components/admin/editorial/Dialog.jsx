import React, { useEffect } from "react";
import { Kicker } from "./AdminLayout";

/*
 * Editorial dialog kit, shared by every admin popup form (and the professor
 * course popups). The look comes from the theme variables, so it follows the
 * admin (warm) or professor (teal) variant of whatever `.editorial` wraps it.
 *
 * Note: avoid Tailwind spacing steps 3/4/5 here — a Bootstrap stylesheet in the
 * app overrides them with !important. Arbitrary px values are used instead.
 */

/** Modal frame: kicker, serif title, "prep name" line, round close, footer. */
export const DialogShell = ({
  id,
  kicker,
  danger,
  title,
  prep,
  name,
  subtitle,
  onClose,
  busy,
  children,
  footer,
  width = "max-w-[34rem]",
  as: Body = "div",
  onSubmit,
}) => {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, busy]);

  return (
    <div
      className="fixed inset-0 z-[10000] flex justify-center items-start sm:items-center p-[16px] overflow-y-auto"
      style={{ background: "var(--ed-overlay)" }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <Body
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        onSubmit={onSubmit}
        noValidate={Body === "form" ? true : undefined}
        className={`w-full ${width} bg-ed-paper border border-ed-line rounded-md px-6 sm:px-[30px] py-7 flex flex-col gap-[18px] text-ed-ink`}
        style={{ boxShadow: "var(--ed-shadow)" }}
      >
        <div className="flex justify-between items-start gap-[16px] border-b-[1.5px] border-ed-ink pb-[16px]">
          <div className="min-w-0">
            {kicker && <Kicker className={danger ? "!text-ed-danger" : ""}>{kicker}</Kicker>}
            <h2 id={id} className="mt-2 mb-0.5 font-display text-[2rem] leading-tight font-medium tracking-[-0.01em] text-ed-ink">
              {title}
            </h2>
            {name && (
              <p className="text-sm text-ed-muted">
                {prep} <em className="font-display text-base text-ed-ink">{name}</em>
              </p>
            )}
            {subtitle && <p className="text-sm text-ed-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close"
            className="w-10 h-10 flex-none rounded-full border border-ed-line bg-transparent text-ed-ink flex items-center justify-center cursor-pointer hover:border-ed-ink transition-colors disabled:opacity-50"
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>
        {children}
        {footer && (
          <div className="flex flex-wrap justify-end gap-2.5 border-t border-ed-line pt-[18px]">{footer}</div>
        )}
      </Body>
    </div>
  );
};

/** Small label above a field or a group of choices. */
export const FieldLabel = ({ htmlFor, children, as: Tag = "label" }) => (
  <Tag htmlFor={Tag === "label" ? htmlFor : undefined} className="block text-xs font-semibold text-ed-muted mb-1.5">
    {children}
  </Tag>
);

/** Underline text input in the dialog style. */
export const DialogInput = React.forwardRef(({ invalid, className = "", ...props }, ref) => (
  <input
    ref={ref}
    {...props}
    aria-invalid={invalid || undefined}
    className={`w-full h-11 px-0 bg-transparent border-0 border-b-[1.5px] text-[15px] text-ed-ink placeholder:text-ed-faint outline-none transition-colors disabled:opacity-50 ${
      invalid ? "border-ed-danger" : "border-ed-line focus:border-ed-ink"
    } ${className}`}
  />
));

/** Underline select in the dialog style. */
export const DialogSelect = ({ invalid, className = "", children, ...props }) => (
  <select
    {...props}
    aria-invalid={invalid || undefined}
    className={`w-full h-11 px-0 bg-transparent border-0 border-b-[1.5px] text-[15px] text-ed-ink outline-none cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
      invalid ? "border-ed-danger" : "border-ed-line focus:border-ed-ink"
    } ${className}`}
  >
    {children}
  </select>
);

/** Inline field error under an input. */
export const FieldError = ({ id, children }) =>
  children ? (
    <p id={id} className="mt-1.5 text-[13px] text-ed-danger">
      {children}
    </p>
  ) : null;

/** One radio-like row in a list of choices. */
export const ChoiceRow = ({ on, disabled, onClick, code, label, meta }) => (
  <button
    type="button"
    aria-pressed={on}
    disabled={disabled}
    onClick={onClick}
    className={`w-full grid grid-cols-[18px_minmax(64px,auto)_1fr_auto] gap-[12px] items-center min-h-[42px] py-2 px-2.5 border-0 border-b border-ed-line text-left text-sm transition-colors ${
      disabled
        ? "bg-transparent text-ed-muted cursor-not-allowed"
        : on
          ? "bg-ed-soft text-ed-ink cursor-pointer"
          : "bg-transparent text-ed-ink cursor-pointer hover:bg-ed-soft"
    }`}
  >
    <RadioDot on={on} disabled={disabled} />
    <span className="text-xs font-bold tracking-[0.04em] truncate">{code}</span>
    <span className="min-w-0 truncate">{label}</span>
    <span className="text-xs text-ed-muted text-right">{meta}</span>
  </button>
);

/** The round marker used by choice rows. */
export const RadioDot = ({ on, disabled }) => (
  <span
    aria-hidden="true"
    className={`w-3.5 h-3.5 flex-none rounded-full box-border ${
      disabled ? "border-[1.5px] border-dashed border-ed-line" : on ? "border-4 border-ed-accent" : "border-[1.5px] border-ed-muted"
    }`}
  />
);

/** Scrolling list container for ChoiceRows. */
export const ChoiceList = ({ children, max = "max-h-[18rem]" }) => (
  <div className={`${max} overflow-y-auto ed-scroll border-t border-ed-line`}>{children}</div>
);

/** Pills for picking one value (e.g. a group). */
export const PillChoice = ({ options, value, onChange, disabled, label = (o) => o, emptyText }) => (
  <div className="flex flex-wrap gap-2 items-center min-h-[38px]">
    {options.length === 0 ? (
      <span className="text-[13px] italic text-ed-muted">{emptyText}</span>
    ) : (
      options.map((o) => {
        const on = value === o;
        return (
          <button
            key={o}
            type="button"
            aria-pressed={on}
            disabled={disabled}
            onClick={() => onChange(o)}
            className={`h-[38px] px-[16px] rounded-full text-[13px] font-semibold cursor-pointer border transition-colors disabled:opacity-50 ${
              on ? "bg-ed-ink text-ed-bg border-ed-ink" : "bg-transparent text-ed-ink border-ed-line hover:border-ed-ink"
            }`}
          >
            {label(o)}
          </button>
        );
      })
    )}
  </div>
);

/** Group picker: "Select a course first" until a course with groups is chosen. */
export const GroupPicker = ({ course, group, setGroup, disabled, groups }) => {
  const list = groups || course?.groups || [];
  return (
    <fieldset className="border-0 p-0">
      <legend className="text-xs font-semibold text-ed-muted mb-2">Group</legend>
      {!course ? (
        <div className="flex items-center min-h-[38px]">
          <span className="text-[13px] italic text-ed-muted">Select a course first</span>
        </div>
      ) : (
        <PillChoice
          options={list}
          value={group}
          onChange={setGroup}
          disabled={disabled}
          label={(g) => `Group ${g}`}
          emptyText="This course has no groups yet"
        />
      )}
    </fieldset>
  );
};

/** Warning / note strip inside a dialog. */
export const DialogNote = ({ tone = "warn", icon = "fa-triangle-exclamation", children }) => {
  const tones = {
    warn: "bg-ed-warn-soft text-ed-warn",
    danger: "bg-ed-danger-soft text-ed-danger",
    info: "bg-ed-soft text-ed-muted",
  };
  return (
    <div className={`flex gap-2.5 px-3.5 py-[12px] rounded-md text-[13px] leading-[1.45] ${tones[tone]}`}>
      <i className={`fa-solid ${icon} mt-0.5`} aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
};

export const Spinner = () => (
  <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" aria-hidden="true" />
);
