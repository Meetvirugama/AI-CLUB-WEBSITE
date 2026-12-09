/**
 * Chatbot analytics: how much the club chatbot is used, how well it answers, and the health of its API keys.
 * Report from /api/admin/analytics/chatbot, single requests from /api/admin/analytics/chatbot/requests.
 * Nothing here shows what people typed: only counts, timings and token use.
 */
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import { api } from '../../lib/apiClient';
import { AdminPage, DataTable, FilterSelect, PageTabs, Pagination, Panel, Segmented, Spinner, StatStrip, Toolbar, Column } from './ui/layout';
import { Badge, Button, Dot, cx } from './ui/primitives';
import { DayBars, RankBars, change } from './ui/charts';
import { errorMessage, Page } from './adminApi';

type Range = '7' | '30' | '90';
type View = 'overview' | 'requests';

interface Period {
  requests: number; successful: number; failed: number; rate_limited: number; fallbacks: number;
  success_rate: number | null; avg_latency_ms: number | null; input_tokens: number; output_tokens: number;
  groq_requests: number; gemini_requests: number;
  topics: { knowledge: number; navigation: number; greetings: number; out_of_scope: number; restricted: number; no_answer: number };
}
interface ModelRow { provider: string; model: string; requests: number; total_tokens: number; failures: number; avg_latency_ms: number | null }
interface ChatReport {
  days: number; totals: Period; previous: Period; by_day: { date: string; requests: number; failed: number; tokens: number }[];
  status: { ready: boolean; groq_keys: number; gemini_keys: number; today_requests: number };
  models: ModelRow[]; keys: KeyRow[];
}
interface KeyRow {
  label: string; provider: string; key_idx: number; status: string; requests_today: number; successes_today: number;
  failures_today: number; rate_limits_today: number; tokens_in_today: number; tokens_out_today: number; last_used: string | null;
}
interface Activity {
  id: number; created_at: string; request_type: string; provider: string | null; model: string | null; key_label: string | null;
  input_tokens: number; output_tokens: number; latency_ms: number | null; status: string; fallback_used: boolean;
}

const TOPICS: { key: keyof Period['topics']; label: string }[] = [
  { key: 'knowledge', label: 'About the club' },
  { key: 'navigation', label: 'Finding a page' },
  { key: 'greetings', label: 'Greetings' },
  { key: 'out_of_scope', label: 'Off topic' },
  { key: 'no_answer', label: 'No answer found' },
  { key: 'restricted', label: 'Refused (restricted)' },
];
const TYPE_LABEL: Record<string, string> = {
  llm: 'AI answer', knowledge: 'About the club', navigation: 'Finding a page', greeting: 'Greeting',
  out_of_scope: 'Off topic', restricted: 'Refused', no_answer: 'No answer', error: 'Error',
};
const KEY_TONE: Record<string, 'success' | 'warning' | 'danger' | 'neutral'> = {
  healthy: 'success', rate_limited: 'warning', cooling: 'warning', error: 'danger', unknown: 'neutral',
};

const n = (v: number) => v.toLocaleString('en-IN');
const ms = (v: number | null | undefined) => (v == null ? '—' : v >= 1000 ? `${(v / 1000).toFixed(1)}s` : `${Math.round(v)}ms`);
const tokens = (v: number) => (v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : v >= 10_000 ? `${Math.round(v / 1000)}k` : n(v));
const fmtTime = (iso: string) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
const ago = (iso: string | null) => {
  if (!iso) return 'Not used yet';
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  return s < 60 ? 'Just now' : s < 3600 ? `${Math.floor(s / 60)}m ago` : s < 86400 ? `${Math.floor(s / 3600)}h ago` : fmtTime(iso);
};

/** On large screens the panels share the screen in two rows and scroll inside. */
const GRID = 'grid grid-cols-1 gap-4 lg:grid-cols-12 lg:grid-rows-2 lg:flex-1 lg:min-h-0';
const Loading = () => <div className="h-full min-h-32 flex items-center justify-center"><Spinner /></div>;

