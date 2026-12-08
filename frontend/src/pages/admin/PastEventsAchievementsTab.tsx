/**
 * Past Events & Achievements: the events archive and the club's achievements wall.
 * Backed by /api/admin/past-events and /api/admin/achievements (backend/admin_api/showcase.py).
 */
import { useEffect, useMemo, useState } from 'react';
import { Award, Medal, Plus, Star, Trash2, Trophy, Users } from 'lucide-react';
import {
  AdminPage, PageTabs, StatStrip, Toolbar, Segmented, SearchInput, FilterSelect, DataTable, Pagination, Drawer,
  Column, SortState,
} from './ui/layout';
import { Badge, Button, Field, FormSection, Input, LinkOut, RowActions, Select, Textarea, Thumb } from './ui/primitives';
import { useEditForm } from './ui/useEditForm';
import { useReorder } from './ui/reorder';
import { AdminTabProps, errorMessage, fmtDate, useAdminList, useAdminSummary, useAdminWrites, useDebounced } from './adminApi';

const PAGE_SIZE = 50;

// ─── Types (backend/admin_api/showcase.py) ────────────────────────────────────

interface AdminPastEvent {
  id: number; title: string | null; description: string | null; category: string | null; date_label: string | null;
  image_url: string | null; speaker: string | null; participants: number | null; sort_order: number | null;
  winners: string | null; winner_link: string | null; created_at: string;
}
interface PastEventsSummary { total: number; participants: number; with_winners: number; without_image: number; categories: { name: string; count: number }[] }

interface AdminAchievement {
  id: number; title: string | null; student: string | null; description: string | null; category: string | null;
  icon: string | null; image_url: string | null; created_at: string;
}
interface AchievementsSummary { total: number; with_image: number; categories: { name: string; count: number }[] }

const EVENT_CATEGORIES = ['workshop', 'hackathon', 'competition', 'seminar', 'talk', 'bootcamp', 'webinar', 'other'];
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const ICONS = { Award, Trophy, Medal, Star } as const;
type IconName = keyof typeof ICONS;

// ─── Past events ──────────────────────────────────────────────────────────────

type WinnersFilter = 'all' | 'winners' | 'nowinners';

