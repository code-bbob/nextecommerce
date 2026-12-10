"use client";

import { cx } from "@/components/home/tw";
import { STAGES, STAGE_OF_STATUS, TONE, toneOf } from "./orderMeta";

// Small, dense building blocks for the admin screens: same palette and type as the store, app-sized.

export const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-dt-focus focus-visible:outline-offset-2";

const base = cx(
  "inline-flex items-center justify-center gap-2 rounded-lg text-sm font-semibold whitespace-nowrap select-none cursor-pointer",
  "transition-[background-color,border-color,color,box-shadow] duration-150 disabled:cursor-not-allowed disabled:opacity-50",
  focus
);
const sizes = { sm: "h-8 px-3 text-[13px]", md: "h-9 px-3.5", lg: "h-11 px-5" };
const variants = {
  primary: "bg-dt-orange text-dt-ink hover:bg-dt-orange2 shadow-[0_1px_0_oklch(17.5%_0.01_255/0.08)]",
  dark: "bg-dt-ink text-dt-onblack hover:bg-dt-black2",
  outline: "bg-dt-white text-dt-ink ring-1 ring-inset ring-dt-rule hover:bg-dt-paper hover:ring-dt-muted",
  ghost: "text-dt-ink2 hover:bg-dt-paper2 hover:text-dt-ink",
  danger: "bg-dt-white text-[oklch(48%_0.18_27)] ring-1 ring-inset ring-[oklch(85%_0.06_27)] hover:bg-[oklch(97%_0.02_27)]",
};

export function Button({ variant = "outline", size = "md", className, as: Tag = "button", ...props }) {
  return <Tag {...(Tag === "button" ? { type: "button" } : {})} className={cx(base, sizes[size], variants[variant], className)} {...props} />;
}

export function IconButton({ label, className, children, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx("inline-grid place-items-center w-9 h-9 rounded-lg text-dt-ink2 hover:bg-dt-paper2 hover:text-dt-ink disabled:opacity-40", focus, className)}
      {...props}
    >
      {children}
    </button>
  );
}

export function StatusBadge({ status, className }) {
  const t = toneOf(status);
  return (
    <span className={cx("inline-flex items-center gap-1.5 h-6 px-2.5 rounded-md text-xs font-semibold whitespace-nowrap", t.bg, t.fg, className)}>
      <span aria-hidden="true" className={cx("w-1.5 h-1.5 rounded-full", t.dot)} />
      {status}
    </span>
  );
}

export function Card({ title, action, children, className, bodyClassName }) {
  return (
    <section className={cx("bg-dt-white rounded-xl ring-1 ring-dt-rule", className)}>
      {(title || action) && (
        <header className="flex items-center justify-between gap-3 px-5 h-12 border-b border-dt-rule">
          {title && <h2 className="m-0 text-sm font-semibold">{title}</h2>}
          {action}
        </header>
      )}
      <div className={cx("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

// The order's place in the delivery pipeline as five segments
export function PipelineBar({ status, className }) {
  const flow = STAGES.slice(0, 5);
  const stage = STAGE_OF_STATUS[status] || "new";
  const closed = stage === "closed";
  const at = flow.findIndex((s) => s.key === stage);
  return (
    <div className={cx("flex gap-1", className)} aria-hidden="true">
      {flow.map((s, i) => (
        <span
          key={s.key}
          className={cx(
            "h-1.5 flex-1 rounded-full",
            closed ? "bg-[oklch(90%_0.03_27)]" : i <= at ? TONE[stage].dot : "bg-dt-paper3"
          )}
        />
      ))}
    </div>
  );
}

export function Checkbox({ checked, indeterminate, onChange, label, className }) {
  return (
    <input
      type="checkbox"
      aria-label={label}
      checked={checked}
      ref={(el) => el && (el.indeterminate = Boolean(indeterminate))}
      onChange={onChange}
      onClick={(e) => e.stopPropagation()}
      className={cx("w-4 h-4 rounded accent-[oklch(17.5%_0.01_255)] cursor-pointer", focus, className)}
    />
  );
}

export function Kbd({ children }) {
  return (
    <kbd className="inline-grid place-items-center min-w-5 h-5 px-1 rounded border border-dt-rule bg-dt-paper text-[11px] font-albert text-dt-muted">
      {children}
    </kbd>
  );
}

// On/off switch: a real checkbox underneath, so it works with keyboard and screen readers
export function Switch({ checked, onChange, label, size = "md", className, disabled }) {
  const s = size === "sm" ? { w: "w-8 h-[18px]", k: "w-3.5 h-3.5", on: "translate-x-[14px]" } : { w: "w-10 h-6", k: "w-[18px] h-[18px]", on: "translate-x-4" };
  return (
    <label className={cx("relative inline-flex shrink-0 cursor-pointer", disabled && "opacity-50 cursor-not-allowed", className)}>
      <input type="checkbox" role="switch" className="peer sr-only" checked={Boolean(checked)} disabled={disabled} aria-label={label} onChange={(e) => onChange?.(e.target.checked)} />
      <span
        aria-hidden="true"
        className={cx(
          s.w,
          "rounded-full p-[3px] transition-colors duration-150 bg-dt-paper3 peer-checked:bg-[oklch(62%_0.15_155)]",
          "peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-dt-focus peer-focus-visible:outline-offset-2"
        )}
      >
        <span className={cx(s.k, "block rounded-full bg-white shadow-sm transition-transform duration-150", checked && s.on)} />
      </span>
    </label>
  );
}

export const inputClass = cx(
  "w-full h-10 px-3 rounded-lg bg-dt-white ring-1 ring-inset ring-dt-rule text-sm placeholder:text-dt-muted",
  "hover:ring-dt-muted focus:outline-none focus:ring-2 focus:ring-dt-ink transition-shadow"
);

export function Field({ label, htmlFor, hint, error, children, className, aside }) {
  return (
    <div className={cx("min-w-0", className)}>
      {label && (
        <div className="flex items-baseline justify-between gap-3 mb-1.5">
          <label htmlFor={htmlFor} className="text-[13px] font-medium text-dt-ink">{label}</label>
          {aside}
        </div>
      )}
      {children}
      {error ? (
        <p role="alert" className="m-0 mt-1.5 text-xs text-[oklch(48%_0.18_27)]">{error}</p>
      ) : hint ? (
        <p className="m-0 mt-1.5 text-xs text-dt-muted">{hint}</p>
      ) : null}
    </div>
  );
}

// A modal on the native <dialog>: focus is trapped and Escape closes it for free
export function Dialog({ open, onClose, title, children, footer, width = "max-w-md" }) {
  const ref = (el) => {
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  };
  if (!open) return null;
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
      className={cx("w-[calc(100vw-2rem)] p-0 rounded-2xl bg-dt-white text-dt-ink ring-1 ring-dt-rule shadow-[0_24px_60px_-20px_oklch(17.5%_0.01_255/0.45)] backdrop:bg-[oklch(17.5%_0.01_255/0.4)]", width)}
    >
      <div className="p-6">
        <h2 className="m-0 text-lg font-semibold">{title}</h2>
        <div className="mt-3 text-sm text-dt-ink2">{children}</div>
      </div>
      {footer && <div className="flex justify-end gap-2 px-6 py-4 border-t border-dt-rule bg-dt-paper rounded-b-2xl">{footer}</div>}
    </dialog>
  );
}