export default function ChatbotAnalyticsTab() {
  const [range, setRange] = useState<Range>('30');
  const [view, setView] = useState<View>('overview');
  const days = Number(range);
  const report = useQuery({
    queryKey: ['admin', 'analytics', 'chatbot', days],
    queryFn: () => api.get<ChatReport>(`/api/admin/analytics/chatbot?days=${days}`, { cache: 'no-store' }),
    staleTime: 60_000,
  });
  const r = report.data;
  const t = r?.totals, p = r?.previous;
  const o = r?.status;

  return (
    <AdminPage title="Chatbot analytics" description="Usage and health of the club chatbot. What people type is never stored here."
      actions={<>
        <Segmented<Range> value={range} onChange={setRange} options={[{ id: '7', label: '7 days' }, { id: '30', label: '30 days' }, { id: '90', label: '90 days' }]} />
        <Button icon={<RefreshCw size={13} className={cx(report.isFetching && 'animate-spin')} />} onClick={() => report.refetch()}>Refresh</Button>
      </>}>

      <PageTabs<View> value={view} onChange={setView} tabs={[{ id: 'overview', label: 'Overview' }, { id: 'requests', label: 'Requests', count: t?.requests }]} />

      {view === 'requests' ? <Requests days={days} /> : <>
      {o && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <Dot color={o.ready ? 'hsl(var(--success))' : 'hsl(var(--danger))'} label={o.ready ? 'Answering normally' : 'No AI provider is ready'} />
          <span>{o.groq_keys} Groq key{o.groq_keys === 1 ? '' : 's'} · {o.gemini_keys} Gemini key{o.gemini_keys === 1 ? '' : 's'}</span>
          <span>{n(o.today_requests)} questions today</span>
        </div>
      )}
      {report.error && <p className="rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-[13px] text-danger">{errorMessage(report.error, "Couldn't load chatbot analytics.")}</p>}

      <StatStrip loading={!r} stats={[
        { label: 'Questions', value: t ? n(t.requests) : 0, hint: change(t?.requests, p?.requests, days) },
        { label: 'Answered without error', value: t?.success_rate == null ? '—' : `${t.success_rate}%`, hint: t ? `${n(t.failed)} failed · ${change(t.success_rate, p?.success_rate, days, 'pts')}` : '' },
        { label: 'Average response time', value: ms(t?.avg_latency_ms), hint: change(t?.avg_latency_ms, p?.avg_latency_ms, days) },
        { label: 'Tokens used', value: t ? tokens(t.input_tokens + t.output_tokens) : 0, hint: t ? `${tokens(t.input_tokens)} in · ${tokens(t.output_tokens)} out` : '' },
      ]} />

      <div className={GRID}>
        <Panel title="Questions per day" description={`Last ${days} days`} className="lg:col-span-8 lg:min-h-0">
          {r ? <DayBars noun="Questions" height="flex-1" points={r.by_day.map((d) => ({ date: d.date, value: d.requests, detail: d.failed ? `${n(d.failed)} failed` : undefined }))} />
            : <Loading />}
        </Panel>
        <Panel title="What people asked about" className="lg:col-span-4 lg:min-h-0" bodyClassName="overflow-y-auto">
          {t ? <RankBars empty="No questions yet." rows={TOPICS.map((tp) => ({ key: tp.key, label: tp.label, value: t.topics[tp.key] })).filter((x) => x.value > 0).sort((a, b) => b.value - a.value)} />
            : <Loading />}
        </Panel>
        <Panel className="lg:col-span-6 lg:min-h-0" bodyClassName="overflow-y-auto" title="Models" description={t ? `Groq ${n(t.groq_requests)} · Gemini ${n(t.gemini_requests)}${t.fallbacks ? ` · ${n(t.fallbacks)} fell back to another key` : ''}` : undefined}>
          {r ? (
            r.models.length === 0 ? <p className="px-4 py-8 text-center text-xs text-muted-foreground">No AI answers in this period.</p> : (
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-card"><tr className="text-muted-foreground text-left">
                  <th className="px-4 py-2 font-medium">Model</th><th className="px-2 py-2 font-medium text-right">Requests</th>
                  <th className="px-2 py-2 font-medium text-right">Failed</th><th className="px-2 py-2 font-medium text-right">Avg time</th><th className="px-4 py-2 font-medium text-right">Tokens</th>
                </tr></thead>
                <tbody>
                  {r.models.map((m) => (
                    <tr key={`${m.provider}-${m.model}`} className="border-t border-border">
                      <td className="px-4 py-2 min-w-0"><div className="text-foreground truncate">{m.model}</div><div className="text-[11px] text-muted-foreground capitalize">{m.provider}</div></td>
                      <td className="px-2 py-2 text-right tabular-nums">{n(m.requests)}</td>
                      <td className={cx('px-2 py-2 text-right tabular-nums', m.failures ? 'text-danger' : 'text-muted-foreground')}>{n(m.failures)}</td>
                      <td className="px-2 py-2 text-right tabular-nums text-muted-foreground">{ms(m.avg_latency_ms)}</td>
                      <td className="px-4 py-2 text-right tabular-nums text-muted-foreground">{tokens(m.total_tokens)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          ) : <Loading />}
        </Panel>

        <Panel title="API keys" description="Today" className="lg:col-span-6 lg:min-h-0" bodyClassName="overflow-y-auto">
          {r ? (
            r.keys.length === 0 ? <p className="px-4 py-8 text-center text-xs text-muted-foreground">No keys configured.</p> : (
              <ul className="divide-y divide-border">
                {r.keys.map((k) => (
                  <li key={`${k.provider}-${k.key_idx}`} className="px-4 py-2.5 flex items-center gap-3 text-xs">
                    <span className="text-foreground font-medium w-28 shrink-0 truncate">{k.label}</span>
                    <Badge tone={KEY_TONE[k.status] ?? 'neutral'}>{k.status.replace(/_/g, ' ')}</Badge>
                    <span className="ml-auto tabular-nums text-muted-foreground text-right">
                      {n(k.requests_today)} req{k.failures_today ? <span className="text-danger"> · {n(k.failures_today)} failed</span> : ''}{k.rate_limits_today ? <span className="text-warning"> · {n(k.rate_limits_today)} limited</span> : ''}
                    </span>
                    <span className="w-24 text-right text-muted-foreground hidden sm:inline">{ago(k.last_used)}</span>
                  </li>
                ))}
              </ul>
            )
          ) : <Loading />}
        </Panel>
      </div>
      </>}
    </AdminPage>
  );
}

function Requests({ days }: { days: number }) {
  const [kind, setKind] = useState('all');
  const [result, setResult] = useState('all');
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [days, kind, result]);
  const q = useQuery({
    queryKey: ['admin', 'analytics', 'chatbot', 'requests', { days, kind, result, page }],
    queryFn: () => api.get<Page<Activity>>(`/api/admin/analytics/chatbot/requests?days=${days}&page=${page}&page_size=50${kind === 'all' ? '' : `&kind=${kind}`}${result === 'all' ? '' : `&status=${result}`}`, { cache: 'no-store' }),
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });
  const columns: Column<Activity>[] = [
    { key: 'time', header: 'Time', width: 'w-[17%]', render: (a) => <span className="text-xs text-foreground">{fmtTime(a.created_at)}</span> },
    { key: 'type', header: 'Kind', width: 'w-[16%]', render: (a) => <span className="text-xs text-foreground">{TYPE_LABEL[a.request_type] ?? a.request_type}</span> },
    {
      key: 'model', header: 'Answered by', hideBelow: 'md',
      render: (a) => a.model
        ? <span className="text-xs text-muted-foreground truncate block">{a.model}{a.key_label ? ` · ${a.key_label}` : ''}{a.fallback_used ? ' · fallback' : ''}</span>
        : <span className="text-xs text-muted-foreground">Built-in reply</span>,
    },
    { key: 'tokens', header: 'Tokens', width: 'w-[11%]', align: 'right', hideBelow: 'sm', render: (a) => <span className="text-xs tabular-nums text-muted-foreground">{a.input_tokens + a.output_tokens ? n(a.input_tokens + a.output_tokens) : '—'}</span> },
    { key: 'latency', header: 'Time taken', width: 'w-[11%]', align: 'right', render: (a) => <span className="text-xs tabular-nums text-muted-foreground">{a.latency_ms ? ms(a.latency_ms) : '—'}</span> },
    {
      key: 'status', header: 'Result', width: 'w-[13%]', align: 'right',
      render: (a) => <Badge tone={a.status === 'success' ? 'success' : a.status === 'rate_limited' ? 'warning' : 'danger'}>{a.status === 'success' ? 'Answered' : a.status.replace(/_/g, ' ')}</Badge>,
    },
  ];
  const data = q.data;
  return (
    <>
      <Toolbar>
        <span className="text-xs text-muted-foreground">Each question in the last {days} days: timing and tokens only, never the text.</span>
        <div className="sm:ml-auto" />
        <FilterSelect label="Kind" value={kind} onChange={setKind} options={[
          { id: 'all', label: 'Any kind' },
          ...['knowledge', 'navigation', 'greeting', 'out_of_scope', 'no_answer', 'restricted'].map((k) => ({ id: k, label: TYPE_LABEL[k] })),
        ]} />
        <FilterSelect label="Result" value={result} onChange={setResult} options={[
          { id: 'all', label: 'Any result' }, { id: 'success', label: 'Answered' }, { id: 'failed', label: 'Failed' },
        ]} />
      </Toolbar>
      <DataTable<Activity>
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(a) => a.id}
        loading={q.isLoading}
        refreshing={q.isFetching && !q.isLoading}
        error={q.error ? errorMessage(q.error, "Couldn't load questions.") : null}
        empty="No questions match."
        footer={data && <Pagination page={data.page} pages={data.pages} total={data.total} pageSize={data.page_size} onPage={setPage} />}
      />
    </>
  );
}
