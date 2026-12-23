import { Fragment, useMemo, useState } from 'react';
import { Loader2, RefreshCw, ChevronDown, ChevronRight, ArrowDown, ArrowUp } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/apiClient';
import { COURSES } from '../../learnpath/data';
import { Course, Progress } from '../../learnpath/lib/types';
import { taskKey } from '../../learnpath/lib/storage';
import { useAdminRoadmapProgress, useAdminMembers, RoadmapProgressRow } from './queries';
import { AdminPage, SearchInput, Segmented, StatStrip, Toolbar } from './ui/layout';
import { Avatar, Button } from './ui/primitives';

// ─── Config ───────────────────────────────────────────────────────────────────

const CORE_ROLES = new Set(['Convenor', 'Deputy Convenor', 'Core Member', 'Extended Core Member']);

/** Tracks grouped by subject, including standalone challenges. */
const SUBJECTS = [
  { key: 'genai', label: 'GenAI & Agents', color: '#7c3aed', tracks: [['Core', 'genai-core'], ['Full depth', 'genai']] },
  { key: 'ml', label: 'Machine Learning', color: '#0284c7', tracks: [['Core', 'ml-core'], ['Full depth', 'ml']] },
  { key: 'dl', label: 'Deep Learning', color: '#059669', tracks: [['Core', 'dl-core'], ['Full depth', 'dl']] },
  { key: 'time-series', label: 'Time Series', color: '#0d9488', tracks: [['3-day', 'time-series']] },
] as const;

type Group = 'club' | 'core' | 'member' | 'everyone';
type SortKey = 'name' | 'overall' | 'recent';

const GROUPS: { id: Group; label: string }[] = [
  { id: 'club', label: 'Core & Members' },
  { id: 'core', label: 'Core' },
  { id: 'member', label: 'Members' },
  { id: 'everyone', label: 'All users' },
];

const inGroup = (role: string | null, g: Group) =>
  g === 'everyone' ? true
  : g === 'core' ? CORE_ROLES.has(role ?? '')
  : g === 'member' ? role === 'Member'
  : CORE_ROLES.has(role ?? '') || role === 'Member';

// ─── Stats ────────────────────────────────────────────────────────────────────

interface TrackStat {
  doneTasks: number;
  totalTasks: number;
  doneDays: number;
  totalDays: number;
  pct: number;
  /** First unfinished day after the last one they ticked anything in. */
  current: string | null;
}

function trackStat(course: Course, progress: Progress): TrackStat {
  let doneTasks = 0, totalTasks = 0, doneDays = 0, lastTouched = -1;
  const days = course.phases.flatMap((p) => p.days);
  days.forEach((day, i) => {
    const done = day.tasks.filter((t) => progress[taskKey(day.id, t.id)]).length;
    totalTasks += day.tasks.length;
    doneTasks += done;
    if (done > 0) lastTouched = i;
    if (day.tasks.length > 0 && done === day.tasks.length) doneDays++;
  });
  let current: string | null = null;
  if (lastTouched >= 0) {
    const next = days.slice(lastTouched).find((d) => d.tasks.some((t) => !progress[taskKey(d.id, t.id)]));
    current = next ? `Day ${next.day} · ${next.title}` : 'Completed';
  }
  return { doneTasks, totalTasks, doneDays, totalDays: days.length, pct: totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0, current };
}

interface Row extends RoadmapProgressRow {
  tracks: Record<string, TrackStat>;
  overall: number;
  doneTasks: number;
  display: string;
}

// ─── Small pieces ─────────────────────────────────────────────────────────────

const ago = (iso: string | null) => {
  if (!iso) return null;
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'Just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
};

function Meter({ pct, color, className = '' }: { pct: number; color: string; className?: string }) {
  return (
    <div className={`h-1 rounded-full bg-muted overflow-hidden ${className}`}>
      <div className="h-full rounded-full transition-[width]" style={{ width: `${pct}%`, background: pct ? color : 'transparent' }} />
    </div>
  );
}

function SubjectCell({ tracks, color }: { tracks: [string, TrackStat][]; color: string }) {
  return (
    <div className="space-y-1.5">
      {tracks.map(([label, t]) => (
        <div key={label} className="grid grid-cols-[28px_1fr_30px] items-center gap-2">
          <span className="text-[10px] font-medium text-muted-foreground/70">{label === 'Full depth' ? 'Full' : label}</span>
          <Meter pct={t.pct} color={color} />
          <span className={`text-[11px] tabular-nums text-right ${t.pct ? 'text-foreground' : 'text-muted-foreground/50'}`}>{t.pct}%</span>
        </div>
      ))}
    </div>
  );
}

