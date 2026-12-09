/**
 * Site analytics: who visits the site, what they look at and from what device.
 * One report from /api/admin/analytics/site, visits from /api/admin/analytics/sessions.
 * Visitors are anonymous: a random id per browser, no names, emails or IP addresses.
 */
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Monitor, RefreshCw, Smartphone, Tablet } from 'lucide-react';
import { api } from '../../lib/apiClient';
import { AdminPage, DataTable, Drawer, FilterSelect, PageTabs, Pagination, Panel, Segmented, Spinner, StatStrip, Toolbar, Column, SortState } from './ui/layout';
import { Badge, Button, cx } from './ui/primitives';
import { DayBars, HourStrip, RankBars, change } from './ui/charts';
import { errorMessage, Page } from './adminApi';

type Range = '7' | '30' | '90';
type View = 'overview' | 'visits';

/** On large screens the panels share the screen in two rows and scroll inside. */
const GRID = 'grid grid-cols-1 gap-4 lg:grid-cols-12 lg:grid-rows-2 lg:flex-1 lg:min-h-0';
const cell = (span: string) => `${span} lg:min-h-0`;
const Loading = () => <div className="h-full min-h-32 flex items-center justify-center"><Spinner /></div>;

interface Totals { unique_visitors: number; sessions: number; page_views: number; avg_session_duration: number | null; bounce_rate: number | null }
interface SiteReport {
  days: number; totals: Totals; previous: Totals;
  by_day: { date: string; visitors: number; sessions: number; page_views: number }[];
  hourly: { hour: number; visitors: number; sessions: number; events: number }[];
  pages: { page: string; views: number; avg_time_sec: number | null }[];
  actions: { event_type: string; count: number }[];
  devices: { devices: { device_type: string; count: number; pct: number }[]; browsers: { browser: string; count: number; pct: number }[] };
}
interface Visit {
  session_id: string; visitor_id: string; started_at: string; duration_sec: number | null;
  device_type: string | null; browser: string | null; os: string | null; page_views: number; events: number; landing_page: string | null;
}
interface VisitDetail extends Omit<Visit, 'page_views' | 'events' | 'landing_page'> {
  events: { id: number; event_type: string; page: string | null; timestamp: string; meta: Record<string, unknown> | null }[];
}

const ACTION_LABEL: Record<string, string> = {
  PAGE_VIEW: 'Viewed a page', CHATBOT_OPEN: 'Opened the chatbot', CHATBOT_MESSAGE: 'Asked the chatbot',
  EVENT_REGISTER_CLICK: 'Clicked Register on an event', EVENT_VIEW: 'Opened an event', RESOURCE_CLICK: 'Opened a resource',
  PROJECT_VIEW: 'Opened a project', LOGIN: 'Signed in', SIGNUP: 'Created an account', SESSION_END: 'Left the site',
};
const actionLabel = (t: string) => ACTION_LABEL[t] ?? t.toLowerCase().replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());

const PAGE_NAME: Record<string, string> = { '/': 'Home' };
const pageName = (p: string) => PAGE_NAME[p] ?? p;

const fmtDuration = (sec: number | null | undefined) => {
  if (sec == null) return '—';
  if (sec < 60) return `${Math.round(sec)}s`;
  const m = Math.floor(sec / 60), s = Math.round(sec % 60);
  return m < 60 ? `${m}m ${s.toString().padStart(2, '0')}s` : `${Math.floor(m / 60)}h ${m % 60}m`;
};
const fmtTime = (iso: string) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });

