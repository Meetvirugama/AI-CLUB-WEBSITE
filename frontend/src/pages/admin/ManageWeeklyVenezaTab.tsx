/**
 * Weekly Veneza: weeks of learning resources, one of them live at a time.
 * Weeks on the left; the chosen week, its resources and who finished them on the right.
 * Backed by /api/admin/weekly-veneza (backend/admin_api/veneza.py).
 */
import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, CalendarClock, Clock, Pencil, Plus, Radio, Trash2, Users } from 'lucide-react';
import { api } from '../../lib/apiClient';
import { AdminPage, StatStrip, DataTable, Drawer, Column } from './ui/layout';
import { Badge, Button, Field, FormSection, IconButton, Input, LinkOut, RowActions, Textarea, cx } from './ui/primitives';
import { useEditForm } from './ui/useEditForm';
import { AdminTabProps, errorMessage, host } from './adminApi';

const BASE = '/api/admin/weekly-veneza';

// ─── Types (backend/admin_api/veneza.py) ──────────────────────────────────────

interface AdminWeek {
  id: number; week_number: number; title: string; description: string | null; target_date: string | null;
  is_current: boolean; status: string; resource_count: number; total_minutes: number; learners: number; finished: number;
}
interface VenezaResource {
  id: number; week_id: number; title: string; description: string; resource_type: string; url: string;
  est_minutes: number; order_no: number; completions: number;
}
interface VenezaSummary {
  weeks: number; current: { id: number; week_number: number; title: string; target_date: string | null } | null;
  resources: number; learners: number; completions_7d: number;
}

const KEY = ['admin', 'weekly-veneza'];
const SUGGESTED_TYPES = ['VIDEO', 'COURSE', 'ARTICLE', 'PAPER', 'BOOK', 'CODE'];

