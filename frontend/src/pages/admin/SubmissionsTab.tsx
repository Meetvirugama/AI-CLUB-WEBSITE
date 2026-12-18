/**
 * Final Submissions: everyone who submitted a final entry, for one event or all of them.
 * Lists from /api/admin/submissions (+ /summary, /export); one submission from /api/admin/submissions/{id}.
 */
import { useEffect, useState } from 'react';
import { Download, FileText, Paperclip, Trash2, Users } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import {
  AdminPage, StatStrip, Toolbar, SearchInput, DataTable, Pagination, Drawer, Spinner, Column, SortState,
} from './ui/layout';
import { Avatar, Badge, Button, Select, cx } from './ui/primitives';
import { AdminTabProps, errorMessage, useAdminList, useDebounced } from './adminApi';
import { api } from '../../lib/apiClient';
import { getApiUrl } from '../../lib/api';
import { eventDates, fmtDateTime, useEventOptions } from './events/eventsApi';
import {
  SubmissionDetail, SubmissionRow, SubmissionsSummary,
  exportSubmissionsCsv, useSubmissionDetail, useSubmissionWrites,
} from './events/submissionsApi';

interface Props extends AdminTabProps {
  eventId: number | null;
  setEventId: (id: number | null) => void;
}

export default function SubmissionsTab({ showToast, openConfirm, eventId, setEventId }: Props) {
  const events = useEventOptions();
  const event = events.data?.find((e) => e.id === eventId) ?? null;
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortState>({ key: 'submitted', order: 'desc' });
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<number | null>(null);
  const [exporting, setExporting] = useState(false);
  const q = useDebounced(search);
  useEffect(() => setPage(1), [eventId, q, sort]);

  const list = useAdminList<SubmissionRow>('submissions', {
    event_id: eventId, q, sort: sort.key, order: sort.order, page, page_size: 50,
  });
  const summary = useQuery({
    queryKey: ['admin', 'submissions', 'summary', eventId],
    queryFn: () =>
      api.get<SubmissionsSummary>(
        `/api/admin/submissions/summary${eventId ? `?event_id=${eventId}` : ''}`,
        { cache: 'no-store' }
      ),
    staleTime: 15_000,
  });
  const writes = useSubmissionWrites();
  const s = summary.data;

  const remove = (r: Pick<SubmissionRow, 'id' | 'user_name' | 'event_title'>) =>
    openConfirm(
      `Delete ${r.user_name}'s submission?`,
      `Their final submission and uploaded files for ${r.event_title} will be permanently removed.`,
      async () => {
        try {
          await writes.remove.mutateAsync(r.id);
          showToast('Submission deleted.', 'success');
          setOpenId(null);
        } catch (e) {
          showToast(errorMessage(e, 'Delete failed.'), 'error');
        }
      },
      true
    );

  const exportCsv = async () => {
    if (!event) return;
    setExporting(true);
    try {
      await exportSubmissionsCsv(event.id, event.title || 'event');
    } catch (e) {
      showToast(errorMessage(e, 'Export failed.'), 'error');
    } finally {
      setExporting(false);
    }
  };

  const columns: Column<SubmissionRow>[] = [
    {
      key: 'name', header: 'Participant', sortKey: 'name',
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
      key: 'event', header: 'Event', sortKey: 'event', width: 'w-[22%]', hideBelow: 'md' as const,
      render: (r: SubmissionRow) => <span className="text-xs text-foreground truncate block">{r.event_title}</span>,
    }]),
    {
      key: 'team', header: 'Team', width: 'w-[18%]', hideBelow: 'sm',
      render: (r) => r.team_name
        ? <span className="inline-flex items-center gap-1.5 text-xs text-foreground min-w-0"><Users size={12} className="text-muted-foreground shrink-0" /><span className="truncate">{r.team_name}</span></span>
        : <span className="text-xs text-muted-foreground">Individual</span>,
    },
    {
      key: 'files', header: 'Files', width: 'w-[10%]', hideBelow: 'md',
      render: (r) => r.file_count > 0
        ? <span className="inline-flex items-center gap-1 text-xs text-foreground"><Paperclip size={12} className="text-muted-foreground" />{r.file_count}</span>
        : <span className="text-xs text-muted-foreground">—</span>,
    },
    {
      key: 'submitted', header: 'Submitted', sortKey: 'submitted', width: 'w-[18%]', hideBelow: 'lg',
      render: (r) => <span className="text-xs text-muted-foreground">{fmtDateTime(r.submitted_at)}</span>,
    },
    {
      key: 'actions', header: <span className="sr-only">Actions</span>, width: 'w-[56px]', align: 'right',
      render: (r) => (
        <button
          aria-label={`Delete ${r.user_name}'s submission`}
          onClick={(e) => { e.stopPropagation(); remove(r); }}
          className="w-7 h-7 inline-flex items-center justify-center rounded-md text-muted-foreground opacity-60 group-hover:opacity-100 hover:text-danger hover:bg-muted"
        >
          <Trash2 size={14} />
        </button>
      ),
    },
  ];

  const data = list.data;
  return (
    <AdminPage
      title="Final Submissions"
      description={event ? `${event.title} · ${eventDates(event)}` : 'Final project submissions across all events.'}
      actions={
        <>
          <Select
            aria-label="Event"
            value={eventId ?? ''}
            onChange={(e) => setEventId(e.target.value ? Number(e.target.value) : null)}
            className="h-8 w-64 text-xs"
          >
            <option value="">All events</option>
            {(events.data ?? []).map((e) => (
              <option key={e.id} value={e.id}>{e.title || 'Untitled'}</option>
            ))}
          </Select>
          <Button
            icon={<Download size={14} />}
            onClick={exportCsv}
            loading={exporting}
            disabled={!event}
            title={event ? 'Download submissions for this event as CSV' : 'Choose an event to export'}
          >
            Export CSV
          </Button>
        </>
      }
    >
      <StatStrip
        loading={!s}
        stats={[
          { label: 'Submissions', value: s?.total ?? 0, hint: event ? 'For this event' : 'All events' },
          { label: 'Last 7 days', value: s?.last_7d ?? 0, hint: <MiniBars days={s?.by_day ?? []} /> },
          { label: 'Team entries', value: s?.teams ?? 0, hint: s && s.total ? `${Math.round((s.teams / s.total) * 100)}% of entries` : 'None yet' },
          {
            label: 'Completion',
            value: event && event.registration_count > 0 && s ? `${Math.round((s.total / event.registration_count) * 100)}%` : '—',
            hint: event ? `of ${event.registration_count} registered` : 'Select an event',
          },
        ]}
      />

      <Toolbar>
        <SearchInput className="w-full sm:w-72 sm:ml-auto" value={search} onChange={setSearch} placeholder="Search name, email, team" />
      </Toolbar>

      <DataTable<SubmissionRow>
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(r) => r.id}
        loading={list.isLoading}
        refreshing={list.isFetching && !list.isLoading}
        error={list.error ? errorMessage(list.error, "Couldn't load submissions.") : null}
        empty={search ? 'No submissions match your search.' : event ? 'No final submissions for this event yet.' : 'No final submissions yet.'}
        sort={sort}
        onSort={setSort}
        onRowClick={(r) => setOpenId(r.id)}
        footer={data && <Pagination page={data.page} pages={data.pages} total={data.total} pageSize={data.page_size} onPage={setPage} />}
      />

      <SubmissionDrawer id={openId} onClose={() => setOpenId(null)} onDelete={remove} />
    </AdminPage>
  );
}

