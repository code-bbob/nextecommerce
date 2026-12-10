'use client';

import { useId, useState } from 'react';
import { cx } from '@/components/home/tw';

// Monotone cubic curve through points (no overshoot below zero), as an SVG path
function curve(points) {
  const pts = points.filter(Boolean);
  if (pts.length < 2) return pts.length ? `M${pts[0][0]},${pts[0][1]}` : '';
  const n = pts.length;
  const dx = [], slope = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1][0] - pts[i][0];
    slope[i] = (pts[i + 1][1] - pts[i][1]) / dx[i];
  }
  const t = [slope[0]];
  for (let i = 1; i < n - 1; i++) t[i] = slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2;
  t[n - 1] = slope[n - 2];
  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) {
      t[i] = t[i + 1] = 0;
      continue;
    }
    const a = t[i] / slope[i], b = t[i + 1] / slope[i], h = a * a + b * b;
    if (h > 9) {
      const s = 3 / Math.sqrt(h);
      t[i] = s * a * slope[i];
      t[i + 1] = s * b * slope[i];
    }
  }
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += ` C${pts[i][0] + h},${pts[i][1] + h * t[i]} ${pts[i + 1][0] - h},${pts[i + 1][1] - h * t[i + 1]} ${pts[i + 1][0]},${pts[i + 1][1]}`;
  }
  return d;
}

// A round step for the axis (1, 2, 2.5 or 5 × 10^n) so four steps cover the largest value
function niceStep(v) {
  if (v <= 0) return 1;
  const raw = v / 4;
  const p = 10 ** Math.floor(Math.log10(raw));
  const f = raw / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
}

export function Sparkline({ values = [], up = true, className }) {
  const W = 100, H = 32;
  const max = Math.max(...values, 0), min = Math.min(...values, 0);
  const span = max - min || 1;
  const pts = values.map((v, i) => [(i / Math.max(1, values.length - 1)) * W, H - 3 - ((v - min) / span) * (H - 6)]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" className={cx('overflow-visible', className)}>
      <path
        d={curve(pts)}
        fill="none"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
        className={up ? 'stroke-[oklch(62%_0.15_155)]' : 'stroke-[oklch(62%_0.18_25)]'}
      />
    </svg>
  );
}

// A line chart over a fixed set of labels. series: [{ key, label, values: (number|null)[], line, dot }]
export function LineChart({ labels, series, format = String, formatLabel = (l) => l, height = 260, initial }) {
  const id = useId();
  const [hover, setHover] = useState(null);
  const n = labels.length;
  const W = 1000, H = height;
  const step = niceStep(Math.max(1, ...series.flatMap((s) => s.values.filter((v) => v != null))));
  const max = step * 4;
  const ticks = [0, 1, 2, 3, 4].map((i) => i * step);
  const x = (i) => (n === 1 ? W / 2 : (i / (n - 1)) * W);
  const y = (v) => H - (v / max) * H;
  const active = hover ?? initial ?? n - 1;
  const leftPct = (x(active) / W) * 100;
  // The tooltip sits just above the highest point at the hovered position, or below it near the top
  const pointTops = series.map((s) => s.values[active]).filter((v) => v != null).map((v) => (y(v) / H) * 100);
  const topPct = pointTops.length ? Math.min(...pointTops) : 50;
  const below = topPct < 35;

  const move = (clientX, rect) => {
    const f = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    setHover(Math.round(f * (n - 1)));
  };

  return (
    <div>
      <div className="flex gap-3">
        {/* Y axis */}
        <div aria-hidden="true" className="relative w-12 flex-none" style={{ height }}>
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2 text-xs text-dt-muted tabular-nums" style={{ top: `${(1 - t / max) * 100}%` }}>
              {format(t, true)}
            </span>
          ))}
        </div>

        <div
          className="relative flex-1 min-w-0 outline-none focus-visible:ring-2 focus-visible:ring-dt-focus rounded-md"
          style={{ height }}
          tabIndex={0}
          role="group"
          aria-label={`${series.map((s) => s.label).join(' and ')} chart. Use the arrow keys to read each point.`}
          aria-describedby={`${id}-desc`}
          onMouseMove={(e) => move(e.clientX, e.currentTarget.getBoundingClientRect())}
          onMouseLeave={() => setHover(null)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') setHover(Math.min(n - 1, active + 1));
            if (e.key === 'ArrowLeft') setHover(Math.max(0, active - 1));
          }}
        >
          {ticks.map((t) => (
            <span key={t} aria-hidden="true" className="absolute inset-x-0 border-t border-dashed border-dt-rule" style={{ top: `${(1 - t / max) * 100}%` }} />
          ))}
          <span aria-hidden="true" className="absolute top-0 bottom-0 border-l border-dashed border-dt-ink2" style={{ left: `${leftPct}%` }} />

          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 w-full h-full overflow-visible" aria-hidden="true">
            {series.map((s) => (
              <path
                key={s.key}
                d={curve(s.values.map((v, i) => (v == null ? null : [x(i), y(v)])))}
                fill="none"
                strokeWidth={s.width || 2}
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={s.line}
              />
            ))}
          </svg>

          {series.map((s) =>
            s.values[active] == null ? null : (
              <span
                key={s.key}
                aria-hidden="true"
                className={cx('absolute w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-[3px] ring-dt-white', s.dot)}
                style={{ left: `${leftPct}%`, top: `${(y(s.values[active]) / H) * 100}%` }}
              />
            )
          )}

          {/* Tooltip */}
          <div
            aria-live="polite"
            className="absolute z-10 pointer-events-none transition-[left,top] duration-150 ease-out motion-reduce:transition-none"
            style={{
              left: `${leftPct}%`,
              top: `${topPct}%`,
              transform: `translate(${leftPct > 75 ? 'calc(-100% - 14px)' : leftPct < 25 ? '14px' : '-50%'}, ${
                leftPct > 75 || leftPct < 25 ? '-50%' : below ? '18px' : 'calc(-100% - 18px)'
              })`,
            }}
          >
            <div className="px-3.5 py-2.5 rounded-xl bg-dt-ink text-dt-onblack shadow-lg whitespace-nowrap">
              {series.map((s, i) =>
                s.values[active] == null ? null : (
                  <p key={s.key} className={cx('m-0 tabular-nums', i === 0 ? 'text-lg font-semibold leading-tight' : 'mt-0.5 text-xs text-dt-onblackmuted')}>
                    {i > 0 && `${s.label}: `}
                    {format(s.values[active])}
                  </p>
                )
              )}
              <p className="m-0 mt-1 text-[11px] uppercase tracking-[0.08em] text-dt-onblackmuted">{formatLabel(labels[active], true)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* X axis */}
      <div aria-hidden="true" className="relative ml-[60px] mt-3 h-4">
        {labels.map((l, i) => (
          <span
            key={i}
            className={cx(
              'absolute -translate-x-1/2 text-xs tabular-nums',
              i === active ? 'font-semibold text-dt-ink' : 'text-dt-muted',
              i % 2 === 1 && i !== active && 'max-sm:hidden'
            )}
            style={{ left: `${(x(i) / W) * 100}%` }}
          >
            {formatLabel(l)}
          </span>
        ))}
      </div>

      <table id={`${id}-desc`} className="sr-only">
        <caption>{series.map((s) => s.label).join(' and ')}</caption>
        <tbody>
          {labels.map((l, i) => (
            <tr key={i}>
              <th scope="row">{formatLabel(l, true)}</th>
              {series.map((s) => <td key={s.key}>{s.values[i] == null ? '—' : format(s.values[i])}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