const minutes = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ''}` : `${m}m`);
const fmtDay = (d: string | null) => d
  ? new Date(d.length === 10 ? `${d}T00:00:00+05:30` : d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })
  : null;
function daysLeft(d: string | null) {
  if (!d) return null;
  const ms = new Date(d.length === 10 ? `${d}T23:59:59+05:30` : d).getTime() - Date.now();
  const n = Math.ceil(ms / 86400000);
  return n < 0 ? 'Deadline passed' : n === 0 ? 'Due today' : `${n} day${n > 1 ? 's' : ''} left`;
}
const STATUS_TONE: Record<string, 'success' | 'neutral' | 'info'> = { current: 'success', past: 'neutral', upcoming: 'info' };

// ─── Data ─────────────────────────────────────────────────────────────────────

/** A write that refreshes Weekly Veneza and the dashboard afterwards. */
function useVenezaWrite<A>(fn: (a: A) => Promise<unknown>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY });
      qc.invalidateQueries({ queryKey: ['admin', 'overview'] });
    },
  });
}

function useVeneza(weekId: number | null) {
  const weeks = useQuery<AdminWeek[]>({ queryKey: [...KEY, 'weeks'], queryFn: () => api.get(`${BASE}/weeks`, { cache: 'no-store' }) });
  const summary = useQuery<VenezaSummary>({ queryKey: [...KEY, 'summary'], queryFn: () => api.get(`${BASE}/summary`, { cache: 'no-store' }) });
  const resources = useQuery<VenezaResource[]>({
    queryKey: [...KEY, 'resources', weekId], enabled: weekId !== null,
    queryFn: () => api.get(`${BASE}/weeks/${weekId}/resources`, { cache: 'no-store' }),
  });
  const saveWeek = useVenezaWrite(({ id, body }: { id: number | null; body: unknown }) => (id ? api.patch(`${BASE}/weeks/${id}`, body) : api.post(`${BASE}/weeks`, body)));
  const deleteWeek = useVenezaWrite((id: number) => api.delete(`${BASE}/weeks/${id}`));
  const makeCurrent = useVenezaWrite((id: number) => api.post(`${BASE}/weeks/${id}/make-current`, {}));
  const saveResource = useVenezaWrite(({ id, body }: { id: number | null; body: unknown }) => (id ? api.patch(`${BASE}/resources/${id}`, body) : api.post(`${BASE}/resources`, body)));
  const deleteResource = useVenezaWrite((id: number) => api.delete(`${BASE}/resources/${id}`));
  const reorder = useVenezaWrite((ids: number[]) => api.post(`${BASE}/resources/reorder`, { ids }));
  return { weeks, summary, resources, saveWeek, deleteWeek, makeCurrent, saveResource, deleteResource, reorder };
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ManageWeeklyVenezaTab({ showToast, openConfirm }: AdminTabProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const v = useVeneza(selected);
  const weeks = useMemo(() => v.weeks.data ?? [], [v.weeks.data]);
  const s = v.summary.data;
  const [editingWeek, setEditingWeek] = useState<AdminWeek | 'new' | null>(null);
  const [editingRes, setEditingRes] = useState<VenezaResource | 'new' | null>(null);

  // Open on the live week, or the newest one.
  useEffect(() => {
    if (!weeks.length) { setSelected(null); return; }
    if (selected === null || !weeks.some((w) => w.id === selected)) setSelected((weeks.find((w) => w.is_current) ?? weeks[0]).id);
  }, [weeks, selected]);
  const week = weeks.find((w) => w.id === selected) ?? null;
  const resources = v.resources.data ?? [];

  const fail = (fallback: string) => (e: unknown) => showToast(errorMessage(e, fallback), 'error');

  const removeWeek = (w: AdminWeek) => openConfirm(`Delete week ${w.week_number}?`,
    `"${w.title}", its ${w.resource_count} resource${w.resource_count === 1 ? '' : 's'} and everyone's progress on them will be deleted. This can't be undone.`,
    async () => {
      try { await v.deleteWeek.mutateAsync(w.id); showToast(`Week ${w.week_number} deleted.`, 'success'); setEditingWeek(null); setSelected(null); }
      catch (e) { fail('Delete failed.')(e); }
    }, true);

  const goLive = (w: AdminWeek) => openConfirm(`Make week ${w.week_number} live?`,
    `"${w.title}" becomes the week shown on the site${s?.current ? `, replacing week ${s.current.week_number}` : ''}.`,
    async () => {
      try { await v.makeCurrent.mutateAsync(w.id); showToast(`Week ${w.week_number} is now live.`, 'success'); }
      catch (e) { fail("Couldn't change the live week.")(e); }
    });

  const removeResource = (r: VenezaResource) => openConfirm(`Delete ${r.title}?`,
    `It will be removed from this week${r.completions ? `, with ${r.completions} people's progress on it` : ''}. This can't be undone.`,
    async () => {
      try { await v.deleteResource.mutateAsync(r.id); showToast(`${r.title} deleted.`, 'success'); setEditingRes(null); }
      catch (e) { fail('Delete failed.')(e); }
    }, true);

  const move = async (r: VenezaResource, dir: -1 | 1) => {
    const ids = resources.map((x) => x.id);
    const i = ids.indexOf(r.id), j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    try { await v.reorder.mutateAsync(ids); } catch (e) { fail('Reordering failed.')(e); }
  };

  const columns: Column<VenezaResource>[] = [
    {
      key: 'move', header: <span className="sr-only">Order</span>, width: 'w-[64px]',
      render: (r) => {
        const i = resources.findIndex((x) => x.id === r.id);
        return (
          <div className="flex gap-0.5" onClick={(e) => e.stopPropagation()}>
            <IconButton label={`Move ${r.title} up`} disabled={i === 0 || v.reorder.isPending} onClick={() => move(r, -1)} className="w-6 h-6 disabled:opacity-30"><ArrowUp size={13} /></IconButton>
            <IconButton label={`Move ${r.title} down`} disabled={i === resources.length - 1 || v.reorder.isPending} onClick={() => move(r, 1)} className="w-6 h-6 disabled:opacity-30"><ArrowDown size={13} /></IconButton>
          </div>
        );
      },
    },
    {
      key: 'title', header: 'Resource',
      render: (r) => (
        <div className="min-w-0">
          <div className="font-medium text-foreground truncate">{r.title}</div>
          <div className="text-xs text-muted-foreground truncate">{r.description || host(r.url)}</div>
        </div>
      ),
    },
    { key: 'type', header: 'Type', width: 'w-[12%]', hideBelow: 'sm', render: (r) => <Badge>{r.resource_type.charAt(0) + r.resource_type.slice(1).toLowerCase()}</Badge> },
    { key: 'time', header: 'Time', width: 'w-[10%]', hideBelow: 'md', render: (r) => <span className="text-xs text-muted-foreground tabular-nums">{minutes(r.est_minutes)}</span> },
    { key: 'done', header: 'Finished', width: 'w-[11%]', hideBelow: 'md', align: 'right', render: (r) => <span className="text-xs tabular-nums">{r.completions}</span> },
    { key: 'link', header: 'Link', width: 'w-[16%]', hideBelow: 'lg', render: (r) => <LinkOut href={r.url} /> },
    { key: 'actions', header: <span className="sr-only">Actions</span>, width: 'w-[84px]', align: 'right',
      render: (r) => <RowActions label={r.title} onEdit={() => setEditingRes(r)} onDelete={() => removeResource(r)} /> },
  ];

  return (
    <AdminPage title="Weekly Veneza" description="A week of curated learning at a time. One week is live on the site."
      actions={<Button variant="primary" icon={<Plus size={14} />} onClick={() => setEditingWeek('new')}>Add week</Button>}>

      <StatStrip loading={!s} stats={[
        { label: 'Live week', value: s?.current ? `Week ${s.current.week_number}` : 'None', hint: s?.current ? `${s.current.title}${s.current.target_date ? ` · ${daysLeft(s.current.target_date)}` : ''}` : 'Pick a week and make it live' },
        { label: 'Weeks', value: s?.weeks ?? 0, hint: `${s?.resources ?? 0} resources in all` },
        { label: 'Learners', value: s?.learners ?? 0, hint: 'Finished at least one resource' },
        { label: 'Finished this week', value: s?.completions_7d ?? 0, hint: 'Resources ticked off in 7 days' },
      ]} />

      {v.weeks.error && (
        <div className="rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-[13px] text-danger">{errorMessage(v.weeks.error, "Couldn't load weeks.")}</div>
      )}

      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-4">
        {/* Weeks */}
        <nav aria-label="Weeks" className="rounded-lg border border-border bg-card overflow-hidden flex flex-col max-h-[320px] lg:max-h-none">
          <div className="h-10 px-3 flex items-center justify-between border-b border-border text-xs text-muted-foreground shrink-0">
            <span>Weeks</span><span className="tabular-nums">{weeks.length}</span>
          </div>
          <ul className="overflow-y-auto divide-y divide-border">
            {v.weeks.isLoading && Array.from({ length: 4 }, (_, i) => <li key={i} className="h-14 m-2 rounded bg-muted animate-pulse" />)}
            {!v.weeks.isLoading && !weeks.length && (
              <li className="px-4 py-8 text-center text-[13px] text-muted-foreground">No weeks yet.</li>
            )}
            {weeks.map((w) => (
              <li key={w.id}>
                <button onClick={() => setSelected(w.id)} aria-current={w.id === selected}
                  className={cx('w-full text-left px-3 py-2.5 flex items-start gap-3 transition-colors',
                    w.id === selected ? 'bg-muted' : 'hover:bg-muted/50')}>
                  <span className={cx('mt-0.5 w-8 h-8 rounded-md flex items-center justify-center text-xs font-semibold tabular-nums shrink-0',
                    w.is_current ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground border border-border')}>{w.week_number}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-medium text-foreground truncate">{w.title.replace(/^week\s*\d+\s*[:\-–]\s*/i, '')}</span>
                    <span className="block text-[11px] text-muted-foreground truncate">
                      {w.is_current ? 'Live now · ' : ''}{w.resource_count} resources · {w.learners} learners
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Selected week */}
        <div className="min-h-0 flex flex-col gap-3 min-w-0">
          {week ? (
            <>
              <section className="rounded-lg border border-border bg-card px-4 py-3.5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs text-muted-foreground">Week {week.week_number}</span>
                      <Badge tone={STATUS_TONE[week.status] ?? 'neutral'}>{week.is_current ? 'Live' : week.status.charAt(0).toUpperCase() + week.status.slice(1)}</Badge>
                    </div>
                    <h2 className="text-[15px] font-semibold text-foreground">{week.title}</h2>
                    {week.description && <p className="text-[13px] text-muted-foreground mt-1 max-w-2xl line-clamp-2">{week.description}</p>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {!week.is_current && <Button icon={<Radio size={13} />} onClick={() => goLive(week)} loading={v.makeCurrent.isPending}>Make live</Button>}
                    <Button icon={<Pencil size={13} />} onClick={() => setEditingWeek(week)}>Edit week</Button>
                  </div>
                </div>
                <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
                  <div className="inline-flex items-center gap-1.5"><CalendarClock size={13} /><dt className="sr-only">Deadline</dt>
                    <dd>{week.target_date ? `${fmtDay(week.target_date)} · ${daysLeft(week.target_date)}` : 'No deadline'}</dd></div>
                  <div className="inline-flex items-center gap-1.5"><Clock size={13} /><dt className="sr-only">Time</dt><dd>{minutes(week.total_minutes)} of learning</dd></div>
                  <div className="inline-flex items-center gap-1.5"><Users size={13} /><dt className="sr-only">Learners</dt>
                    <dd>{week.learners} started · {week.finished} finished everything</dd></div>
                </dl>
              </section>

              <div className="flex items-center justify-between">
                <h3 className="text-[13px] font-semibold text-foreground">Resources <span className="text-muted-foreground font-normal tabular-nums">{resources.length}</span></h3>
                <Button icon={<Plus size={13} />} onClick={() => setEditingRes('new')}>Add resource</Button>
              </div>

              <DataTable<VenezaResource>
                columns={columns}
                rows={resources}
                rowKey={(r) => r.id}
                loading={v.resources.isLoading}
                refreshing={(v.resources.isFetching && !v.resources.isLoading) || v.reorder.isPending}
                error={v.resources.error ? errorMessage(v.resources.error, "Couldn't load this week's resources.") : null}
                empty="No resources in this week yet."
                onRowClick={setEditingRes}
              />
            </>
          ) : !v.weeks.isLoading && (
            <div className="flex-1 rounded-lg border border-dashed border-border flex flex-col items-center justify-center gap-3 py-16 text-[13px] text-muted-foreground">
              Add the first week to start Weekly Veneza.
              <Button variant="primary" icon={<Plus size={14} />} onClick={() => setEditingWeek('new')}>Add week</Button>
            </div>
          )}
        </div>
      </div>

      <WeekDrawer editing={editingWeek} nextNumber={(weeks[0]?.week_number ?? 0) + 1} onClose={() => setEditingWeek(null)} onDelete={removeWeek}
        save={async (id, body) => {
          const saved = await v.saveWeek.mutateAsync({ id, body }) as AdminWeek;
          showToast(id ? 'Week saved.' : `Week ${saved.week_number} added.`, 'success');
          setEditingWeek(null);
          setSelected(saved.id);
        }} />
      <ResourceDrawer editing={editingRes} week={week} onClose={() => setEditingRes(null)} onDelete={removeResource}
        save={async (id, body) => {
          await v.saveResource.mutateAsync({ id, body });
          showToast(id ? 'Resource saved.' : 'Resource added.', 'success');
          setEditingRes(null);
        }} />
    </AdminPage>
  );
}

// ─── Drawers ──────────────────────────────────────────────────────────────────

type WeekForm = { week_number: string; title: string; description: string; target_date: string; is_current: boolean };

function WeekDrawer({ editing, nextNumber, onClose, onDelete, save }: {
  editing: AdminWeek | 'new' | null; nextNumber: number; onClose: () => void; onDelete: (w: AdminWeek) => void;
  save: (id: number | null, body: Record<string, unknown>) => Promise<void>;
}) {
  const empty = useMemo<WeekForm>(() => ({
    week_number: String(nextNumber), title: '', description: '', is_current: false,
    target_date: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
  }), [nextNumber]);
  const f = useEditForm<AdminWeek, WeekForm>(editing, empty, (w) => ({
    week_number: String(w.week_number), title: w.title, description: w.description ?? '',
    target_date: w.target_date ? w.target_date.slice(0, 10) : '', is_current: w.is_current,
  }));
  const check = () => {
    const e: Record<string, string> = {};
    if (!/^\d+$/.test(f.form.week_number.trim())) e.week_number = 'A number, like 12.';
    if (!f.form.title.trim()) e.title = 'Title is required.';
    return e;
  };
  const submit = f.submit(() => save(f.row?.id ?? null, {
    ...f.form, week_number: Number(f.form.week_number), target_date: f.form.target_date || null,
    // Going live happens with "Make live"; a new week can go live straight away.
    is_current: f.row ? undefined : f.form.is_current,
  }), check);

  return (
    <Drawer open={editing !== null} onClose={onClose}
      title={f.row ? `Week ${f.row.week_number}` : 'Add week'}
      description={f.row ? f.row.title : 'Add its resources after saving.'}
      footer={<>
        {f.row && <Button variant="danger" className="mr-auto" icon={<Trash2 size={13} />} onClick={() => onDelete(f.row!)}>Delete</Button>}
        {f.formError && <span className="text-xs text-danger mr-2 truncate">{f.formError}</span>}
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" type="submit" form="week-form" loading={f.saving}>{f.row ? 'Save changes' : 'Add week'}</Button>
      </>}>
      <form id="week-form" onSubmit={submit}>
        <FormSection title="Week">
          <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-3">
            <Field label="Number" required error={f.errors.week_number}><Input {...f.text('week_number')} inputMode="numeric" /></Field>
            <Field label="Title" required error={f.errors.title}><Input {...f.text('title')} placeholder="e.g. Transformers from scratch" /></Field>
          </div>
          <Field label="Description" error={f.errors.description} hint="Shown above the week's resources."><Textarea {...f.text('description')} rows={4} /></Field>
          <Field label="Deadline" error={f.errors.target_date} hint="The countdown on the site runs to the end of this day.">
            <Input {...f.text('target_date')} type="date" />
          </Field>
          {!f.row && (
            <label className="flex items-center gap-2 text-[13px] text-foreground">
              <input type="checkbox" checked={f.form.is_current} onChange={(e) => f.set('is_current')(e.target.checked)} className="accent-foreground" />
              Make this the live week now
            </label>
          )}
        </FormSection>
      </form>
    </Drawer>
  );
}

type ResForm = { title: string; description: string; resource_type: string; url: string; est_minutes: string };
const EMPTY_RES: ResForm = { title: '', description: '', resource_type: 'VIDEO', url: '', est_minutes: '45' };

function ResourceDrawer({ editing, week, onClose, onDelete, save }: {
  editing: VenezaResource | 'new' | null; week: AdminWeek | null; onClose: () => void; onDelete: (r: VenezaResource) => void;
  save: (id: number | null, body: Record<string, unknown>) => Promise<void>;
}) {
  const f = useEditForm<VenezaResource, ResForm>(editing, EMPTY_RES, (r) => ({
    title: r.title, description: r.description, resource_type: r.resource_type, url: r.url, est_minutes: String(r.est_minutes),
  }));
  const check = () => {
    const e: Record<string, string> = {};
    if (!f.form.title.trim()) e.title = 'Title is required.';
    if (!f.form.url.trim()) e.url = 'Link is required.';
    if (!f.form.resource_type.trim()) e.resource_type = 'Type is required.';
    if (!/^\d+$/.test(f.form.est_minutes.trim()) || Number(f.form.est_minutes) < 1) e.est_minutes = 'Minutes, like 45.';
    return e;
  };
  const submit = f.submit(() => save(f.row?.id ?? null, {
    ...f.form, est_minutes: Number(f.form.est_minutes), ...(f.row ? {} : { week_id: week?.id }),
  }), check);

  return (
    <Drawer open={editing !== null} onClose={onClose}
      title={f.row ? f.row.title : 'Add resource'}
      description={week ? `Week ${week.week_number} · ${week.title}` : undefined}
      footer={<>
        {f.row && <Button variant="danger" className="mr-auto" icon={<Trash2 size={13} />} onClick={() => onDelete(f.row!)}>Delete</Button>}
        {f.formError && <span className="text-xs text-danger mr-2 truncate">{f.formError}</span>}
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" type="submit" form="veneza-resource-form" loading={f.saving}>{f.row ? 'Save changes' : 'Add resource'}</Button>
      </>}>
      <form id="veneza-resource-form" onSubmit={submit}>
        <FormSection title="Resource">
          <Field label="Title" required error={f.errors.title}><Input {...f.text('title')} placeholder="e.g. Let's build GPT from scratch" /></Field>
          <Field label="Description" error={f.errors.description}><Textarea {...f.text('description')} rows={3} placeholder="What to focus on" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Type" required error={f.errors.resource_type}>
              <Input {...f.text('resource_type')} list="veneza-types" className="uppercase" />
              <datalist id="veneza-types">{SUGGESTED_TYPES.map((t) => <option key={t} value={t} />)}</datalist>
            </Field>
            <Field label="Time (minutes)" required error={f.errors.est_minutes}><Input {...f.text('est_minutes')} inputMode="numeric" /></Field>
          </div>
        </FormSection>
        <FormSection title="Link">
          <Field label="URL" required error={f.errors.url}
            hint={f.form.url && !f.errors.url ? <a href={f.form.url} target="_blank" rel="noreferrer" className="underline">{host(f.form.url)}</a> : undefined}>
            <Input {...f.text('url')} placeholder="https://…" />
          </Field>
        </FormSection>
      </form>
    </Drawer>
  );
}
