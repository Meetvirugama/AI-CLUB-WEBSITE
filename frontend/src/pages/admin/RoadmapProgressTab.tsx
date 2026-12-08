import { Fragment, useMemo, useState } from 'react';
import { Loader2, Search, RefreshCw, ChevronDown, ChevronRight, Link2 } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/apiClient';
import { COURSES, COURSE_ORDER } from '../../learnpath/data';
import { Course, Progress } from '../../learnpath/lib/types';
import { taskKey } from '../../learnpath/lib/storage';
import { useAdminRoadmapProgress, useAdminMembers, RoadmapProgressRow } from './queries';

const CORE_ROLES = new Set(['Convenor', 'Deputy Convenor', 'Core Member', 'Extended Core Member']);

type Filter = 'club' | 'core' | 'member' | 'everyone';
type SortKey = 'overall' | 'recent' | 'name';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'club', label: 'Core & Members' },
  { id: 'core', label: 'Core' },
  { id: 'member', label: 'Members' },
  { id: 'everyone', label: 'All signed-in users' },
];

const SHORT: Record<string, string> = {
  'genai-core': 'GenAI · Core', genai: 'GenAI · Full',
  'ml-core': 'ML · Core', ml: 'ML · Full',
  'dl-core': 'DL · Core', dl: 'DL · Full',
};

interface TrackStat {
  id: string;
  doneTasks: number;
  totalTasks: number;
  doneDays: number;
  totalDays: number;
  pct: number;
  /** Where they are: the first day not finished, after the last one they ticked anything in. */
  current: string | null;
}

function trackStat(course: Course, progress: Progress): TrackStat {
  let doneTasks = 0, totalTasks = 0, doneDays = 0, totalDays = 0;
  let lastTouched = -1;
  const days = course.phases.flatMap((p) => p.days);
  days.forEach((day, i) => {
    totalDays++;
    const done = day.tasks.filter((t) => progress[taskKey(day.id, t.id)]).length;
    totalTasks += day.tasks.length;
    doneTasks += done;
    if (done > 0) lastTouched = i;
    if (day.tasks.length > 0 && done === day.tasks.length) doneDays++;
  });
  let current: string | null = null;
  if (lastTouched >= 0) {
    const next = days.slice(lastTouched).find((d) => d.tasks.some((t) => !progress[taskKey(d.id, t.id)]));
    current = next ? `Day ${next.day} · ${next.title}` : 'Finished';
  }
  return { id: course.id, doneTasks, totalTasks, doneDays, totalDays, pct: totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0, current };
}

interface Row extends RoadmapProgressRow {
  tracks: TrackStat[];
  overall: number;
  doneTasks: number;
}

const roleClass = (role: string | null) =>
  !role ? 'bg-slate-50 text-slate-500 border-slate-200'
  : CORE_ROLES.has(role) ? 'bg-violet-50 text-violet-700 border-violet-200'
  : role === 'Member' ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
  : 'bg-emerald-50 text-emerald-700 border-emerald-200';