const DEVICE_ICON: Record<string, React.ReactNode> = { mobile: <Smartphone size={13} />, tablet: <Tablet size={13} />, desktop: <Monitor size={13} /> };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function AnalyticsTab() {
  const [range, setRange] = useState<Range>('30');
  const [view, setView] = useState<View>('overview');
  const days = Number(range);
  const report = useQuery({
    queryKey: ['admin', 'analytics', 'site', days],
    queryFn: () => api.get<SiteReport>(`/api/admin/analytics/site?days=${days}`, { cache: 'no-store' }),
    staleTime: 60_000,
  });
  const r = report.data;
  const t = r?.totals, p = r?.previous;

  return (
    <AdminPage title="Site analytics" description="Anonymous visits to the AI Club site. No names, emails or IP addresses are stored."
      actions={<>
        <Segmented<Range> value={range} onChange={setRange} options={[{ id: '7', label: '7 days' }, { id: '30', label: '30 days' }, { id: '90', label: '90 days' }]} />
        <Button icon={<RefreshCw size={13} className={cx(report.isFetching && 'animate-spin')} />} onClick={() => report.refetch()}>Refresh</Button>
      </>}>

      <PageTabs<View> value={view} onChange={setView} tabs={[{ id: 'overview', label: 'Overview' }, { id: 'visits', label: 'Visits', count: t?.sessions }]} />

      {view === 'visits' ? <Visits days={days} /> : <>
      {report.error && <p className="rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-[13px] text-danger">{errorMessage(report.error, "Couldn't load analytics.")}</p>}

      <StatStrip loading={!r} stats={[
        { label: 'Visitors', value: t?.unique_visitors.toLocaleString('en-IN') ?? 0, hint: change(t?.unique_visitors, p?.unique_visitors, days) },
        { label: 'Page views', value: t?.page_views.toLocaleString('en-IN') ?? 0, hint: t ? `${t.sessions.toLocaleString('en-IN')} visits · ${change(t.page_views, p?.page_views, days)}` : '' },
        { label: 'Average visit', value: fmtDuration(t?.avg_session_duration), hint: change(t?.avg_session_duration, p?.avg_session_duration, days) },
        { label: 'Left after one page', value: t?.bounce_rate == null ? '—' : `${Math.round(t.bounce_rate)}%`, hint: change(t?.bounce_rate, p?.bounce_rate, days, 'pts') },
      ]} />

      <div className={GRID}>
        <Panel title="Visitors per day" description={`Last ${days} days`} className={cell('lg:col-span-8')}>
          {r ? <DayBars noun="Visitors" height="flex-1" points={r.by_day.map((d) => ({ date: d.date, value: d.visitors, detail: `${d.page_views.toLocaleString('en-IN')} page views` }))} />
            : <Loading />}
        </Panel>
        <Panel title="Devices" description="Share of visits" className={cell('lg:col-span-4')} bodyClassName="overflow-y-auto">
          {r ? (
            <div className="px-4 py-3 space-y-4">
              <ul className="space-y-2.5">
                {r.devices.devices.length === 0 && <li className="text-xs text-muted-foreground py-4 text-center">No visits yet.</li>}
                {r.devices.devices.map((d) => (
                  <li key={d.device_type}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-2 text-foreground"><span className="text-muted-foreground">{DEVICE_ICON[d.device_type] ?? <Monitor size={13} />}</span>{cap(d.device_type)}</span>
                      <span className="tabular-nums font-medium text-foreground">{Math.round(d.pct)}%<span className="ml-1.5 font-normal text-muted-foreground">{d.count.toLocaleString('en-IN')}</span></span>
                    </div>
                    <div className="mt-1 h-1 rounded-full bg-muted overflow-hidden"><div className="h-full rounded-full bg-foreground/70" style={{ width: `${d.pct}%` }} /></div>
                  </li>
                ))}
              </ul>
              {r.devices.browsers.length > 0 && (
                <div>
                  <p className="text-[11px] text-muted-foreground mb-1.5">Browsers</p>
                  <div className="flex flex-wrap gap-1.5">
                    {r.devices.browsers.slice(0, 6).map((b) => <Badge key={b.browser}>{cap(b.browser)} <span className="ml-1 tabular-nums text-muted-foreground">{Math.round(b.pct)}%</span></Badge>)}
                  </div>
                </div>
              )}
            </div>
          ) : <Loading />}
        </Panel>
        <Panel title="Top pages" description="By views" className={cell('lg:col-span-4')} bodyClassName="overflow-y-auto">
          {r ? <RankBars empty="No page views yet." rows={r.pages.slice(0, 8).map((pg) => ({
            key: pg.page, title: pg.page, label: pageName(pg.page), value: pg.views,
            hint: pg.avg_time_sec != null ? `· ${fmtDuration(pg.avg_time_sec)}` : undefined,
          }))} /> : <Loading />}
        </Panel>
        <Panel title="What people did" description="Tracked actions" className={cell('lg:col-span-4')} bodyClassName="overflow-y-auto">
          {r ? <RankBars empty="Nothing tracked yet." rows={r.actions.slice(0, 8).map((a) => ({ key: a.event_type, label: actionLabel(a.event_type), value: a.count, title: a.event_type }))} />
            : <Loading />}
        </Panel>
        <Panel title="When people visit" description="Visitors by hour" className={cell('lg:col-span-4')} bodyClassName="overflow-y-auto">
          {r ? <HourStrip noun="Visitors" hours={r.hourly.map((h) => ({ hour: h.hour, value: h.visitors }))} />
            : <Loading />}
        </Panel>
      </div>
      </>}
    </AdminPage>
  );
}

// ─── Visits ───────────────────────────────────────────────────────────────────

