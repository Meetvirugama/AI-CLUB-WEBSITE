/**
 * The event form, shared by Create Event and the edit drawer in Manage Events.
 * Dates and times are entered in IST; registration open/close are sent as UTC (parseLocalDateTime).
 */
import { useEditForm } from '../ui/useEditForm';
import { Field, FormSection, Input, Select, Textarea, Thumb, cx } from '../ui/primitives';
import { parseLocalDate, parseLocalDateTime, utcToISTInput } from '../../../lib/utils';
import { AdminEvent, EVENT_CATEGORIES } from './eventsApi';

export type EventFormState = {
  title: string; category: string; description: string; banner: string;
  event_type: 'individual' | 'team'; min_team_size: string; max_team_size: string;
  event_start_date: string; event_end_date: string; start_time: string; end_time: string;
  registration_start: string; registration_end: string; registration_link: string;
  venue: string; contact_email: string; winners: string; winner_link: string;
};

const EMPTY: EventFormState = {
  title: '', category: 'workshop', description: '', banner: '',
  event_type: 'individual', min_team_size: '2', max_team_size: '4',
  event_start_date: '', event_end_date: '', start_time: '18:00', end_time: '21:00',
  registration_start: '', registration_end: '', registration_link: '',
  venue: '', contact_email: 'ai_club@dau.ac.in', winners: '', winner_link: '',
};

const hhmm = (t: string | null) => (t ? t.slice(0, 5) : '');
const withSeconds = (t: string) => (t ? (t.length === 5 ? `${t}:00` : t) : null);

const toForm = (e: AdminEvent): EventFormState => ({
  title: e.title ?? '', category: e.category ?? 'other', description: e.description ?? '', banner: e.banner ?? '',
  event_type: e.event_type ?? 'individual',
  min_team_size: String(e.min_team_size ?? 2), max_team_size: String(e.max_team_size ?? 4),
  event_start_date: e.event_start_date ?? e.event_date ?? '', event_end_date: e.event_end_date ?? e.event_start_date ?? e.event_date ?? '',
  start_time: hhmm(e.start_time), end_time: hhmm(e.end_time),
  registration_start: utcToISTInput(e.registration_start), registration_end: utcToISTInput(e.registration_end),
  registration_link: e.registration_link ?? '', venue: e.venue ?? '', contact_email: e.contact_email ?? '',
  winners: e.winners ?? '', winner_link: e.winner_link ?? '',
});

function toPayload(f: EventFormState) {
  const team = f.event_type === 'team';
  const start = parseLocalDate(f.event_start_date);
  return {
    title: f.title.trim(),
    description: f.description.trim() || null,
    banner: f.banner.trim() || null,
    category: f.category,
    venue: f.venue.trim() || null,
    contact_email: f.contact_email.trim() || null,
    event_type: f.event_type,
    min_team_size: team ? Number(f.min_team_size) : null,
    max_team_size: team ? Number(f.max_team_size) : null,
    event_date: start,
    event_start_date: start,
    event_end_date: parseLocalDate(f.event_end_date) ?? start,
    start_time: withSeconds(f.start_time),
    end_time: withSeconds(f.end_time),
    registration_start: parseLocalDateTime(f.registration_start),
    registration_end: parseLocalDateTime(f.registration_end),
    registration_link: f.registration_link.trim() || null,
    winners: f.winners.trim() || null,
    winner_link: f.winner_link.trim() || null,
  };
}