const ago = (iso: string | null) => {
  if (!iso) return '—';
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} d ago`;
  return new Date(iso).toLocaleDateString();
};

function Bar({ pct, color }: { pct: number; color: string }) {
  return (
    <div className="flex items-center gap-2 min-w-[86px]">
      <div className="h-1.5 flex-1 rounded-full bg-slate-100 overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className={`text-[11px] font-mono w-8 text-right ${pct ? 'text-slate-700' : 'text-slate-300'}`}>{pct}%</span>
    </div>
  );
}

interface Props {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function RoadmapProgressTab({ showToast }: Props) {
  const qc = useQueryClient();
  const { data: members = [] } = useAdminMembers();
  const [linking, setLinking] = useState<number | null>(null);
  const linkMember = async (userId: number, memberId: number | null) => {
    setLinking(userId);
    try {
      await api.put('/api/admin/roadmap-progress/link', { user_id: userId, member_id: memberId });
      await qc.invalidateQueries({ queryKey: ['admin', 'roadmapProgress'] });
      showToast(memberId ? 'Account linked to the club member.' : 'Account unlinked.', 'success');
    } catch {
      showToast('Could not save the link.', 'error');
    } finally {
      setLinking(null);
    }
  };
  const { data = [], isLoading, isFetching, refetch, error } = useAdminRoadmapProgress();
  const [filter, setFilter] = useState<Filter>('club');
  const [search, setSearch] = useState('');
  const [startedOnly, setStartedOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>('overall');
  const [open, setOpen] = useState<number | null>(null);

  const rows: Row[] = useMemo(() => data.map((r) => {
    const progress: Progress = Object.fromEntries(r.done.map((k) => [k, true]));
    const tracks = COURSE_ORDER.map((id) => trackStat(COURSES[id], progress));
    const doneTasks = tracks.reduce((a, t) => a + t.doneTasks, 0);
    const totalTasks = tracks.reduce((a, t) => a + t.totalTasks, 0);
    return { ...r, tracks, doneTasks, overall: totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0 };
  }), [data]);

  const inGroup = (r: Row, f: Filter) =>
    f === 'everyone' ? true
    : f === 'core' ? CORE_ROLES.has(r.member_role ?? '')
    : f === 'member' ? r.member_role === 'Member'
    : CORE_ROLES.has(r.member_role ?? '') || r.member_role === 'Member';

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows
      .filter((r) => inGroup(r, filter))
      .filter((r) => !startedOnly || r.doneTasks > 0)
      .filter((r) => !q || [r.name, r.email, r.member_name ?? ''].some((v) => v.toLowerCase().includes(q)))
      .sort((a, b) =>
        sort === 'name' ? (a.member_name ?? a.name).localeCompare(b.member_name ?? b.name)
        : sort === 'recent' ? (b.updated_at ?? '').localeCompare(a.updated_at ?? '')
        : b.doneTasks - a.doneTasks || (a.member_name ?? a.name).localeCompare(b.member_name ?? b.name));
  }, [rows, filter, search, startedOnly, sort]);

  const group = rows.filter((r) => inGroup(r, filter));
  const started = group.filter((r) => r.doneTasks > 0);
  const avg = started.length ? Math.round(started.reduce((a, r) => a + r.overall, 0) / started.length) : 0;
  const activeWeek = group.filter((r) => r.updated_at && Date.now() - new Date(r.updated_at).getTime() < 7 * 86400000).length;
  const trackStarters = COURSE_ORDER.map((id, i) => ({ id, n: group.filter((r) => r.tracks[i].doneTasks > 0).length }));
  const topTrack = trackStarters.reduce((a, b) => (b.n > a.n ? b : a), trackStarters[0]);
  const count = (f: Filter) => rows.filter((r) => inGroup(r, f)).length;

  return (
    <div>
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="text-xl font-bold font-display text-slate-900">Roadmap Progress</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            LearnPath progress of everyone who has signed in. DAU accounts are named by student ID: open a row
            and link the account to a club member to show it under their role.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email…"
              className="pl-7 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-slate-50 text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500 w-48" />
          </div>
          <button onClick={() => refetch()} title="Refresh"
            className="p-2 border border-slate-200 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50">
            <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-5">
        {FILTERS.map((f) => (
          <button key={f.id} onClick={() => setFilter(f.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${filter === f.id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'}`}>
            {f.label} <span className="opacity-70">({count(f.id)})</span>
          </button>
        ))}
        <label className="ml-auto flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer select-none">
          <input type="checkbox" checked={startedOnly} onChange={(e) => setStartedOnly(e.target.checked)} className="accent-indigo-600" />
          Started only
        </label>
        <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}
          className="border border-slate-200 rounded-lg text-xs bg-white text-slate-700 px-2 py-1.5 outline-none">
          <option value="overall">Most progress</option>
          <option value="recent">Recently active</option>
          <option value="name">Name</option>
        </select>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { label: 'Started a roadmap', value: `${started.length} / ${group.length}` },
          { label: 'Average progress (started)', value: `${avg}%` },
          { label: 'Active in the last 7 days', value: activeWeek },
          { label: 'Most started track', value: topTrack?.n ? `${SHORT[topTrack.id]} (${topTrack.n})` : '—' },
        ].map((c) => (
          <div key={c.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">{c.label}</div>
            <div className="text-xl font-bold text-slate-900 mt-1">{c.value}</div>
          </div>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="animate-spin text-indigo-600" size={32} /></div>
      ) : error ? (
        <p className="text-rose-600 text-center py-12">Couldn't load progress. Try refreshing.</p>
      ) : shown.length === 0 ? (
        <p className="text-slate-500 text-center py-12">
          {group.length === 0 && filter !== 'everyone'
            ? 'Nobody in this group has signed in to the site yet.'
            : 'No one matches these filters.'}
        </p>
      ) : (
        <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-100 border-b border-slate-200">
              <tr className="text-slate-700 text-[11px] uppercase tracking-wider font-semibold">
                <th className="p-3 w-6" />
                <th className="p-3">Person</th>
                <th className="p-3">Role</th>
                {COURSE_ORDER.map((id) => <th key={id} className="p-3 whitespace-nowrap">{SHORT[id]}</th>)}
                <th className="p-3">Overall</th>
                <th className="p-3 whitespace-nowrap">Last active</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-100">
              {shown.map((r) => {
                const photo = r.member_photo || r.picture;
                const isOpen = open === r.user_id;
                return (
                  <Fragment key={r.user_id}>
                    <tr onClick={() => setOpen(isOpen ? null : r.user_id)} className="hover:bg-slate-50 cursor-pointer">
                      <td className="p-3 text-slate-400">{isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2.5">
                          {photo ? (
                            <img src={photo} alt="" referrerPolicy="no-referrer" className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-200" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                              {(r.member_name || r.name).slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 truncate">{r.member_name || r.name}</div>
                            <div className="text-[11px] text-slate-500 truncate">{r.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${roleClass(r.member_role)}`}>
                          {r.member_role || 'Not in club'}
                        </span>
                      </td>
                      {r.tracks.map((t) => <td key={t.id} className="p-3"><Bar pct={t.pct} color={COURSES[t.id].color} /></td>)}
                      <td className="p-3"><Bar pct={r.overall} color="#4f46e5" /></td>
                      <td className="p-3 text-xs text-slate-500 whitespace-nowrap">{r.doneTasks ? ago(r.updated_at) : 'Not started'}</td>
                    </tr>
                    {isOpen && (
                      <tr className="bg-slate-50/70">
                        <td />
                        <td colSpan={COURSE_ORDER.length + 4} className="p-4">
                          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
                            {r.tracks.map((t) => (
                              <div key={t.id} className="rounded-lg border border-slate-200 bg-white p-3">
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-xs font-bold" style={{ color: COURSES[t.id].color }}>{COURSES[t.id].label}</span>
                                  <span className="text-xs font-mono text-slate-600">{t.pct}%</span>
                                </div>
                                <Bar pct={t.pct} color={COURSES[t.id].color} />
                                <div className="mt-2 text-[11px] text-slate-500 space-y-0.5">
                                  <div>{t.doneDays} / {t.totalDays} days complete · {t.doneTasks} / {t.totalTasks} tasks</div>
                                  <div className="text-slate-700">{t.current ? <>Now on: <b>{t.current}</b></> : 'Not started'}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                            <Link2 size={13} className="text-slate-400" />
                            <span>Club member:</span>
                            <select
                              value={r.member_id ?? ''}
                              disabled={linking === r.user_id}
                              onChange={(e) => linkMember(r.user_id, e.target.value ? Number(e.target.value) : null)}
                              onClick={(e) => e.stopPropagation()}
                              className="border border-slate-200 rounded-md bg-white text-slate-700 text-xs px-2 py-1 outline-none focus:border-indigo-500"
                            >
                              <option value="">— not in club —</option>
                              {[...members].sort((a, b) => a.name.localeCompare(b.name)).map((m) => (
                                <option key={m.id} value={m.id}>{m.name} · {m.role}</option>
                              ))}
                            </select>
                            {linking === r.user_id && <Loader2 size={13} className="animate-spin text-indigo-600" />}
                            <span className="text-slate-400">
                              {r.member_id ? (r.member_linked ? 'linked by an admin' : 'matched by name') : ''}
                              {' · '}account “{r.name}” · last login {ago(r.last_login)}
                            </span>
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
      <p className="mt-3 text-[11px] text-slate-400">
        Progress is saved when someone ticks tasks while signed in; anything done signed-out stays in that browser
        until they sign in on it.
      </p>
    </div>
  );
}
