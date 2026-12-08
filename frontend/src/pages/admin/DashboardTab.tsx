/**
 * Admin home: the state of the whole site in one screen, from GET /api/admin/overview.
 * Every block links to the page where that thing is managed.
 */
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Plus, RefreshCw } from 'lucide-react';
import { api } from '../../lib/apiClient';
import { useAuth } from '../../contexts/AuthContext';
import type { AdminTab } from './tabs';
import { errorMessage } from './adminApi';
import { Avatar, Badge, Button, cx } from './ui/primitives';
import { AdminPage, Panel, StatStrip } from './ui/layout';

// ─── API ──────────────────────────────────────────────────────────────────────

type EventStatus = 'registration_open' | 'upcoming' | 'registration_closed' | 'completed';

export interface Overview {
  generated_at: string;
  people: { accounts: number; new_7d: number; active_7d: number; members: { core: number; member: number; alumni: number; total: number } };
  events: {
    total: number;
    by_status: Record<EventStatus, number>;
    registrations: number;
    registrations_7d: number;
    registrations_by_day: { date: string; count: number }[];
    next_events: { id: number; title: string; status: EventStatus; date: string | null; registrations: number }[];
    recent_registrations: { id: number; event_id: number; event_title: string; user_name: string; registered_at: string }[];
  };
  content: { key: string; label: string; count: number; note: string | null }[];
  learning: { roadmap_users: number; roadmap_active_7d: number; veneza_weeks: number; veneza_current: string | null; veneza_completions_7d: number };
  traffic: { visitors_7d: number; sessions_7d: number; page_views_7d: number };
}

export const useOverview = () =>
  useQuery<Overview>({
    queryKey: ['admin', 'overview'],
    queryFn: () => api.get<Overview>('/api/admin/overview', { cache: 'no-store' }),
    staleTime: 30_000,
  });

// ─── Helpers ──────────────────────────────────────────────────────────────────

export const EVENT_STATUS: Record<EventStatus, { label: string; tone: 'success' | 'info' | 'warning' | 'neutral' }> = {
  registration_open: { label: 'Registration open', tone: 'success' },
  upcoming: { label: 'Upcoming', tone: 'info' },
  registration_closed: { label: 'Registration closed', tone: 'warning' },
  completed: { label: 'Completed', tone: 'neutral' },
};

const IST = 'Asia/Kolkata';
const fmtDay = (iso: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) =>
  new Date(iso.length === 10 ? `${iso}T00:00:00+05:30` : iso).toLocaleDateString('en-IN', { ...opts, timeZone: IST });