function PastEventsView({ showToast, openConfirm, editing, setEditing }: AdminTabProps & {
  editing: AdminPastEvent | 'new' | null; setEditing: (e: AdminPastEvent | 'new' | null) => void;
}) {
  const [winners, setWinners] = useState<WinnersFilter>('all');
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortState>({ key: 'order', order: 'asc' });
  const [page, setPage] = useState(1);
  const q = useDebounced(search);
  useEffect(() => setPage(1), [winners, category, q, sort]);

  const siteOrder = sort.key === 'order' && sort.order === 'asc';
  const list = useAdminList<AdminPastEvent>('past-events', {
    q, category: category === 'all' ? null : category, has_winners: winners === 'all' ? null : winners === 'winners',
    // "Order" ascending is the public page's own order (sort order, then newest).
    sort: siteOrder ? null : sort.key, order: siteOrder ? null : sort.order, page, page_size: PAGE_SIZE,
  });
  const summary = useAdminSummary<PastEventsSummary>('past-events');
  const writes = useAdminWrites<AdminPastEvent>('past-events', [['admin', 'overview']]);
  const s = summary.data;
  const rows = list.data?.items ?? [];
  const reorder = useReorder<AdminPastEvent>('past-events', rows, writes.reorder, (m) => showToast(m, 'error'), (e) => e.title || 'event');

  const remove = (e: AdminPastEvent) => openConfirm(`Delete ${e.title || 'this event'}?`, "It will be removed from the Past Events page. This can't be undone.", async () => {
    try {
      await writes.remove.mutateAsync(e.id);
      showToast('Past event deleted.', 'success');
      setEditing(null);
    } catch (err) { showToast(errorMessage(err, 'Delete failed.'), 'error'); }
  }, true);

  const columns: Column<AdminPastEvent>[] = [
    ...(siteOrder && !q ? [reorder.column] : []),
    {
      key: 'title', header: 'Event', sortKey: 'title',
      render: (e) => (
        <div className="flex items-center gap-3 min-w-0">
          <Thumb src={e.image_url} />
          <div className="min-w-0">
            <div className="font-medium text-foreground truncate">{e.title || 'Untitled'}</div>
            <div className="text-xs text-muted-foreground truncate">{[e.date_label, e.speaker].filter(Boolean).join(' · ') || 'No date'}</div>
          </div>
        </div>
      ),
    },
    { key: 'category', header: 'Category', width: 'w-[13%]', hideBelow: 'sm', render: (e) => e.category ? <Badge>{capital(e.category)}</Badge> : <span className="text-xs text-muted-foreground">—</span> },
    { key: 'participants', header: 'People', sortKey: 'participants', width: 'w-[9%]', hideBelow: 'md', align: 'right',
      render: (e) => <span className="text-xs tabular-nums">{e.participants ?? <span className="text-muted-foreground">—</span>}</span> },
    {
      key: 'winners', header: 'Winners', width: 'w-[22%]', hideBelow: 'lg',
      render: (e) => e.winners
        ? <div className="min-w-0"><div className="text-xs text-foreground truncate" title={e.winners}>{e.winners}</div>{e.winner_link && <LinkOut href={e.winner_link} />}</div>
        : <span className="text-xs text-muted-foreground">—</span>,
    },
    { key: 'actions', header: <span className="sr-only">Actions</span>, width: 'w-[84px]', align: 'right',
      render: (e) => <RowActions label={e.title || 'event'} onEdit={() => setEditing(e)} onDelete={() => remove(e)} /> },
  ];

  const data = list.data;
  return (
    <>
      <StatStrip loading={!s} stats={[
        { label: 'Past events', value: s?.total ?? 0, hint: s?.categories.slice(0, 3).map((c) => `${c.count} ${c.name}`).join(' · ') },
        { label: 'People reached', value: s?.participants.toLocaleString('en-IN') ?? 0, hint: 'Participants across all events' },
        { label: 'With winners', value: s?.with_winners ?? 0, hint: 'Show results on the page' },
        { label: 'Missing a photo', value: s?.without_image ?? 0, hint: s && s.without_image ? 'Add one so the card looks complete' : 'All have photos' },
      ]} />

      <Toolbar>
        <Segmented<WinnersFilter> value={winners} onChange={setWinners} options={[
          { id: 'all', label: 'All', count: s?.total },
          { id: 'winners', label: 'With winners', count: s?.with_winners },
          { id: 'nowinners', label: 'No winners', count: s ? s.total - s.with_winners : undefined },
        ]} />
        <FilterSelect label="Category" value={category} onChange={setCategory} options={[
          { id: 'all', label: 'Any category' },
          ...(s?.categories ?? []).map((c) => ({ id: c.name, label: `${capital(c.name)} (${c.count})` })),
        ]} />
        <SearchInput className="w-full sm:w-64 sm:ml-auto" value={search} onChange={setSearch} placeholder="Search title, speaker, winners" />
      </Toolbar>

      <DataTable<AdminPastEvent>
        columns={columns}
        rows={rows}
        rowKey={(e) => e.id}
        loading={list.isLoading}
        refreshing={(list.isFetching && !list.isLoading) || reorder.busy}
        error={list.error ? errorMessage(list.error, "Couldn't load past events.") : null}
        empty={search || winners !== 'all' || category !== 'all' ? 'No past events match these filters.' : 'No past events yet. Add the first one.'}
        sort={sort}
        onSort={setSort}
        onRowClick={setEditing}
        footer={data && <Pagination page={data.page} pages={data.pages} total={data.total} pageSize={data.page_size} onPage={setPage} />}
      />

      <PastEventDrawer editing={editing} categories={s?.categories.map((c) => c.name) ?? []} onClose={() => setEditing(null)} onDelete={remove}
        save={async (id, body) => {
          if (id) await writes.update.mutateAsync({ id, body });
          else await writes.create.mutateAsync(body);
          showToast(id ? 'Past event saved.' : 'Past event added.', 'success');
          setEditing(null);
        }} />
    </>
  );
}

type PastEventForm = {
  title: string; category: string; date_label: string; speaker: string; participants: string;
  description: string; image_url: string; winners: string; winner_link: string;
};
const EMPTY_PAST: PastEventForm = { title: '', category: 'workshop', date_label: '', speaker: '', participants: '', description: '', image_url: '', winners: '', winner_link: '' };