function RoleLabel({ role }: { role: string | null }) {
  if (!role) return <span className="text-xs text-muted-foreground/70">Not in club</span>;
  const dot = CORE_ROLES.has(role) ? 'bg-violet-500' : role === 'Member' ? 'bg-sky-500' : 'bg-emerald-500';
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-foreground min-w-0">
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} />
      <span className="truncate">{role}</span>
    </span>
  );
}

function SortHeader({ label, k, sort, dir, onSort, className = '' }: {
  label: string; k: SortKey; sort: SortKey; dir: 1 | -1; onSort: (k: SortKey) => void; className?: string;
}) {
  const active = sort === k;
  return (
    <button onClick={() => onSort(k)} className={`inline-flex items-center gap-1 hover:text-foreground ${active ? 'text-foreground' : ''} ${className}`}>
      {label}
      {active && (dir === -1 ? <ArrowDown size={11} /> : <ArrowUp size={11} />)}
    </button>
  );
}

// ─── Tab ──────────────────────────────────────────────────────────────────────

interface Props {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function RoadmapProgressTab({ showToast }: Props) {
  const qc = useQueryClient();
  const { data = [], isLoading, isFetching, refetch, error } = useAdminRoadmapProgress();
  const { data: members = [] } = useAdminMembers();
  const [group, setGroup] = useState<Group>('club');
  const [search, setSearch] = useState('');
  const [startedOnly, setStartedOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>('overall');
  const [dir, setDir] = useState<1 | -1>(-1);
  const [open, setOpen] = useState<number | null>(null);
  const [linking, setLinking] = useState<number | null>(null);

  const rows: Row[] = useMemo(() => data.map((r) => {
    const progress: Progress = Object.fromEntries(r.done.map((k) => [k, true]));
    const tracks: Record<string, TrackStat> = {};
    for (const s of SUBJECTS) for (const [, id] of s.tracks) tracks[id] = trackStat(COURSES[id], progress);
    const all = Object.values(tracks);
    const doneTasks = all.reduce((a, t) => a + t.doneTasks, 0);
    const totalTasks = all.reduce((a, t) => a + t.totalTasks, 0);
    return { ...r, tracks, doneTasks, overall: totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0, display: r.member_name || r.name };
  }), [data]);

  const groupRows = useMemo(() => rows.filter((r) => inGroup(r.member_role, group)), [rows, group]);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    const cmp: Record<SortKey, (a: Row, b: Row) => number> = {
      name: (a, b) => a.display.localeCompare(b.display),
      overall: (a, b) => a.doneTasks - b.doneTasks,
      recent: (a, b) => (a.updated_at ?? '').localeCompare(b.updated_at ?? ''),
    };
    return groupRows
      .filter((r) => !startedOnly || r.doneTasks > 0)
      .filter((r) => !q || [r.display, r.name, r.email].some((v) => v.toLowerCase().includes(q)))
      .sort((a, b) => dir * cmp[sort](a, b) || a.display.localeCompare(b.display));
  }, [groupRows, search, startedOnly, sort, dir]);

  const onSort = (k: SortKey) => {
    if (k === sort) setDir((d) => (d === 1 ? -1 : 1));
    else { setSort(k); setDir(k === 'name' ? 1 : -1); }
  };

  const linkMember = async (userId: number, memberId: number | null) => {
    setLinking(userId);
    try {
      await api.put('/api/admin/roadmap-progress/link', { user_id: userId, member_id: memberId });
      await qc.invalidateQueries({ queryKey: ['admin', 'roadmapProgress'] });
      showToast(memberId ? 'Account linked.' : 'Account unlinked.', 'success');
    } catch {
      showToast('Could not save the link.', 'error');
    } finally {
      setLinking(null);
    }
  };

  // Summary for the selected group.
  const started = groupRows.filter((r) => r.doneTasks > 0);
  const avg = started.length ? Math.round(started.reduce((a, r) => a + r.overall, 0) / started.length) : 0;
  const activeWeek = groupRows.filter((r) => r.updated_at && Date.now() - new Date(r.updated_at).getTime() < 7 * 86400000).length;
  const trackIds = SUBJECTS.flatMap((s) => s.tracks.map(([, id]) => id));
  const top = trackIds
    .map((id) => ({ id, n: groupRows.filter((r) => r.tracks[id].doneTasks > 0).length }))
    .reduce((a, b) => (b.n > a.n ? b : a), { id: '', n: 0 });
  const topLabel = top.n
    ? COURSES[top.id].label
    : '—';

