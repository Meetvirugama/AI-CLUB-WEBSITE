/**
 * Registrations: everyone who registered, for one event or all of them, with each registration's answers.
 * Lists from /api/admin/registrations (+ /summary); one registration from /api/admin/registrations/{id}.
 */
import { useEffect, useState } from 'react';
import { Download, FileText, Trash2, Users } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { AdminPage, StatStrip, Toolbar, Segmented, SearchInput, DataTable, Pagination, Drawer, Spinner, Column, SortState } from './ui/layout';
import { Avatar, Badge, Button, Field, Input, Select, cx } from './ui/primitives';
import { AdminTabProps, errorMessage, useAdminList, useDebounced } from './adminApi';
import { api } from '../../lib/apiClient';
import { getApiUrl } from '../../lib/api';
import {
  RegistrationDetail, RegistrationRow, RegistrationsSummary, eventDates, exportRegistrationsCsv, fmtDateTime,
  useEventOptions, useRegistrationDetail, useRegistrationWrites,
} from './events/eventsApi';

type Kind = 'all' | 'team' | 'individual';

interface Props extends AdminTabProps {
  eventId: number | null;
  setEventId: (id: number | null) => void;
}

export default function RegistrationsTab({ showToast, openConfirm, eventId, setEventId }: Props) {
  const events = useEventOptions();
  const event = events.data?.find((e) => e.id === eventId) ?? null;
  const [kind, setKind] = useState<Kind>('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortState>({ key: 'registered', order: 'desc' });
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<number | null>(null);
  const [exporting, setExporting] = useState(false);
  const q = useDebounced(search);
  useEffect(() => setPage(1), [eventId, kind, q, sort]);

  const list = useAdminList<RegistrationRow>('registrations', {
    event_id: eventId, kind: kind === 'all' ? null : kind, q, sort: sort.key, order: sort.order, page, page_size: 50,
  });
  const summary = useQuery({
    queryKey: ['admin', 'registrations', 'summary', eventId],
    queryFn: () => api.get<RegistrationsSummary>(`/api/admin/registrations/summary${eventId ? `?event_id=${eventId}` : ''}`, { cache: 'no-store' }),
    staleTime: 15_000,
  });
  const writes = useRegistrationWrites();
  const s = summary.data;

  const remove = (r: Pick<RegistrationRow, 'id' | 'user_name' | 'event_title'>) => openConfirm(`Delete ${r.user_name}'s registration?`,
    `They'll be removed from ${r.event_title}, with their answers, team and uploaded files. This can't be undone.`,
    async () => {
      try { await writes.remove.mutateAsync(r.id); showToast('Registration deleted.', 'success'); setOpenId(null); }
      catch (e) { showToast(errorMessage(e, 'Delete failed.'), 'error'); }
    }, true);

  const exportCsv = async () => {
    if (!event) return;
    setExporting(true);
    try { await exportRegistrationsCsv(event.id, event.title || 'event'); }
    catch (e) { showToast(errorMessage(e, 'Export failed.'), 'error'); }
    finally { setExporting(false); }
  };

  const columns: Column<RegistrationRow>[] = [
    {
      key: 'name', header: 'Registrant', sortKey: 'name',
      render: (r) => (
        <div className="flex items-center gap-3 min-w-0">
          <Avatar name={r.user_name} size={28} />
          <div className="min-w-0">
            <div className="font-medium text-foreground truncate">{r.user_name}</div>
            <div className="text-xs text-muted-foreground truncate">{r.user_email}</div>
          </div>
        </div>
      ),
    },
    ...(eventId ? [] : [{
      key: 'event', header: 'Event', sortKey: 'event', width: 'w-[24%]', hideBelow: 'md' as const,
      render: (r: RegistrationRow) => <span className="text-xs text-foreground truncate block">{r.event_title}</span>,
    }]),
    {
      key: 'team', header: 'Team', width: 'w-[20%]', hideBelow: 'sm',
      render: (r) => r.team_name
        ? <span className="inline-flex items-center gap-1.5 text-xs text-foreground min-w-0"><Users size={12} className="text-muted-foreground shrink-0" /><span className="truncate">{r.team_name}</span><span className="text-muted-foreground shrink-0">· {r.team_size}</span></span>
        : <span className="text-xs text-muted-foreground">Individual</span>,
    },
    { key: 'registered', header: 'Registered', sortKey: 'registered', width: 'w-[18%]', hideBelow: 'lg', render: (r) => <span className="text-xs text-muted-foreground">{fmtDateTime(r.registered_at)}</span> },
    {
      key: 'actions', header: <span className="sr-only">Actions</span>, width: 'w-[56px]', align: 'right',
      render: (r) => (
        <button aria-label={`Delete ${r.user_name}'s registration`} onClick={(e) => { e.stopPropagation(); remove(r); }}
          className="w-7 h-7 inline-flex items-center justify-center rounded-md text-muted-foreground opacity-60 group-hover:opacity-100 hover:text-danger hover:bg-muted">
          <Trash2 size={14} />
        </button>
      ),
    },
  ];

  const data = list.data;
  const filtered = !!(search || kind !== 'all');
  return (
    <AdminPage title="Registrations" description={event ? `${event.title} · ${eventDates(event)}` : 'Everyone who registered, across all events.'}
      actions={<>
        <Select aria-label="Event" value={eventId ?? ''} onChange={(e) => setEventId(e.target.value ? Number(e.target.value) : null)} className="h-8 w-64 text-xs">
          <option value="">All events</option>
          {(events.data ?? []).map((e) => <option key={e.id} value={e.id}>{e.title || 'Untitled'} · {e.registration_count}</option>)}
        </Select>
        <Button icon={<Download size={14} />} onClick={exportCsv} loading={exporting} disabled={!event}
          title={event ? 'Download every registration for this event' : 'Choose an event to export'}>Export CSV</Button>
      </>}>
      <StatStrip loading={!s} stats={[
        { label: 'Registrations', value: s?.total ?? 0, hint: event ? 'For this event' : 'All events' },
        { label: 'Last 7 days', value: s?.last_7d ?? 0, hint: <MiniBars days={s?.by_day ?? []} /> },
        { label: 'Teams', value: s?.teams ?? 0, hint: s && s.teams ? `${+((s.people - (s.total - s.teams)) / s.teams).toFixed(1)} people per team on average` : 'None yet' },
        { label: 'People', value: s?.people ?? 0, hint: 'Including team members' },
      ]} />

      <Toolbar>
        <Segmented<Kind> value={kind} onChange={setKind} options={[
          { id: 'all', label: 'All' }, { id: 'individual', label: 'Individuals' }, { id: 'team', label: 'Teams' },
        ]} />
        <SearchInput className="w-full sm:w-72 sm:ml-auto" value={search} onChange={setSearch} placeholder="Search name, email, team" />
      </Toolbar>

      <DataTable<RegistrationRow>
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(r) => r.id}
        loading={list.isLoading}
        refreshing={list.isFetching && !list.isLoading}
        error={list.error ? errorMessage(list.error, "Couldn't load registrations.") : null}
        empty={filtered ? 'No registrations match these filters.' : event ? 'Nobody has registered for this event yet.' : 'No registrations yet.'}
        sort={sort}
        onSort={setSort}
        onRowClick={(r) => setOpenId(r.id)}
        footer={data && <Pagination page={data.page} pages={data.pages} total={data.total} pageSize={data.page_size} onPage={setPage} />}
      />

      <RegistrationDrawer id={openId} onClose={() => setOpenId(null)} onDelete={remove}
        saveTeam={async (id, team_name) => {
          await writes.update.mutateAsync({ id, body: { team_name } });
          showToast('Team name saved.', 'success');
        }} />
    </AdminPage>
  );
}