function PastEventDrawer({ editing, categories, onClose, onDelete, save }: {
  editing: AdminPastEvent | 'new' | null; categories: string[]; onClose: () => void; onDelete: (e: AdminPastEvent) => void;
  save: (id: number | null, body: Record<string, unknown>) => Promise<void>;
}) {
  const f = useEditForm<AdminPastEvent, PastEventForm>(editing, EMPTY_PAST, (e) => ({
    title: e.title ?? '', category: e.category ?? '', date_label: e.date_label ?? '', speaker: e.speaker ?? '',
    participants: e.participants == null ? '' : String(e.participants), description: e.description ?? '',
    image_url: e.image_url ?? '', winners: e.winners ?? '', winner_link: e.winner_link ?? '',
  }));
  const cats = useMemo(() => Array.from(new Set([...categories, ...EVENT_CATEGORIES])), [categories]);
  const check = () => {
    const e: Record<string, string> = {};
    if (!f.form.title.trim()) e.title = 'Title is required.';
    if (f.form.participants && !/^\d+$/.test(f.form.participants.trim())) e.participants = 'A whole number, like 120.';
    return e;
  };
  const submit = f.submit(() => save(f.row?.id ?? null, {
    ...f.form, participants: f.form.participants.trim() ? Number(f.form.participants) : null,
  }), check);

  return (
    <Drawer open={editing !== null} onClose={onClose}
      title={f.row ? (f.row.title || 'Untitled') : 'Add past event'}
      description={f.row ? `Added ${fmtDate(f.row.created_at)}` : 'Shown on the Past Events page once saved.'}
      footer={<>
        {f.row && <Button variant="danger" className="mr-auto" icon={<Trash2 size={13} />} onClick={() => onDelete(f.row!)}>Delete</Button>}
        {f.formError && <span className="text-xs text-danger mr-2 truncate">{f.formError}</span>}
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" type="submit" form="past-event-form" loading={f.saving}>{f.row ? 'Save changes' : 'Add event'}</Button>
      </>}>
      <form id="past-event-form" onSubmit={submit}>
        <FormSection title="Event">
          <Field label="Title" required error={f.errors.title}><Input {...f.text('title')} placeholder="e.g. BuildNight '26 — HackerRank × AI Club" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Category" error={f.errors.category}>
              <Input {...f.text('category')} list="past-event-categories" placeholder="workshop" />
              <datalist id="past-event-categories">{cats.map((c) => <option key={c} value={c} />)}</datalist>
            </Field>
            <Field label="When" error={f.errors.date_label} hint="As shown on the card"><Input {...f.text('date_label')} placeholder="e.g. August 2026" /></Field>
            <Field label="Speaker" error={f.errors.speaker}><Input {...f.text('speaker')} placeholder="Optional" /></Field>
            <Field label="Participants" error={f.errors.participants}><Input {...f.text('participants')} inputMode="numeric" placeholder="e.g. 120" /></Field>
          </div>
          <Field label="Description" error={f.errors.description}><Textarea {...f.text('description')} rows={4} placeholder="What happened, who came, what was built" /></Field>
        </FormSection>
        <FormSection title="Photo">
          <Field label="Image URL" error={f.errors.image_url}><Input {...f.text('image_url')} placeholder="https://…/photo.jpg" /></Field>
          {f.form.image_url && !f.errors.image_url && <Thumb src={f.form.image_url} className="w-full h-44" />}
        </FormSection>
        <FormSection title="Results" description="Leave empty for talks and workshops.">
          <Field label="Winners" error={f.errors.winners}><Textarea {...f.text('winners')} rows={2} placeholder="e.g. Team Nova, Team Orbit" /></Field>
          <Field label="Results link" error={f.errors.winner_link}><Input {...f.text('winner_link')} placeholder="https://…" /></Field>
        </FormSection>
      </form>
    </Drawer>
  );
}

// ─── Achievements ─────────────────────────────────────────────────────────────

function AchievementIcon({ name, size = 15 }: { name: string | null; size?: number }) {
  const Icon = ICONS[(name as IconName) in ICONS ? (name as IconName) : 'Award'];
  return (
    <div className="w-8 h-8 rounded-md bg-warning/10 text-warning flex items-center justify-center shrink-0">
      <Icon size={size} />
    </div>
  );
}

