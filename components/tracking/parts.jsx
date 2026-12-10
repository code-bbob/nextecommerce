"use client";

import dayjs from "dayjs";
import { Check, X } from "lucide-react";
import { cx } from "@/components/home/tw";

// Pieces shared by the tracking lookup page and the order page.

export const fmtMoney = (n) => `Rs ${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
export const fmtDate = (d) => (d ? dayjs(d).format("ddd, MMM D") : "");
export const fmtDateTime = (d) => (d ? dayjs(d).format("MMM D, h:mm A") : "");

export function timeAgo(d, now = Date.now()) {
  if (!d) return "";
  const s = Math.max(0, Math.round((now - new Date(d).getTime()) / 1000));
  if (s < 45) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hr${h === 1 ? "" : "s"} ago`;
  const days = Math.round(h / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
  return dayjs(d).format("MMM D, YYYY");
}

// "Wed, Dec 10", "Wed 10 – Thu 11 Dec", or "Wed, Dec 31 – Thu, Jan 1"
export function fmtWindow(estimate) {
  if (!estimate) return "";
  const { from, to } = estimate;
  if (!to || from === to) return fmtDate(from || to);
  const a = dayjs(from);
  const b = dayjs(to);
  if (a.month() === b.month()) return `${a.format("ddd D")} – ${b.format("ddd D MMM")}`;
  return `${fmtDate(from)} – ${fmtDate(to)}`;
}

const PILL = {
  active: "bg-[oklch(93%_0.06_70)] text-[oklch(38%_0.09_55)]",
  delivered: "bg-[oklch(93%_0.05_155)] text-[oklch(36%_0.08_155)]",
  stopped: "bg-[oklch(94%_0.03_27)] text-[oklch(45%_0.15_27)]",
};

export function StatusPill({ state = "active", children, className }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 h-7 px-3 rounded-full text-dt-xs font-semibold whitespace-nowrap", PILL[state] || PILL.active, className)}>
      <span
        aria-hidden="true"
        className={cx(
          "w-1.5 h-1.5 rounded-full bg-current",
          state === "active" && "animate-pulse motion-reduce:animate-none"
        )}
      />
      {children}
    </span>
  );
}

// The five delivery steps. Horizontal from tablet up, a vertical list on phones.
export function ProgressSteps({ steps = [], stopped = false }) {
  const last = steps.length - 1;
  const reached = steps.reduce((acc, s, i) => (s.done || s.current ? i : acc), 0);
  const fill = last > 0 ? (reached / last) * 100 : 0;

  return (
    <div className="relative">
      {/* Horizontal track, between the first and last node centres */}
      <div aria-hidden="true" className="absolute top-[15px] left-[10%] right-[10%] h-[3px] rounded-full bg-dt-paper3 max-[640px]:hidden">
        <div
          className={cx(
            "h-full rounded-full transition-[width] duration-700 ease-dt motion-reduce:transition-none",
            stopped ? "bg-dt-muted" : "bg-dt-ink"
          )}
          style={{ width: `${fill}%` }}
        />
      </div>

      <ol className="relative m-0 p-0 list-none grid grid-cols-5 max-[640px]:grid-cols-1 max-[640px]:gap-0">
        {steps.map((s, i) => {
          const state = s.done ? "done" : s.current ? "current" : "todo";
          return (
            <li
              key={s.key}
              aria-current={s.current ? "step" : undefined}
              className="relative flex flex-col items-center text-center gap-3 px-1 max-[640px]:flex-row max-[640px]:items-start max-[640px]:text-left max-[640px]:gap-4 max-[640px]:pb-6 max-[640px]:last:pb-0"
            >
              {/* Vertical connector on phones */}
              {i < last && (
                <span
                  aria-hidden="true"
                  className={cx(
                    "hidden max-[640px]:block absolute left-[15px] top-8 bottom-0 w-[3px] -translate-x-1/2 rounded-full",
                    i < reached ? (stopped ? "bg-dt-muted" : "bg-dt-ink") : "bg-dt-paper3"
                  )}
                />
              )}
              <span className="relative flex-none grid place-items-center w-8 h-8">
                {state === "current" && (
                  <span aria-hidden="true" className="absolute inset-0 rounded-full bg-[oklch(76%_0.16_60/0.5)] animate-ping motion-reduce:hidden" />
                )}
                <span
                  className={cx(
                    "relative grid place-items-center w-8 h-8 rounded-full text-xs font-bold tabular-nums",
                    state === "done" && (stopped ? "bg-dt-muted text-dt-onblack" : "bg-dt-ink text-dt-onblack"),
                    state === "current" && "bg-dt-orange text-dt-ink ring-4 ring-dt-white",
                    state === "todo" && "bg-dt-white text-dt-muted ring-2 ring-dt-paper3"
                  )}
                >
                  {state === "done" ? <Check size={16} strokeWidth={3} aria-hidden="true" /> : i + 1}
                </span>
              </span>
              <span className="min-w-0 max-[640px]:pt-1">
                <span className={cx("block text-dt-sm leading-tight", state === "todo" ? "text-dt-muted" : "font-semibold text-dt-ink")}>
                  {s.label}
                  <span className="sr-only">{state === "done" ? " (done)" : state === "current" ? " (current step)" : ""}</span>
                </span>
                <span className="block mt-1 text-dt-xs text-dt-muted tabular-nums min-h-[1.2em]">{s.at ? fmtDateTime(s.at) : ""}</span>
              </span>
            </li>
          );
        })}
      </ol>

      {stopped && (
        <p className="m-0 mt-6 inline-flex items-center gap-2 text-dt-sm text-[oklch(45%_0.15_27)]">
          <X size={16} aria-hidden="true" />
          Stopped before delivery
        </p>
      )}
    </div>
  );
}

// Tracking history, newest first
export function HistoryList({ history = [] }) {
  return (
    <ol className="m-0 p-0 list-none">
      {history.map((h, i) => (
        <li key={`${h.status}-${h.at}-${i}`} className="relative flex gap-4 pb-6 last:pb-0">
          {i < history.length - 1 && (
            <span aria-hidden="true" className="absolute left-[5px] top-4 bottom-0 w-px bg-dt-rule" />
          )}
          <span
            aria-hidden="true"
            className={cx(
              "relative flex-none mt-[5px] w-[11px] h-[11px] rounded-full",
              i === 0 ? "bg-dt-orange ring-4 ring-[oklch(93%_0.06_70)]" : "bg-dt-white ring-2 ring-dt-rule"
            )}
          />
          <div className="min-w-0 flex-1 flex items-start justify-between gap-4 max-[480px]:flex-col max-[480px]:gap-0.5">
            <div className="min-w-0">
              <p className={cx("m-0 text-dt-sm", i === 0 ? "font-semibold text-dt-ink" : "text-dt-ink")}>{h.label}</p>
              {h.note && <p className="m-0 mt-0.5 text-dt-sm text-dt-ink2 [overflow-wrap:anywhere]">{h.note}</p>}
              {h.location && <p className="m-0 mt-0.5 text-dt-xs text-dt-muted">{h.location}</p>}
            </div>
            <time dateTime={h.at} className="flex-none text-dt-xs text-dt-muted tabular-nums whitespace-nowrap">
              {fmtDateTime(h.at)}
            </time>
          </div>
        </li>
      ))}
    </ol>
  );
}