/** Registrations per day for the last 14 days, as a tiny bar row. */
function MiniBars({ days }: { days: { date: string; count: number }[] }) {
  if (!days.length) return null;
  const max = Math.max(1, ...days.map((d) => d.count));
  return (
    <span className="inline-flex items-end gap-[2px] h-4" role="img" aria-label="Registrations per day, last 14 days">
      {days.map((d) => (
        <span key={d.date} title={`${d.date}: ${d.count}`} className={cx('w-1 rounded-[1px]', d.count ? 'bg-foreground/60' : 'bg-border')}
          style={{ height: `${Math.max(2, (d.count / max) * 16)}px` }} />
      ))}
    </span>
  );
}

// ─── One registration ─────────────────────────────────────────────────────────

function RegistrationDrawer({ id, onClose, onDelete, saveTeam }: {
  id: number | null; onClose: () => void;
  onDelete: (r: Pick<RegistrationRow, 'id' | 'user_name' | 'event_title'>) => void;
  saveTeam: (id: number, name: string) => Promise<void>;
}) {
  const detail = useRegistrationDetail(id);
  const r = detail.data;
  return (
    <Drawer open={id !== null} onClose={onClose} width="max-w-2xl"
      title={r?.user_name ?? 'Registration'}
      description={r ? `${r.event_title} · Registered ${fmtDateTime(r.registered_at)}` : undefined}
      footer={r && <>
        <Button variant="danger" className="mr-auto" icon={<Trash2 size={13} />} onClick={() => onDelete(r)}>Delete registration</Button>
        <Button onClick={onClose}>Close</Button>
      </>}>
      {detail.isLoading ? <div className="flex justify-center py-16"><Spinner /></div>
        : detail.error || !r ? <p className="text-sm text-danger py-8 text-center">{errorMessage(detail.error, "Couldn't load this registration.")}</p>
        : <RegistrationBody r={r} saveTeam={saveTeam} />}
    </Drawer>
  );
}