function AchievementsView({ showToast, openConfirm, editing, setEditing }: AdminTabProps & {
  editing: AdminAchievement | 'new' | null; setEditing: (a: AdminAchievement | 'new' | null) => void;
}) {
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortState>({ key: 'created', order: 'desc' });
  const [page, setPage] = useState(1);
  const q = useDebounced(search);
  useEffect(() => setPage(1), [category, q, sort]);

  const list = useAdminList<AdminAchievement>('achievements', {
    q, category: category === 'all' ? null : category, sort: sort.key, order: sort.order, page, page_size: PAGE_SIZE,
  });
  const summary = useAdminSummary<AchievementsSummary>('achievements');
  const writes = useAdminWrites<AdminAchievement>('achievements', [['admin', 'overview']]);
  const s = summary.data;

  const remove = (a: AdminAchievement) => openConfirm(`Delete ${a.title || 'this achievement'}?`, "It will be removed from the achievements wall. This can't be undone.", async () => {
    try {
      await writes.remove.mutateAsync(a.id);
      showToast('Achievement deleted.', 'success');
      setEditing(null);
    } catch (e) { showToast(errorMessage(e, 'Delete failed.'), 'error'); }
  }, true);

  const columns: Column<AdminAchievement>[] = [
    {
      key: 'title', header: 'Achievement', sortKey: 'title',
      render: (a) => (
        <div className="flex items-center gap-3 min-w-0">
          <AchievementIcon name={a.icon} />
          <div className="min-w-0">
            <div className="font-medium text-foreground truncate">{a.title || 'Untitled'}</div>
            <div className="text-xs text-muted-foreground truncate">{a.description || 'No description'}</div>
          </div>
        </div>
      ),
    },
    { key: 'student', header: 'Who', sortKey: 'student', width: 'w-[22%]', hideBelow: 'sm',
      render: (a) => <span className="inline-flex items-center gap-1.5 text-xs text-foreground min-w-0"><Users size={12} className="text-muted-foreground shrink-0" /><span className="truncate">{a.student || '—'}</span></span> },
    { key: 'category', header: 'Category', width: 'w-[16%]', hideBelow: 'md', render: (a) => a.category ? <Badge className="max-w-full truncate">{a.category}</Badge> : <span className="text-xs text-muted-foreground">—</span> },
    { key: 'created', header: 'Added', sortKey: 'created', width: 'w-[12%]', hideBelow: 'lg', render: (a) => <span className="text-xs text-muted-foreground">{fmtDate(a.created_at)}</span> },
    { key: 'actions', header: <span className="sr-only">Actions</span>, width: 'w-[84px]', align: 'right',
      render: (a) => <RowActions label={a.title || 'achievement'} onEdit={() => setEditing(a)} onDelete={() => remove(a)} /> },
  ];

  const data = list.data;
  return (
    <>
      <StatStrip loading={!s} stats={[
        { label: 'Achievements', value: s?.total ?? 0, hint: 'On the achievements wall, newest first' },
        { label: 'Categories', value: s?.categories.length ?? 0, hint: s?.categories.slice(0, 3).map((c) => c.name).join(', ') },
        { label: 'With a photo', value: s?.with_image ?? 0, hint: s ? `${s.total - s.with_image} show only the icon` : '' },
      ]} />

      <Toolbar>
        <FilterSelect label="Category" value={category} onChange={setCategory} options={[
          { id: 'all', label: 'Any category' },
          ...(s?.categories ?? []).map((c) => ({ id: c.name, label: `${c.name} (${c.count})` })),
        ]} />
        <SearchInput className="w-full sm:w-64 sm:ml-auto" value={search} onChange={setSearch} placeholder="Search title, student, category" />
      </Toolbar>

      <DataTable<AdminAchievement>
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(a) => a.id}
        loading={list.isLoading}
        refreshing={list.isFetching && !list.isLoading}
        error={list.error ? errorMessage(list.error, "Couldn't load achievements.") : null}
        empty={search || category !== 'all' ? 'No achievements match these filters.' : 'No achievements yet. Add the first one.'}
        sort={sort}
        onSort={setSort}
        onRowClick={setEditing}
        footer={data && <Pagination page={data.page} pages={data.pages} total={data.total} pageSize={data.page_size} onPage={setPage} />}
      />

      <AchievementDrawer editing={editing} categories={s?.categories.map((c) => c.name) ?? []} onClose={() => setEditing(null)} onDelete={remove}
        save={async (id, body) => {
          if (id) await writes.update.mutateAsync({ id, body });
          else await writes.create.mutateAsync(body);
          showToast(id ? 'Achievement saved.' : 'Achievement added.', 'success');
          setEditing(null);
        }} />
    </>
  );
}