function MiniBars({ days }: { days: { date: string; count: number }[] }) {
  if (!days.length) return null;
  const max = Math.max(1, ...days.map((d) => d.count));
  return (
    <span className="inline-flex items-end gap-[2px] h-4" role="img" aria-label="Submissions per day, last 14 days">
      {days.map((d) => (
        <span
          key={d.date}
          title={`${d.date}: ${d.count}`}
          className={cx('w-1 rounded-[1px]', d.count ? 'bg-foreground/60' : 'bg-border')}
          style={{ height: `${Math.max(2, (d.count / max) * 16)}px` }}
        />
      ))}
    </span>
  );
}

function SubmissionDrawer({ id, onClose, onDelete }: {
  id: number | null;
  onClose: () => void;
  onDelete: (r: Pick<SubmissionRow, 'id' | 'user_name' | 'event_title'>) => void;
}) {
  const detail = useSubmissionDetail(id);
  const r = detail.data;
  return (
    <Drawer
      open={id !== null}
      onClose={onClose}
      width="max-w-2xl"
      title={r?.user_name ?? 'Submission'}
      description={r ? `${r.event_title} · Submitted ${fmtDateTime(r.submitted_at)}` : undefined}
      footer={
        r && (
          <>
            <Button variant="danger" className="mr-auto" icon={<Trash2 size={13} />} onClick={() => onDelete(r)}>
              Delete submission
            </Button>
            <Button onClick={onClose}>Close</Button>
          </>
        )
      }
    >
      {detail.isLoading ? (
        <div className="flex justify-center py-16"><Spinner /></div>
      ) : detail.error || !r ? (
        <p className="text-sm text-danger py-8 text-center">{errorMessage(detail.error, "Couldn't load this submission.")}</p>
      ) : (
        <SubmissionBody r={r} />
      )}
    </Drawer>
  );
}

function SubmissionBody({ r }: { r: SubmissionDetail }) {
  const answers = Object.entries(r.responses_flat ?? {});
  const fileFor = (label: string) => r.uploaded_files?.find((f) => f.field_label === label);

  return (
    <div className="space-y-6">
      <section className="flex items-center gap-3">
        <Avatar name={r.user_name} size={40} />
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground truncate">{r.user_name}</p>
          <p className="text-xs text-muted-foreground truncate">{r.user_email}</p>
        </div>
        <Badge className="ml-auto" tone={r.team_name ? 'info' : 'neutral'}>
          {r.team_name ? `Team: ${r.team_name}` : 'Individual'}
        </Badge>
      </section>

      <section className="space-y-3">
        <h3 className="text-xs font-medium text-muted-foreground">Submitted Answers</h3>
        {answers.length === 0 ? (
          <p className="text-sm text-muted-foreground">No answers recorded.</p>
        ) : (
          <dl className="divide-y divide-border rounded-md border border-border">
            {answers.map(([label, val]) => {
              const file = fileFor(label);
              return (
                <div key={label} className="grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-1 sm:gap-4 px-3 py-2.5">
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="text-sm text-foreground min-w-0 break-words">
                    {file ? (
                      <a
                        href={getApiUrl(file.file_url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs underline underline-offset-2 hover:text-foreground"
                      >
                        <FileText size={13} />
                        {file.original_name || 'Open file'}
                      </a>
                    ) : (
                      <Answer value={val} />
                    )}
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
