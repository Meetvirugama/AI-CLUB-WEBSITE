/**
 * Small charts for the admin console, drawn with plain elements in the theme's own colours.
 * One series each (so no legend: the panel title names it), a hover readout on every mark,
 * and an aria-label with the totals for screen readers.
 */
import { ReactNode } from 'react';
import { cx } from './primitives';

const IST = 'Asia/Kolkata';
export const fmtDay = (iso: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { ...opts, timeZone: 'UTC' });

const compact = (n: number) => (n >= 10_000 ? `${+(n / 1000).toFixed(1)}k` : n.toLocaleString('en-IN'));

/** "+12% vs the previous 30 days", for a stat's hint. */
export function change(cur: number | null | undefined, prev: number | null | undefined, days: number, unit: '%' | 'pts' = '%') {
  if (cur == null || prev == null) return `No data for the previous ${days} days`;
  if (unit === 'pts') {
    const d = +(cur - prev).toFixed(1);
    return d === 0 ? `Same as the previous ${days} days` : `${d > 0 ? '+' : ''}${d} pts vs the previous ${days} days`;
  }
  if (prev === 0) return cur ? `Up from none in the previous ${days} days` : `None in the previous ${days} days either`;
  const p = Math.round(((cur - prev) / prev) * 100);
  return p === 0 ? `Same as the previous ${days} days` : `${p > 0 ? '+' : ''}${p}% vs the previous ${days} days`;
}

/** One bar per day. `points` are oldest first. Pass height="flex-1" to fill the panel. */
export function DayBars({ points, noun, height = 'h-40', format = compact }: {
  points: { date: string; value: number; detail?: ReactNode }[];
  noun: string; height?: string; format?: (n: number) => string;
}) {
  const max = Math.max(1, ...points.map((p) => p.value));
  const total = points.reduce((n, p) => n + p.value, 0);
  const mid = points[Math.floor(points.length / 2)];
  return (
    <div className="px-4 pt-5 pb-3 h-full flex flex-col">
      <div className={cx('relative flex items-end min-h-[96px]', points.length > 45 ? 'gap-px' : 'gap-[2px]', height)} role="img"
        aria-label={`${noun} per day, ${points.length} days, ${total.toLocaleString('en-IN')} in total, highest ${max.toLocaleString('en-IN')}`}>
        <div className="absolute inset-x-0 top-0 border-t border-dashed border-border" aria-hidden />
        <span className="absolute -top-2.5 right-0 bg-card pl-1 text-[10px] text-muted-foreground tabular-nums" aria-hidden>{format(max)}</span>
        {points.map((p, i) => (
          <div key={p.date} className="group relative flex-1 h-full flex items-end">
            <div className={cx('w-full transition-colors', points.length > 45 ? 'rounded-t-[2px]' : 'rounded-t-[4px]',
              p.value ? 'bg-foreground/75 group-hover:bg-foreground' : 'bg-muted')}
              style={{ height: p.value ? `${Math.max(3, (p.value / max) * 100)}%` : 2 }} />
            <div className={cx('pointer-events-none absolute bottom-full mb-1.5 hidden group-hover:block z-10 whitespace-nowrap rounded-md border border-border bg-card px-2 py-1 text-[11px] shadow-sm',
              i < points.length / 4 ? 'left-0' : i > (points.length * 3) / 4 ? 'right-0' : 'left-1/2 -translate-x-1/2')}>
              <span className="text-muted-foreground">{fmtDay(p.date, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
              <span className="ml-2 font-semibold text-foreground tabular-nums">{p.value.toLocaleString('en-IN')}</span>
              <span className="ml-1 text-muted-foreground">{noun.toLowerCase()}</span>
              {p.detail && <div className="text-muted-foreground">{p.detail}</div>}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-1.5 shrink-0 border-t border-border pt-1.5 flex justify-between text-[10px] text-muted-foreground tabular-nums">
        <span>{points[0] && fmtDay(points[0].date)}</span>
        <span>{mid && fmtDay(mid.date)}</span>
        <span>Today</span>
      </div>
    </div>
  );
}

/** A ranked list where each row carries a bar for its share of the largest. */
export function RankBars({ rows, empty = 'Nothing yet.' }: {
  rows: { key: string; label: ReactNode; value: number; hint?: ReactNode; title?: string }[]; empty?: string;
}) {
  if (!rows.length) return <p className="px-4 py-8 text-center text-xs text-muted-foreground">{empty}</p>;
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="px-4 py-3 space-y-2.5">
      {rows.map((r) => (
        <li key={r.key} title={r.title}>
          <div className="flex items-baseline justify-between gap-3 text-xs">
            <span className="text-foreground truncate min-w-0">{r.label}</span>
            <span className="shrink-0 tabular-nums text-foreground font-medium">
              {r.value.toLocaleString('en-IN')}{r.hint && <span className="ml-1.5 font-normal text-muted-foreground">{r.hint}</span>}
            </span>
          </div>
          <div className="mt-1 h-1 rounded-full bg-muted overflow-hidden">
            <div className="h-full rounded-full bg-foreground/70" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * Activity by hour of the day in Indian time, as 24 cells shaded by volume.
 * `hours` are UTC hours (what the API groups by); each is shown at its IST start time.
 */
export function HourStrip({ hours, noun }: { hours: { hour: number; value: number }[]; noun: string }) {
  const max = Math.max(1, ...hours.map((h) => h.value));
  const ist = (utcHour: number) => {
    const m = (utcHour * 60 + 330) % 1440;
    return { m, label: `${((Math.floor(m / 60) + 11) % 12) + 1}${m % 60 ? ':30' : ''} ${m < 720 ? 'AM' : 'PM'}` };
  };
  const cells = hours.map((h) => ({ ...h, ...ist(h.hour) })).sort((a, b) => a.m - b.m);
  const peak = cells.reduce((a, b) => (b.value > a.value ? b : a), cells[0]);
  return (
    <div className="px-4 py-4">
      <div className="grid grid-cols-[repeat(24,minmax(0,1fr))] gap-[2px]" role="img"
        aria-label={peak?.value ? `${noun} by hour of day, busiest around ${peak.label}` : `${noun} by hour of day: none yet`}>
        {cells.map((c) => (
          <div key={c.hour} className="group relative">
            <div className="h-9 rounded-[3px] border border-border/60"
              style={{ background: c.value ? `hsl(var(--foreground) / ${0.08 + 0.82 * (c.value / max)})` : 'transparent' }} />
            <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block z-10 whitespace-nowrap rounded-md border border-border bg-card px-2 py-1 text-[11px] shadow-sm">
              <span className="text-muted-foreground">{c.label}</span>
              <span className="ml-2 font-semibold text-foreground tabular-nums">{c.value.toLocaleString('en-IN')}</span>
              <span className="ml-1 text-muted-foreground">{noun.toLowerCase()}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[10px] text-muted-foreground">
        <span>{cells[0]?.label}</span><span>{cells[12]?.label}</span><span>{cells[23]?.label}</span>
      </div>
      {peak?.value > 0 && <p className="mt-2 text-xs text-muted-foreground">Busiest around <span className="text-foreground font-medium">{peak.label}</span> (Indian time).</p>}
    </div>
  );
}
