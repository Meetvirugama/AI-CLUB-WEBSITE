/**
 * Admin console UI primitives: buttons, badges, avatars and form controls.
 * Built only on the site's theme tokens (card, border, muted, foreground, primary), so every
 * admin screen looks the same and reads correctly in light and dark.
 */
import { forwardRef, ReactNode, ButtonHTMLAttributes, InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes, useState, KeyboardEvent } from 'react';
import { ExternalLink, ImageOff, Loader2, Pencil, Trash2, X } from 'lucide-react';

export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

// ─── Button ───────────────────────────────────────────────────────────────────

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-foreground text-background hover:bg-foreground/90 border border-foreground',
  secondary: 'bg-card text-foreground border border-border hover:bg-muted',
  ghost: 'text-muted-foreground hover:text-foreground hover:bg-muted border border-transparent',
  danger: 'bg-card text-danger border border-border hover:bg-danger/5 hover:border-danger/40',
};
const SIZES: Record<Size, string> = { sm: 'h-8 px-3 text-xs gap-1.5', md: 'h-9 px-4 text-[13px] gap-2' };

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'sm', loading, icon, className, children, disabled, type = 'button', ...rest }, ref,
) {
  return (
    <button ref={ref} type={type} disabled={disabled || loading}
      className={cx('inline-flex items-center justify-center rounded-md font-medium whitespace-nowrap transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:opacity-50 disabled:pointer-events-none',
        VARIANTS[variant], SIZES[size], className)}
      {...rest}>
      {loading ? <Loader2 size={13} className="animate-spin" /> : icon}
      {children}
    </button>
  );
});

export function IconButton({ label, className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button type="button" aria-label={label} title={label}
      className={cx('inline-flex items-center justify-center w-8 h-8 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40', className)}
      {...rest}>
      {children}
    </button>
  );
}

// ─── Badge, dot, avatar ───────────────────────────────────────────────────────

type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';
const TONES: Record<Tone, string> = {
  neutral: 'bg-muted text-muted-foreground border-border',
  success: 'bg-success/10 text-success border-success/20',
  warning: 'bg-warning/10 text-warning border-warning/25',
  danger: 'bg-danger/10 text-danger border-danger/20',
  info: 'bg-primary/10 text-primary border-primary/20',
};

export function Badge({ tone = 'neutral', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cx('inline-flex items-center h-5 px-1.5 rounded border text-[11px] font-medium whitespace-nowrap', TONES[tone], className)}>
      {children}
    </span>
  );
}

export function Dot({ color, label, className }: { color: string; label: ReactNode; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 text-xs text-foreground min-w-0', className)}>
      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: color }} />
      <span className="truncate">{label}</span>
    </span>
  );
}

export function Avatar({ src, name, size = 32 }: { src?: string | null; name: string; size?: number }) {
  const [broken, setBroken] = useState(false);
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
  const style = { width: size, height: size };
  return src && !broken ? (
    <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setBroken(true)} style={style}
      className="rounded-full object-cover shrink-0 bg-muted" />
  ) : (
    <div style={{ ...style, fontSize: Math.max(10, size * 0.34) }}
      className="rounded-full bg-muted text-muted-foreground flex items-center justify-center font-semibold shrink-0">
      {initials}
    </div>
  );
}

/** A small image (news cover, event photo); a placeholder when there is none or it fails to load. */
export function Thumb({ src, className = 'w-12 h-8' }: { src?: string | null; className?: string }) {
  const [broken, setBroken] = useState<string | null>(null);
  return src && broken !== src
    ? <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setBroken(src)} className={cx('rounded object-cover bg-muted shrink-0', className)} />
    : <div title={src ? "Image didn't load" : 'No image'} className={cx('rounded bg-muted flex items-center justify-center shrink-0 text-muted-foreground/60', className)}><ImageOff size={13} /></div>;
}

/** An outbound link shown as its host (github.com ↗). */
export function LinkOut({ href }: { href: string | null }) {
  if (!href) return <span className="text-xs text-muted-foreground">—</span>;
  return (
    <a href={href} target="_blank" rel="noreferrer" title={href} onClick={(e) => e.stopPropagation()}
      className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground max-w-full">
      <span className="truncate">{hostOf(href)}</span><ExternalLink size={11} className="shrink-0" />
    </a>
  );
}