function check(f: EventFormState) {
  const e: Record<string, string> = {};
  if (!f.title.trim()) e.title = 'Title is required.';
  if (!f.event_start_date) e.event_start_date = 'When does it start?';
  if (f.event_end_date && f.event_start_date && f.event_end_date < f.event_start_date) e.event_end_date = 'Ends before it starts.';
  if (f.event_type === 'team') {
    const lo = Number(f.min_team_size), hi = Number(f.max_team_size);
    if (!Number.isInteger(lo) || lo < 1) e.min_team_size = 'At least 1.';
    if (!Number.isInteger(hi) || hi < 1) e.max_team_size = 'At least 1.';
    else if (lo > hi) e.max_team_size = 'Smaller than the minimum.';
  }
  if (!!f.registration_start !== !!f.registration_end) e[f.registration_start ? 'registration_end' : 'registration_start'] = 'Set both, or neither.';
  else if (f.registration_start && f.registration_start >= f.registration_end) e.registration_end = 'Closes before it opens.';
  for (const k of ['banner', 'registration_link', 'winner_link'] as const) {
    if (f[k].trim() && !/^https?:\/\//.test(f[k].trim())) e[k] = 'Must start with https://';
  }
  return e;
}

/** Form state for one event ('new' for a blank one). */
export function useEventForm(editing: AdminEvent | 'new' | null) {
  const f = useEditForm<AdminEvent, EventFormState>(editing, EMPTY, toForm);
  return {
    ...f,
    /** onSubmit handler: validates, then calls save with the API payload. */
    handleSubmit: (save: (payload: ReturnType<typeof toPayload>) => Promise<void>) =>
      f.submit(() => save(toPayload(f.form)), () => check(f.form)),
    reset: () => f.setForm(EMPTY),
  };
}

type F = ReturnType<typeof useEventForm>;

function Segment({ value, onChange }: { value: 'individual' | 'team'; onChange: (v: 'individual' | 'team') => void }) {
  return (
    <div className="inline-flex rounded-md border border-border bg-muted/50 p-0.5" role="radiogroup" aria-label="Who registers">
      {(['individual', 'team'] as const).map((v) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}
          className={cx('h-7 px-3 rounded text-xs font-medium transition-colors',
            value === v ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground')}>
          {v === 'individual' ? 'Individuals' : 'Teams'}
        </button>
      ))}
    </div>
  );
}

/** The form's sections. Put them inside a <form onSubmit={f.handleSubmit(save)}>. */
export function EventFields({ f }: { f: F }) {
  const { form, errors, text, set } = f;
  return (
    <>
      <FormSection title="Event">
        <Field label="Title" required error={errors.title}><Input {...text('title')} placeholder="e.g. GenAI Buildathon 2026" /></Field>
        <Field label="Category" error={errors.category}>
          <Select {...text('category')}>
            {EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
          </Select>
        </Field>
        <Field label="Description" error={errors.description} hint="Shown on the event page. Line breaks are kept.">
          <Textarea {...text('description')} rows={6} placeholder="What it is, who it's for, what to bring" />
        </Field>
        <Field label="Banner image URL" error={errors.banner}><Input {...text('banner')} placeholder="https://…/banner.jpg" /></Field>
        {form.banner && !errors.banner && <Thumb src={form.banner} className="w-full h-40" />}
      </FormSection>

      <FormSection title="When" description="Indian time.">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Starts on" required error={errors.event_start_date}>
            <Input {...text('event_start_date')} type="date"
              onChange={(e) => { const v = e.target.value; f.setForm((s) => ({ ...s, event_start_date: v, event_end_date: !s.event_end_date || s.event_end_date < v ? v : s.event_end_date })); }} />
          </Field>
          <Field label="Ends on" error={errors.event_end_date}><Input {...text('event_end_date')} type="date" min={form.event_start_date || undefined} /></Field>
          <Field label="Start time" error={errors.start_time}><Input {...text('start_time')} type="time" /></Field>
          <Field label="End time" error={errors.end_time}><Input {...text('end_time')} type="time" /></Field>
        </div>
      </FormSection>

      <FormSection title="Registration" description="The status (open, closed, completed) follows these times on its own.">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Opens" error={errors.registration_start}><Input {...text('registration_start')} type="datetime-local" /></Field>
          <Field label="Closes" error={errors.registration_end}><Input {...text('registration_end')} type="datetime-local" /></Field>
        </div>
        <Field label="Who registers" error={errors.event_type || errors.min_team_size || errors.max_team_size}>
          <div className="flex flex-wrap items-center gap-3">
            <Segment value={form.event_type} onChange={set('event_type')} />
            {form.event_type === 'team' && (
              <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                Team size
                <Input {...text('min_team_size')} inputMode="numeric" className="w-14 h-8 text-center" aria-label="Smallest team" />
                to
                <Input {...text('max_team_size')} inputMode="numeric" className="w-14 h-8 text-center" aria-label="Largest team" />
                people
              </span>
            )}
          </div>
        </Field>
        <Field label="External registration link" error={errors.registration_link} hint="Optional. Use only if people register somewhere else, like a Google Form.">
          <Input {...text('registration_link')} placeholder="https://forms.gle/…" />
        </Field>
      </FormSection>

      <FormSection title="Where and contact">
        <Field label="Venue" error={errors.venue}><Input {...text('venue')} placeholder="e.g. CEP 102, or an online link" /></Field>
        <Field label="Contact email" error={errors.contact_email}><Input {...text('contact_email')} type="email" /></Field>
      </FormSection>

      <FormSection title="Results" description="After the event. Shown on the winners page.">
        <Field label="Winners" error={errors.winners}><Textarea {...text('winners')} rows={3} placeholder="1st: Team Nova · 2nd: Team Orbit" /></Field>
        <Field label="Results link" error={errors.winner_link}><Input {...text('winner_link')} placeholder="https://…" /></Field>
      </FormSection>
    </>
  );
}
