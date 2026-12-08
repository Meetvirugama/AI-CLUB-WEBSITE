/**
 * Admin console layout: the page frame, summary strip, toolbar controls, data table and the
 * side drawer used for editing. A page fills the screen; only its table (or drawer) scrolls.
 */
import { ReactNode, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Loader2, Search, X } from 'lucide-react';
import { cx, Button } from './primitives';

// ─── Page ─────────────────────────────────────────────────────────────────────

/** A screen of the admin console: title, one-line description, actions, then the content. */
export function AdminPage({ title, description, actions, children, fill = true }: {
  title: string; description?: ReactNode; actions?: ReactNode; children: ReactNode;
  /** Fill the viewport so the table scrolls inside it (default). Off for long forms. */
  fill?: boolean;
}) {
  return (
    <div className={cx('flex flex-col gap-4', fill && 'lg:h-full lg:min-h-[560px]')}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-lg font-semibold tracking-tight text-foreground">{title}</h1>
          {description && <p className="text-[13px] text-muted-foreground mt-0.5">{description}</p>}
        </div>
        {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
      </div>
      {children}
    </div>
  );
}

/** Tabs inside a page (e.g. Members | Projects). */
export function PageTabs<T extends string>({ value, onChange, tabs }: {
  value: T; onChange: (v: T) => void; tabs: { id: NoInfer<T>; label: string; count?: number }[];
}) {
  return (
    <div className="flex gap-5 border-b border-border -mt-1" role="tablist">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}
          className={cx('relative h-9 text-[13px] font-medium transition-colors',
            value === t.id ? 'text-foreground' : 'text-muted-foreground hover:text-foreground')}>
          {t.label}
          {t.count !== undefined && <span className="ml-1.5 text-xs text-muted-foreground tabular-nums">{t.count}</span>}
          {value === t.id && <span className="absolute inset-x-0 -bottom-px h-0.5 bg-foreground rounded-full" />}
        </button>
      ))}
    </div>
  );
}

// ─── Summary strip ────────────────────────────────────────────────────────────

export interface Stat { label: string; value: ReactNode; hint?: ReactNode }