  const sortedMembers = useMemo(() => [...members].sort((a, b) => (a.name || '').localeCompare(b.name || '')), [members]);
  const colSpan = 5 + SUBJECTS.length; // chevron, member, role, subjects…, overall, last active

  return (
    <AdminPage title="Roadmap Progress" description="LearnPath progress of signed-in users, by club role."
      actions={<Button icon={<RefreshCw size={13} className={isFetching ? 'animate-spin' : ''} />} onClick={() => refetch()}>Refresh</Button>}>
      <StatStrip loading={isLoading} stats={[
        { label: 'Started a roadmap', value: started.length, hint: `of ${groupRows.length} people` },
        { label: 'Average progress', value: `${avg}%`, hint: 'of those who started' },
        { label: 'Active this week', value: activeWeek, hint: 'ticked a task in 7 days' },
        { label: 'Most started track', value: topLabel, hint: top.n ? `${top.n} ${top.n === 1 ? 'person' : 'people'}` : 'No activity yet' },
      ]} />

      <Toolbar>
        <Segmented<Group> value={group} onChange={setGroup}
          options={GROUPS.map((g) => ({ ...g, count: rows.filter((r) => inGroup(r.member_role, g.id)).length }))} />
        <div className="flex items-center gap-2 sm:ml-auto w-full sm:w-auto">
          <label className="inline-flex items-center gap-2 h-8 px-3 rounded-md border border-border bg-card text-xs text-foreground cursor-pointer select-none">
            <input type="checkbox" checked={startedOnly} onChange={(e) => setStartedOnly(e.target.checked)} className="accent-foreground" />
            Started only
          </label>
          <SearchInput className="flex-1 sm:flex-none sm:w-56" value={search} onChange={setSearch} placeholder="Search name or email" />
        </div>
      </Toolbar>

      {/* Table: fills the remaining height and scrolls inside its card */}
      <div className="flex-1 min-h-0 rounded-lg border border-border bg-card overflow-hidden flex flex-col">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center py-16"><Loader2 className="animate-spin text-muted-foreground/70" size={24} /></div>
        ) : error ? (
          <div className="flex-1 flex items-center justify-center py-16 text-sm text-danger">Couldn't load progress. Try Refresh.</div>
        ) : (
          <div className="flex-1 min-h-0 overflow-auto">
            <table className="w-full table-fixed border-separate border-spacing-0 text-left">
              <colgroup>
                <col className="w-9" />
                <col />
                <col className="w-[13%] hidden sm:table-column" />
                {SUBJECTS.map((s) => <col key={s.key} className="w-[12%] hidden md:table-column" />)}
                <col className="w-[24%] sm:w-[14%] md:w-[10%]" />
                <col className="w-[9%] hidden sm:table-column" />
              </colgroup>
              <thead>
                <tr className="text-[11px] font-medium text-muted-foreground">
                  {['', 'member', 'role', ...SUBJECTS.map((s) => s.key), 'overall', 'recent'].map((k) => {
                    const subject = SUBJECTS.find((s) => s.key === k);
                    return (
                      <th key={k || 'x'}
                        className={`sticky top-0 z-10 bg-muted/50 border-b border-border px-3 py-2.5 font-medium whitespace-nowrap ${subject ? 'hidden md:table-cell' : ''} ${k === 'role' || k === 'recent' ? 'hidden sm:table-cell' : ''} ${k === 'recent' ? 'text-right' : ''}`}>
                        {k === 'member' && <SortHeader label="Member" k="name" sort={sort} dir={dir} onSort={onSort} />}
                        {k === 'role' && 'Role'}
                        {subject && (
                          <span className="inline-flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-sm" style={{ background: subject.color }} />
                            {subject.label}
                          </span>
                        )}
                        {k === 'overall' && <SortHeader label="Overall" k="overall" sort={sort} dir={dir} onSort={onSort} />}
                        {k === 'recent' && <SortHeader label="Last active" k="recent" sort={sort} dir={dir} onSort={onSort} className="justify-end" />}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="text-sm">
                {shown.length === 0 && (
                  <tr>
                    <td colSpan={colSpan} className="px-3 py-16 text-center text-sm text-muted-foreground">
                      {groupRows.length === 0 ? 'Nobody in this group has signed in yet.' : 'No one matches these filters.'}
                    </td>
                  </tr>
                )}
                {shown.map((r) => {
                  const isOpen = open === r.user_id;
                  const last = r.doneTasks ? ago(r.updated_at) : null;
                  return (
                    <Fragment key={r.user_id}>
                      <tr onClick={() => setOpen(isOpen ? null : r.user_id)}
                        className={`cursor-pointer transition-colors ${isOpen ? 'bg-muted/50' : 'hover:bg-muted/40'}`}>
                        <td className="pl-3 pr-0 py-3 border-b border-border/60 text-muted-foreground/70">
                          {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        </td>
                        <td className="px-3 py-3 border-b border-border/60">
                          <div className="flex items-center gap-3 min-w-0">
                            <Avatar src={r.member_photo || r.picture} name={r.display} size={32} />
                            <div className="min-w-0">
                              <div className="font-medium text-foreground truncate">{r.display}</div>
                              <div className="text-xs text-muted-foreground truncate">{r.email}</div>
                              <div className="sm:hidden mt-0.5"><RoleLabel role={r.member_role} /></div>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 border-b border-border/60 hidden sm:table-cell"><RoleLabel role={r.member_role} /></td>
                        {SUBJECTS.map((s) => (
                          <td key={s.key} className="px-3 py-3 border-b border-border/60 hidden md:table-cell">
                            <SubjectCell tracks={s.tracks.map(([label, id]) => [label, r.tracks[id]] as [string, TrackStat])} color={s.color} />
                          </td>
                        ))}
                        <td className="px-3 py-3 border-b border-border/60">
                          <div className="text-sm font-semibold text-foreground tabular-nums">{r.overall}%</div>
                          <Meter pct={r.overall} color="currentColor" className="mt-1.5 text-foreground" />
                        </td>
                        <td className="px-3 py-3 border-b border-border/60 text-right text-xs whitespace-nowrap hidden sm:table-cell">
                          {last ? <span className="text-muted-foreground">{last}</span> : <span className="text-muted-foreground/70">Not started</span>}
                        </td>
                      </tr>

                      {isOpen && (
                        <tr className="bg-muted/50">
                          <td className="border-b border-border" />
                          <td colSpan={colSpan - 1} className="px-3 pt-1 pb-4 border-b border-border">
                            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
                              {SUBJECTS.map((s) => (
                                <div key={s.key} className="rounded-md border border-border bg-card p-3">
                                  <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground mb-2">
                                    <span className="w-2 h-2 rounded-sm" style={{ background: s.color }} />
                                    {s.label}
                                  </div>
                                  {s.tracks.map(([label, id]) => {
                                    const t = r.tracks[id];
                                    return (
                                      <div key={id} className="py-1.5 border-t border-border/60 first-of-type:border-t-0">
                                        <div className="flex items-baseline justify-between text-xs">
                                          <span className="text-muted-foreground">{label}</span>
                                          <span className="tabular-nums text-muted-foreground">
                                            {t.doneDays} / {t.totalDays} days complete · <span className="text-foreground font-medium">{t.pct}%</span>
                                          </span>
                                        </div>
                                        <Meter pct={t.pct} color={s.color} className="mt-1.5" />
                                        <div className="mt-1 text-[11px] text-muted-foreground truncate" title={t.current ?? undefined}>
                                          {t.current ?? 'Not started'}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              ))}
                            </div>

                            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
                              <span className="text-foreground font-medium">Club member</span>
                              <select value={r.member_id ?? ''} disabled={linking === r.user_id}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) => linkMember(r.user_id, e.target.value ? Number(e.target.value) : null)}
                                className="h-7 rounded-md border border-border bg-card px-2 text-xs text-foreground outline-none focus:border-foreground/40 max-w-[260px]">
                                <option value="">Not in club</option>
                                {sortedMembers.map((m) => <option key={m.id} value={m.id}>{m.name} — {m.role}</option>)}
                              </select>
                              {linking === r.user_id && <Loader2 size={13} className="animate-spin text-muted-foreground/70" />}
                              {r.member_match && <span>{{ linked: 'Linked by an admin', email: 'Matched by student email', name: 'Matched by name' }[r.member_match]}</span>}
                              <span className="text-muted-foreground/50">|</span>
                              <span className="truncate">Account {r.name}</span>
                              <span>Last login {ago(r.last_login) ?? '—'}</span>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {!isLoading && !error && (
          <div className="shrink-0 border-t border-border bg-muted/50 px-3 py-2 text-[11px] text-muted-foreground flex justify-between gap-3">
            <span>{shown.length} of {groupRows.length} shown</span>
            <span className="hidden sm:inline">Members are matched by the student email in Members &amp; Projects, or by opening a row and linking them.</span>
          </div>
        )}
      </div>
    </AdminPage>
  );
}