/** Edit and delete buttons at the end of a table row. */
export function RowActions({ label, onEdit, onDelete }: { label: string; onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex justify-end gap-0.5 opacity-70 group-hover:opacity-100" onClick={(e) => e.stopPropagation()}>
      <IconButton label={`Edit ${label}`} onClick={onEdit}><Pencil size={14} /></IconButton>
      <IconButton label={`Delete ${label}`} onClick={onDelete} className="hover:text-danger"><Trash2 size={14} /></IconButton>
    </div>
  );
}

const hostOf = (url: string) => { try { return new URL(url).host.replace(/^www\./, ''); } catch { return url; } };

// ─── Form controls ────────────────────────────────────────────────────────────

const control = 'w-full rounded-md border border-border bg-card text-[13px] text-foreground placeholder:text-muted-foreground/70 outline-none transition-colors focus:border-foreground/40 focus:ring-2 focus:ring-ring/15 disabled:opacity-60';

export function Field({ label, hint, error, required, children, className }: {
  label: string; hint?: ReactNode; error?: string; required?: boolean; children: ReactNode; className?: string;
}) {
  return (
    <label className={cx('block', className)}>
      <span className="block text-xs font-medium text-foreground mb-1.5">
        {label}{required && <span className="text-danger ml-0.5">*</span>}
      </span>
      {children}
      {error ? <span className="block mt-1 text-[11px] text-danger">{error}</span>
        : hint ? <span className="block mt-1 text-[11px] text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(
  function Input({ className, invalid, ...rest }, ref) {
    return <input ref={ref} className={cx(control, 'h-9 px-3', invalid && 'border-danger/60', className)} {...rest} />;
  });

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }>(
  function Textarea({ className, invalid, ...rest }, ref) {
    return <textarea ref={ref} className={cx(control, 'px-3 py-2 leading-relaxed resize-y', invalid && 'border-danger/60', className)} {...rest} />;
  });

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }>(
  function Select({ className, invalid, children, ...rest }, ref) {
    return <select ref={ref} className={cx(control, 'h-9 px-2.5', invalid && 'border-danger/60', className)} {...rest}>{children}</select>;
  });

/** A list of short values (skills, tags) entered as chips: Enter or comma adds, Backspace removes. */
export function TagInput({ value, onChange, placeholder, max = 30 }: {
  value: string[]; onChange: (v: string[]) => void; placeholder?: string; max?: number;
}) {
  const [draft, setDraft] = useState('');
  const add = (raw: string) => {
    const items = raw.split(',').map((t) => t.trim()).filter(Boolean);
    const next = [...value];
    for (const i of items) if (!next.some((v) => v.toLowerCase() === i.toLowerCase()) && next.length < max) next.push(i);
    onChange(next);
    setDraft('');
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === 'Enter' || e.key === ',') && draft.trim()) { e.preventDefault(); add(draft); }
    else if (e.key === 'Backspace' && !draft && value.length) onChange(value.slice(0, -1));
  };
  return (
    <div className={cx(control, 'min-h-9 px-1.5 py-1 flex flex-wrap items-center gap-1 focus-within:border-foreground/40 focus-within:ring-2 focus-within:ring-ring/15')}>
      {value.map((t) => (
        <span key={t} className="inline-flex items-center gap-1 h-6 pl-2 pr-1 rounded bg-muted text-xs text-foreground">
          {t}
          <button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter((v) => v !== t))}
            className="w-4 h-4 inline-flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-background">
            <X size={11} />
          </button>
        </span>
      ))}
      <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKey} onBlur={() => draft.trim() && add(draft)}
        placeholder={value.length ? '' : placeholder}
        className="flex-1 min-w-[120px] h-6 px-1.5 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground/70" />
    </div>
  );
}

export function FormSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="py-5 first:pt-0 border-t border-border first:border-t-0">
      <h4 className="text-[13px] font-semibold text-foreground">{title}</h4>
      {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
      <div className="mt-3.5 space-y-4">{children}</div>
    </section>
  );
}