export function StatStrip({ stats, loading }: { stats: Stat[]; loading?: boolean }) {
  return (
    <div className={cx('grid rounded-lg border border-border bg-card',
      stats.length >= 4 ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-1 sm:grid-cols-3')}>
      {stats.map((s, i) => (
        <div key={s.label} className={cx('px-4 py-3 min-w-0 border-border',
          i > 0 && 'md:border-l', i % 2 === 1 && 'border-l', i >= 2 && 'border-t md:border-t-0')}>
          <div className="text-xs text-muted-foreground truncate">{s.label}</div>
          <div className="text-xl font-semibold text-foreground tabular-nums truncate mt-0.5">
            {loading ? <span className="inline-block h-6 w-12 rounded bg-muted animate-pulse align-middle" /> : s.value}
          </div>
          {s.hint && <div className="text-[11px] text-muted-foreground/80 truncate">{s.hint}</div>}
        </div>
      ))}
    </div>
  );
}

// ─── Toolbar ──────────────────────────────────────────────────────────────────

export function Toolbar({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>;
}

export function Segmented<T extends string>({ value, onChange, options }: {
  value: T; onChange: (v: T) => void; options: { id: NoInfer<T>; label: string; count?: number }[];
}) {
  return (
    <div className="inline-flex max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden p-0.5 rounded-md bg-muted border border-border">
      {options.map((o) => (
        <button key={o.id} type="button" onClick={() => onChange(o.id)} aria-pressed={value === o.id}
          className={cx('h-7 px-3 rounded text-xs font-medium whitespace-nowrap transition-colors',
            value === o.id ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground')}>
          {o.label}
          {o.count !== undefined && <span className="ml-1.5 tabular-nums text-muted-foreground/80">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = 'Search', className }: {
  value: string; onChange: (v: string) => void; placeholder?: string; className?: string;
}) {
  return (
    <div className={cx('relative', className)}>
      <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder}
        className="h-8 w-full pl-8 pr-7 rounded-md border border-border bg-card text-xs text-foreground placeholder:text-muted-foreground/70 outline-none focus:border-foreground/40" />
      {value && (
        <button type="button" aria-label="Clear search" onClick={() => onChange('')}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 w-5 h-5 inline-flex items-center justify-center rounded text-muted-foreground hover:text-foreground">
          <X size={12} />
        </button>
      )}
    </div>
  );
}

export function FilterSelect<T extends string>({ value, onChange, options, label }: {
  value: T; onChange: (v: T) => void; options: { id: NoInfer<T>; label: string }[]; label: string;
}) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value as T)} aria-label={label}
      className="h-8 rounded-md border border-border bg-card px-2 text-xs text-foreground outline-none focus:border-foreground/40">
      {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
    </select>
  );
}

// ─── Data table ───────────────────────────────────────────────────────────────

export interface Column<T> {
  key: string;
  header: ReactNode;
  render: (row: T) => ReactNode;
  /** Tailwind width class for the column, e.g. "w-[18%]" or "w-24". */
  width?: string;
  align?: 'left' | 'right';
  /** Sort key sent to the API; the header becomes a sort button. */
  sortKey?: string;
  /** Hide on narrow screens. */
  hideBelow?: 'sm' | 'md' | 'lg';
}

const HIDE: Record<string, { col: string; cell: string }> = {
  sm: { col: 'hidden sm:table-column', cell: 'hidden sm:table-cell' },
  md: { col: 'hidden md:table-column', cell: 'hidden md:table-cell' },
  lg: { col: 'hidden lg:table-column', cell: 'hidden lg:table-cell' },
};

export interface SortState { key: string; order: 'asc' | 'desc' }

export function DataTable<T>({
  columns, rows, rowKey, loading, error, empty, sort, onSort, onRowClick, footer, refreshing,
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  loading?: boolean;
  /** Showing the previous page while the next one loads. */
  refreshing?: boolean;
  error?: string | null;
  empty?: ReactNode;
  sort?: SortState;
  onSort?: (s: SortState) => void;
  onRowClick?: (row: T) => void;
  footer?: ReactNode;
}) {
  const toggle = (key: string) => onSort?.({
    key, order: sort?.key === key ? (sort.order === 'asc' ? 'desc' : 'asc') : 'asc',
  });
  return (
    <div className="flex-1 min-h-0 rounded-lg border border-border bg-card overflow-hidden flex flex-col">
      <div className={cx('flex-1 min-h-0 overflow-auto transition-opacity', refreshing && 'opacity-60')}>
        <table className="w-full table-fixed border-separate border-spacing-0 text-left">
          <colgroup>
            {columns.map((c) => <col key={c.key} className={cx(c.width, c.hideBelow && HIDE[c.hideBelow].col)} />)}
          </colgroup>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col"
                  className={cx('sticky top-0 z-10 bg-muted/60 backdrop-blur border-b border-border px-3 h-9 text-[11px] font-medium text-muted-foreground whitespace-nowrap',
                    c.align === 'right' && 'text-right', c.hideBelow && HIDE[c.hideBelow].cell)}>
                  {c.sortKey && onSort ? (
                    <button type="button" onClick={() => toggle(c.sortKey!)}
                      className={cx('inline-flex items-center gap-1 hover:text-foreground', sort?.key === c.sortKey && 'text-foreground')}>
                      {c.header}
                      {sort?.key === c.sortKey && (sort.order === 'desc' ? <ArrowDown size={11} /> : <ArrowUp size={11} />)}
                    </button>
                  ) : c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-[13px]">
            {loading ? (
              Array.from({ length: 6 }, (_, i) => (
                <tr key={i}>
                  {columns.map((c) => (
                    <td key={c.key} className={cx('px-3 py-3.5 border-b border-border/60', c.hideBelow && HIDE[c.hideBelow].cell)}>
                      <div className="h-3.5 rounded bg-muted animate-pulse" style={{ width: `${45 + ((i * 17 + c.key.length * 7) % 45)}%` }} />
                    </td>
                  ))}
                </tr>
              ))
            ) : error ? (
              <tr><td colSpan={columns.length} className="px-3 py-16 text-center text-sm text-danger">{error}</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={columns.length} className="px-3 py-16 text-center text-sm text-muted-foreground">{empty ?? 'Nothing here yet.'}</td></tr>
            ) : rows.map((row) => (
              <tr key={rowKey(row)} onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cx('group transition-colors', onRowClick && 'cursor-pointer hover:bg-muted/50')}>
                {columns.map((c) => (
                  <td key={c.key} className={cx('px-3 py-2.5 border-b border-border/60 align-middle',
                    c.align === 'right' && 'text-right', c.hideBelow && HIDE[c.hideBelow].cell)}>
                    {c.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {footer && <div className="shrink-0 border-t border-border bg-muted/40 px-3 h-10 flex items-center justify-between gap-3 text-xs text-muted-foreground">{footer}</div>}
    </div>
  );
}

export function Pagination({ page, pages, total, pageSize, onPage }: {
  page: number; pages: number; total: number; pageSize: number; onPage: (p: number) => void;
}) {
  const from = total ? (page - 1) * pageSize + 1 : 0;
  const to = Math.min(total, page * pageSize);
  return (
    <>
      <span className="tabular-nums">{from}–{to} of {total}</span>
      {pages > 1 && (
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" className="h-7 px-2" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page">
            <ChevronLeft size={14} />
          </Button>
          <span className="tabular-nums px-1">Page {page} of {pages}</span>
          <Button size="sm" variant="ghost" className="h-7 px-2" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next page">
            <ChevronRight size={14} />
          </Button>
        </div>
      )}
    </>
  );
}

// ─── Drawer ───────────────────────────────────────────────────────────────────

/** Side panel for creating and editing. Esc or the backdrop closes it. */
export function Drawer({ open, onClose, title, description, children, footer, width = 'max-w-xl' }: {
  open: boolean; onClose: () => void; title: ReactNode; description?: ReactNode;
  children: ReactNode; footer?: ReactNode; width?: string;
}) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.current?.querySelector<HTMLElement>('input, textarea, select')?.focus();
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-foreground/20 backdrop-blur-[1px] animate-in fade-in duration-150" onClick={onClose} />
      <div ref={panel} className={cx('relative w-full h-full bg-card border-l border-border shadow-xl flex flex-col animate-in slide-in-from-right duration-200', width)}>
        <div className="shrink-0 flex items-start justify-between gap-4 px-5 py-4 border-b border-border">
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold text-foreground truncate">{title}</h2>
            {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close"
            className="w-8 h-8 -mr-1.5 inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted">
            <X size={16} />
          </button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto px-5 py-5">{children}</div>
        {footer && <div className="shrink-0 px-5 py-3 border-t border-border bg-muted/40 flex items-center justify-end gap-2">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 size={18} className={cx('animate-spin text-muted-foreground', className)} />;
}

// ─── Panel ────────────────────────────────────────────────────────────────────

/** A titled card for one block of a page (a chart, a short list). */
export function Panel({ title, description, action, children, className, bodyClassName }: {
  title: ReactNode; description?: ReactNode; action?: ReactNode; children: ReactNode;
  className?: string; bodyClassName?: string;
}) {
  return (
    <section className={cx('rounded-lg border border-border bg-card min-w-0 flex flex-col', className)}>
      <header className="flex items-center justify-between gap-3 px-4 h-11 border-b border-border shrink-0">
        <div className="min-w-0 flex items-baseline gap-2">
          <h2 className="text-[13px] font-semibold text-foreground truncate">{title}</h2>
          {description && <span className="text-xs text-muted-foreground truncate">{description}</span>}
        </div>
        {action}
      </header>
      <div className={cx('min-h-0 flex-1', bodyClassName)}>{children}</div>
    </section>
  );
}