function ago(iso: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}d ago`;
  return fmtDay(iso);
}

const CONTENT_TAB: Record<string, AdminTab> = {
  events: 'manageEvents',
  members: 'manageMembers', projects: 'manageMembers', pastEvents: 'pastEvents', achievements: 'pastEvents',
  news: 'manageNews', resources: 'manageNews', homeTopics: 'manageHomepage',
};

function LinkButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className="inline-flex items-center gap-0.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
      {children}<ArrowUpRight size={12} />
    </button>
  );
}

// ─── Registrations chart ──────────────────────────────────────────────────────

function RegistrationsChart({ days }: { days: { date: string; count: number }[] }) {
  const max = Math.max(1, ...days.map((d) => d.count));
  const total = days.reduce((n, d) => n + d.count, 0);
  return (
    <div className="px-4 pt-4 pb-3">
      <div className="relative h-36 flex items-end gap-[2px]" role="img"
        aria-label={`Registrations per day over the last 14 days, ${total} in total`}>
        {/* Recessive guide at the top value */}
        <div className="absolute inset-x-0 top-0 border-t border-dashed border-border" aria-hidden />
        <span className="absolute -top-2 right-0 bg-card pl-1 text-[10px] text-muted-foreground tabular-nums">{max}</span>
        {days.map((d) => (
          <div key={d.date} className="group relative flex-1 h-full flex items-end">
            <div className={cx('w-full rounded-t-[4px] transition-colors',
              d.count ? 'bg-foreground/80 group-hover:bg-foreground' : 'bg-muted')}
              style={{ height: d.count ? `${Math.max(4, (d.count / max) * 100)}%` : 2 }} />
            <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block z-10
              whitespace-nowrap rounded-md border border-border bg-card px-2 py-1 text-[11px] shadow-sm">
              <span className="text-muted-foreground">{fmtDay(d.date, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
              <span className="ml-2 font-semibold text-foreground tabular-nums">{d.count}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-1.5 border-t border-border pt-1.5 flex justify-between text-[10px] text-muted-foreground tabular-nums">
        <span>{days[0] && fmtDay(days[0].date)}</span>
        <span>{days[6] && fmtDay(days[6].date)}</span>
        <span>Today</span>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

interface DashboardTabProps {
  setActiveTab: (tab: AdminTab) => void;
  setSelectedEventId: (id: number) => void;
}

export default function DashboardTab({ setActiveTab, setSelectedEventId }: DashboardTabProps) {
  const { user } = useAuth();
  const { data: o, isLoading, isError, error, refetch, isFetching } = useOverview();
  const openRegistrations = (eventId: number) => { setSelectedEventId(eventId); setActiveTab('registrations'); };
  const first = user?.name?.split(' ')[0];

  return (
    <AdminPage fill={false}
      title={first ? `Welcome back, ${first}` : 'Overview'}
      description="What is happening across the AI Club site."
      actions={<>
        <Button icon={<RefreshCw size={13} className={cx(isFetching && 'animate-spin')} />} onClick={() => refetch()}>Refresh</Button>
        <Button variant="primary" icon={<Plus size={14} />} onClick={() => setActiveTab('createEvent')}>Create event</Button>
      </>}>

      {isError && (
        <div className="rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-[13px] text-danger flex items-center justify-between gap-3">
          <span>Couldn't load the overview. {errorMessage(error)}</span>
          <Button size="sm" onClick={() => refetch()}>Try again</Button>
        </div>
      )}

      <StatStrip loading={isLoading} stats={[
        { label: 'Signed-in accounts', value: o?.people.accounts ?? 0, hint: o && `${o.people.new_7d} new · ${o.people.active_7d} active this week` },
        { label: 'Registrations', value: o?.events.registrations ?? 0, hint: o && `${o.events.registrations_7d} in the last 7 days` },
        { label: 'Open for registration', value: o?.events.by_status.registration_open ?? 0,
          hint: o && `${o.events.by_status.upcoming} upcoming · ${o.events.total} events in all` },
        { label: 'Site visitors, 7 days', value: o?.traffic.visitors_7d ?? 0, hint: o && `${o.traffic.page_views_7d} page views` },
      ]} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Panel title="Registrations" description="last 14 days" className="xl:col-span-2"
          action={<LinkButton onClick={() => setActiveTab('registrations')}>All registrations</LinkButton>}>
          {isLoading ? <div className="h-[188px] m-4 rounded bg-muted animate-pulse" /> : <RegistrationsChart days={o?.events.registrations_by_day ?? []} />}
        </Panel>

        <Panel title="Latest registrations" action={<LinkButton onClick={() => setActiveTab('registrations')}>View</LinkButton>}>
          {isLoading ? <ListSkeleton rows={5} /> : !o?.events.recent_registrations.length ? (
            <Empty>No registrations yet.</Empty>
          ) : (
            <ul className="divide-y divide-border">
              {o.events.recent_registrations.map((r) => (
                <li key={r.id}>
                  <button onClick={() => openRegistrations(r.event_id)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-muted/60 transition-colors">
                    <Avatar name={r.user_name} size={28} />
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-medium text-foreground truncate">{r.user_name}</div>
                      <div className="text-xs text-muted-foreground truncate">{r.event_title}</div>
                    </div>
                    <span className="text-[11px] text-muted-foreground tabular-nums shrink-0">{ago(r.registered_at)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Next events" className="xl:col-span-2"
          action={<LinkButton onClick={() => setActiveTab('manageEvents')}>Manage events</LinkButton>}>
          {isLoading ? <ListSkeleton rows={3} /> : !o?.events.next_events.length ? (
            <Empty>No events coming up. <button className="underline underline-offset-2 hover:text-foreground" onClick={() => setActiveTab('createEvent')}>Create one</button></Empty>
          ) : (
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-xs text-muted-foreground border-b border-border">
                  <th className="text-left font-medium px-4 h-9">Event</th>
                  <th className="text-left font-medium px-4 h-9 hidden sm:table-cell">Status</th>
                  <th className="text-left font-medium px-4 h-9 hidden md:table-cell">Date</th>
                  <th className="text-right font-medium px-4 h-9">Registrations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {o.events.next_events.map((e) => (
                  <tr key={e.id} onClick={() => openRegistrations(e.id)} className="cursor-pointer hover:bg-muted/60 transition-colors">
                    <td className="px-4 py-2.5 font-medium text-foreground"><div className="truncate max-w-[18rem]">{e.title}</div></td>
                    <td className="px-4 py-2.5 hidden sm:table-cell"><Badge tone={EVENT_STATUS[e.status]?.tone ?? 'neutral'}>{EVENT_STATUS[e.status]?.label ?? e.status}</Badge></td>
                    <td className="px-4 py-2.5 text-muted-foreground tabular-nums hidden md:table-cell">{e.date ? fmtDay(e.date, { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-foreground">{e.registrations}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>

        <Panel title="Club" action={<LinkButton onClick={() => setActiveTab('manageMembers')}>Members</LinkButton>}>
          {isLoading ? <ListSkeleton rows={3} /> : o && (
            <div className="p-4 space-y-3">
              <MemberBar members={o.people.members} />
              <dl className="grid grid-cols-3 gap-2 text-center">
                {([['Core', o.people.members.core], ['Members', o.people.members.member], ['Alumni', o.people.members.alumni]] as const).map(([k, v]) => (
                  <div key={k} className="rounded-md bg-muted/60 py-2">
                    <dd className="text-base font-semibold text-foreground tabular-nums">{v}</dd>
                    <dt className="text-[11px] text-muted-foreground">{k}</dt>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </Panel>

        <Panel title="Content" description="what each page holds" className="xl:col-span-2">
          {isLoading ? <ListSkeleton rows={3} /> : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-border">
              {o && [{ key: 'events', label: 'Events', count: o.events.total, note: `${o.events.by_status.completed} completed` }, ...o.content].map((c) => (
                <button key={c.key} onClick={() => CONTENT_TAB[c.key] && setActiveTab(CONTENT_TAB[c.key])}
                  className="bg-card px-4 py-3 text-left hover:bg-muted/60 transition-colors min-w-0">
                  <div className="text-xs text-muted-foreground truncate">{c.label}</div>
                  <div className="text-lg font-semibold text-foreground tabular-nums">{c.count}</div>
                  <div className={cx('text-[11px] truncate', c.note && /without/.test(c.note) ? 'text-warning' : 'text-muted-foreground')}>
                    {c.note ?? 'Complete'}
                  </div>
                </button>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Learning">
          {isLoading ? <ListSkeleton rows={3} /> : o && (
            <dl className="divide-y divide-border text-[13px]">
              <Row label="Roadmap learners" value={o.learning.roadmap_users} hint={`${o.learning.roadmap_active_7d} active this week`}
                onClick={() => setActiveTab('roadmapProgress')} />
              <Row label="Weekly Veneza" value={o.learning.veneza_weeks} hint={o.learning.veneza_current ?? 'No current week set'}
                onClick={() => setActiveTab('manageWeeklyVeneza')} />
              <Row label="Resources finished" value={o.learning.veneza_completions_7d} hint="in Weekly Veneza, last 7 days"
                onClick={() => setActiveTab('manageWeeklyVeneza')} />
            </dl>
          )}
        </Panel>
      </div>
    </AdminPage>
  );
}

// ─── Small pieces ─────────────────────────────────────────────────────────────

function Row({ label, value, hint, onClick }: { label: string; value: number; hint: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-muted/60 transition-colors">
      <div className="min-w-0">
        <dt className="text-foreground">{label}</dt>
        <div className="text-[11px] text-muted-foreground truncate">{hint}</div>
      </div>
      <dd className="text-base font-semibold text-foreground tabular-nums">{value}</dd>
    </button>
  );
}

/** Core / members / alumni as one bar, in the same colours as Members & Projects. */
function MemberBar({ members }: { members: Overview['people']['members'] }) {
  const parts = [
    { label: 'Core', n: members.core, color: '#7c3aed' },
    { label: 'Members', n: members.member, color: '#0284c7' },
    { label: 'Alumni', n: members.alumni, color: '#059669' },
  ];
  const total = Math.max(1, members.total);
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="text-2xl font-semibold text-foreground tabular-nums">{members.total}</span>
        <span className="text-xs text-muted-foreground">on the Team page</span>
      </div>
      <div className="flex h-2 gap-[2px] rounded-full overflow-hidden bg-muted">
        {parts.filter((p) => p.n).map((p) => (
          <div key={p.label} title={`${p.label}: ${p.n}`} style={{ width: `${(p.n / total) * 100}%`, background: p.color }} />
        ))}
      </div>
      <div className="flex gap-3 mt-2">
        {parts.map((p) => (
          <span key={p.label} className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />{p.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function ListSkeleton({ rows }: { rows: number }) {
  return (
    <div className="p-4 space-y-3">
      {Array.from({ length: rows }, (_, i) => <div key={i} className="h-8 rounded bg-muted animate-pulse" />)}
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <div className="px-4 py-10 text-center text-[13px] text-muted-foreground">{children}</div>;
}