function Visits({ days }: { days: number }) {
  const [device, setDevice] = useState('all');
  const [sort, setSort] = useState<SortState>({ key: 'started', order: 'desc' });
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => setPage(1), [days, device, sort]);

  const list = useQuery({
    queryKey: ['admin', 'analytics', 'sessions', { days, device, sort, page }],
    queryFn: () => api.get<Page<Visit>>(`/api/admin/analytics/sessions?days=${days}&sort=${sort.key}&order=${sort.order}&page=${page}&page_size=50${device === 'all' ? '' : `&device=${device}`}`, { cache: 'no-store' }),
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });

  const columns: Column<Visit>[] = [
    { key: 'started', header: 'Started', sortKey: 'started', width: 'w-[18%]', render: (v) => <span className="text-xs text-foreground">{fmtTime(v.started_at)}</span> },
    { key: 'landing', header: 'Landed on', render: (v) => <span className="text-xs text-foreground truncate block" title={v.landing_page ?? undefined}>{v.landing_page ? pageName(v.landing_page) : '—'}</span> },
    { key: 'pages', header: 'Pages', sortKey: 'pages', width: 'w-[10%]', align: 'right', render: (v) => <span className="text-xs tabular-nums">{v.page_views}</span> },
    { key: 'duration', header: 'Time on site', sortKey: 'duration', width: 'w-[14%]', align: 'right', render: (v) => <span className="text-xs tabular-nums text-muted-foreground">{fmtDuration(v.duration_sec)}</span> },
    {
      key: 'device', header: 'Device', width: 'w-[22%]', hideBelow: 'md',
      render: (v) => (
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground min-w-0">
          {DEVICE_ICON[v.device_type ?? ''] ?? <Monitor size={13} />}
          <span className="truncate">{[v.device_type && cap(v.device_type), v.browser, v.os].filter(Boolean).join(' · ') || 'Unknown'}</span>
        </span>
      ),
    },
  ];

  const data = list.data;
  return (
    <>
      <Toolbar>
        <span className="text-xs text-muted-foreground">Every visit in the last {days} days. Open one to see its steps.</span>
        <div className="sm:ml-auto" />
        <FilterSelect label="Device" value={device} onChange={setDevice} options={[
          { id: 'all', label: 'Any device' }, { id: 'desktop', label: 'Desktop' }, { id: 'mobile', label: 'Mobile' }, { id: 'tablet', label: 'Tablet' },
        ]} />
      </Toolbar>
      <DataTable<Visit>
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(v) => v.session_id}
        loading={list.isLoading}
        refreshing={list.isFetching && !list.isLoading}
        error={list.error ? errorMessage(list.error, "Couldn't load visits.") : null}
        empty="No visits in this period."
        sort={sort}
        onSort={setSort}
        onRowClick={(v) => setOpen(v.session_id)}
        footer={data && <Pagination page={data.page} pages={data.pages} total={data.total} pageSize={data.page_size} onPage={setPage} />}
      />
      <VisitDrawer id={open} onClose={() => setOpen(null)} />
    </>
  );
}

function VisitDrawer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const q = useQuery({
    queryKey: ['admin', 'analytics', 'session', id],
    enabled: id !== null,
    queryFn: () => api.get<VisitDetail>(`/api/admin/analytics/sessions/${id}`, { cache: 'no-store' }),
  });
  const v = q.data;
  const start = v ? new Date(v.started_at).getTime() : 0;
  return (
    <Drawer open={id !== null} onClose={onClose} title="Visit"
      description={v ? `${fmtTime(v.started_at)} · ${[v.device_type && cap(v.device_type), v.browser, v.os].filter(Boolean).join(' · ') || 'Unknown device'} · ${fmtDuration(v.duration_sec)}` : undefined}
      footer={<Button onClick={onClose}>Close</Button>}>
      {q.isLoading ? <div className="flex justify-center py-16"><Spinner /></div>
        : !v ? <p className="text-sm text-danger text-center py-8">{errorMessage(q.error, "Couldn't load this visit.")}</p>
        : v.events.length === 0 ? <p className="text-sm text-muted-foreground">Nothing was tracked in this visit.</p>
        : (
          <ol className="relative border-l border-border ml-1.5 space-y-4">
            {v.events.map((e) => (
              <li key={e.id} className="pl-4 relative">
                <span className={cx('absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full border-2 border-card', e.event_type === 'PAGE_VIEW' ? 'bg-foreground/70' : 'bg-primary')} />
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm text-foreground">{actionLabel(e.event_type)}</span>
                  <span className="text-[11px] text-muted-foreground tabular-nums shrink-0">+{fmtDuration((new Date(e.timestamp).getTime() - start) / 1000)}</span>
                </div>
                {e.page && <p className="text-xs text-muted-foreground truncate" title={e.page}>{pageName(e.page)}</p>}
              </li>
            ))}
          </ol>
        )}
      <p className="mt-6 text-[11px] text-muted-foreground">Visitor {v?.visitor_id.slice(0, 8) ?? ''}… is a random id stored in that browser. It isn't linked to an account.</p>
    </Drawer>
  );
}