type AchievementForm = { title: string; student: string; category: string; icon: string; description: string; image_url: string };
const EMPTY_ACH: AchievementForm = { title: '', student: '', category: '', icon: 'Award', description: '', image_url: '' };

function AchievementDrawer({ editing, categories, onClose, onDelete, save }: {
  editing: AdminAchievement | 'new' | null; categories: string[]; onClose: () => void; onDelete: (a: AdminAchievement) => void;
  save: (id: number | null, body: AchievementForm) => Promise<void>;
}) {
  const f = useEditForm<AdminAchievement, AchievementForm>(editing, EMPTY_ACH, (a) => ({
    title: a.title ?? '', student: a.student ?? '', category: a.category ?? '', icon: a.icon ?? 'Award',
    description: a.description ?? '', image_url: a.image_url ?? '',
  }));
  const submit = f.submit(() => save(f.row?.id ?? null, f.form), () => (f.form.title.trim() ? {} : { title: 'Title is required.' }));

  return (
    <Drawer open={editing !== null} onClose={onClose}
      title={f.row ? (f.row.title || 'Untitled') : 'Add achievement'}
      description={f.row ? `Added ${fmtDate(f.row.created_at)}` : 'Shown on the achievements wall once saved.'}
      footer={<>
        {f.row && <Button variant="danger" className="mr-auto" icon={<Trash2 size={13} />} onClick={() => onDelete(f.row!)}>Delete</Button>}
        {f.formError && <span className="text-xs text-danger mr-2 truncate">{f.formError}</span>}
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" type="submit" form="achievement-form" loading={f.saving}>{f.row ? 'Save changes' : 'Add achievement'}</Button>
      </>}>
      <form id="achievement-form" onSubmit={submit}>
        <FormSection title="Achievement">
          <Field label="Title" required error={f.errors.title}><Input {...f.text('title')} placeholder="e.g. ICPC Asia Regionals finalist" /></Field>
          <Field label="Who" error={f.errors.student} hint="Student or team names"><Input {...f.text('student')} placeholder="e.g. Asha Patel, Ravi Shah" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Category" error={f.errors.category}>
              <Input {...f.text('category')} list="achievement-categories" placeholder="e.g. Hackathon" />
              <datalist id="achievement-categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
            </Field>
            <Field label="Icon" error={f.errors.icon}>
              <div className="flex items-center gap-2">
                <AchievementIcon name={f.form.icon} />
                <Select {...f.text('icon')}>{Object.keys(ICONS).map((i) => <option key={i} value={i}>{i}</option>)}</Select>
              </div>
            </Field>
          </div>
          <Field label="Description" error={f.errors.description}><Textarea {...f.text('description')} rows={3} /></Field>
        </FormSection>
        <FormSection title="Photo">
          <Field label="Image URL" error={f.errors.image_url}><Input {...f.text('image_url')} placeholder="https://…/photo.jpg" /></Field>
          {f.form.image_url && !f.errors.image_url && <Thumb src={f.form.image_url} className="w-full h-44" />}
        </FormSection>
      </form>
    </Drawer>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

type Subtab = 'events' | 'achievements';

export default function PastEventsAchievementsTab(props: AdminTabProps) {
  const [tab, setTab] = useState<Subtab>('events');
  const [editingEvent, setEditingEvent] = useState<AdminPastEvent | 'new' | null>(null);
  const [editingAch, setEditingAch] = useState<AdminAchievement | 'new' | null>(null);
  const events = useAdminSummary<PastEventsSummary>('past-events');
  const achievements = useAdminSummary<AchievementsSummary>('achievements');

  return (
    <AdminPage title="Past Events & Achievements" description="The events archive, and what club members have won."
      actions={
        <Button variant="primary" icon={<Plus size={14} />}
          onClick={() => (tab === 'events' ? setEditingEvent('new') : setEditingAch('new'))}>
          {tab === 'events' ? 'Add past event' : 'Add achievement'}
        </Button>
      }>
      <PageTabs<Subtab> value={tab} onChange={setTab} tabs={[
        { id: 'events', label: 'Past events', count: events.data?.total },
        { id: 'achievements', label: 'Achievements', count: achievements.data?.total },
      ]} />
      {tab === 'events'
        ? <PastEventsView {...props} editing={editingEvent} setEditing={setEditingEvent} />
        : <AchievementsView {...props} editing={editingAch} setEditing={setEditingAch} />}
    </AdminPage>
  );
}