function RegistrationBody({ r, saveTeam }: { r: RegistrationDetail; saveTeam: (id: number, name: string) => Promise<void> }) {
  const [team, setTeam] = useState(r.team_name ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { setTeam(r.team_name ?? ''); setError(''); }, [r.id, r.team_name]);

  const answers = Object.entries(r.responses_flat ?? {});
  const fileFor = (label: string) => r.uploaded_files?.find((f) => f.field_label === label);
  const members = r.team?.members ?? [];

  return (
    <div className="space-y-6">
      <section className="flex items-center gap-3">
        <Avatar name={r.user_name} size={40} />
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground truncate">{r.user_name}</p>
          <p className="text-xs text-muted-foreground truncate">{r.user_email}</p>
        </div>
        <Badge className="ml-auto" tone={r.team_name ? 'info' : 'neutral'}>{r.team_name ? `Team of ${members.length + 1}` : 'Individual'}</Badge>
      </section>

      {r.team_name !== null && (
        <section className="space-y-3">
          <h3 className="text-xs font-medium text-muted-foreground">Team</h3>
          <form className="flex items-end gap-2" onSubmit={async (e) => {
            e.preventDefault();
            if (!team.trim()) { setError('Give the team a name.'); return; }
            setSaving(true); setError('');
            try { await saveTeam(r.id, team.trim()); } catch (err) { setError(errorMessage(err, 'Saving failed.')); } finally { setSaving(false); }
          }}>
            <Field label="Team name" error={error} className="flex-1"><Input value={team} onChange={(e) => setTeam(e.target.value)} invalid={!!error} /></Field>
            <Button type="submit" loading={saving} disabled={team.trim() === (r.team_name ?? '')}>Save</Button>
          </form>
          <ul className="divide-y divide-border rounded-md border border-border">
            <li className="flex items-center justify-between gap-3 px-3 py-2 text-xs">
              <span className="font-medium text-foreground truncate">{r.user_name}</span>
              <span className="text-muted-foreground">Leader</span>
            </li>
            {members.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 px-3 py-2 text-xs">
                <span className="text-foreground truncate">{m.member_name}</span>
                <span className="text-muted-foreground truncate">{m.member_email}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-3">
        <h3 className="text-xs font-medium text-muted-foreground">Answers</h3>
        {answers.length === 0 ? <p className="text-sm text-muted-foreground">This event's form has no questions.</p> : (
          <dl className="divide-y divide-border rounded-md border border-border">
            {answers.map(([label, val]) => {
              const file = fileFor(label);
              return (
                <div key={label} className="grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-1 sm:gap-4 px-3 py-2.5">
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="text-sm text-foreground min-w-0 break-words">
                    {file ? (
                      <a href={getApiUrl(file.file_url)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs underline underline-offset-2 hover:text-foreground">
                        <FileText size={13} />{file.original_name || 'Open file'}
                      </a>
                    ) : <Answer value={val} />}
                  </dd>
                </div>
              );
            })}
          </dl>
        )}
      </section>
    </div>
  );
}

function Answer({ value }: { value: unknown }) {
  if (value === null || value === undefined || value === '') return <span className="text-muted-foreground">—</span>;
  if (Array.isArray(value)) return <span className="flex flex-wrap gap-1">{value.map((v) => <Badge key={String(v)}>{String(v)}</Badge>)}</span>;
  if (typeof value === 'boolean') return <>{value ? 'Yes' : 'No'}</>;
  const s = String(value).replace(/^(\d+)\.0$/, '$1');
  if (/^https?:\/\/\S+$/.test(s)) return <a href={s} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 break-all">{s}</a>;
  return <span className="whitespace-pre-wrap">{s}</span>;
}
