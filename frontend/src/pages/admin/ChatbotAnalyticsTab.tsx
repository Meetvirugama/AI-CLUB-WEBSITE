/**
 * Chatbot analytics: how much the club chatbot is used, how well it answers, and the health of its API keys.
 * Period report from /api/admin/analytics/chatbot; models, keys and recent requests from /api/admin/chatbot/*.
 * Nothing here shows what people typed: only counts, timings and token use.
 */
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import { api } from '../../lib/apiClient';
import { AdminPage, DataTable, Panel, Segmented, Spinner, StatStrip, Column } from './ui/layout';
import { Badge, Button, Dot, cx } from './ui/primitives';
import { DayBars, RankBars, change } from './ui/charts';
import { errorMessage } from './adminApi';

type Range = '7' | '30' | '90';

interface Period {
  requests: number; successful: number; failed: number; rate_limited: number; fallbacks: number;
  success_rate: number | null; avg_latency_ms: number | null; input_tokens: number; output_tokens: number;
  groq_requests: number; gemini_requests: number;
  topics: { knowledge: number; navigation: number; greetings: number; out_of_scope: number; restricted: number; no_answer: number };
}
interface ChatReport { days: number; totals: Period; previous: Period; by_day: { date: string; requests: number; failed: number; tokens: number }[] }
interface Overview { groq_keys_total: number; gemini_keys_total: number; provider_pool_ready: boolean; today_requests: number }
interface Providers {
  providers: { provider: string; requests: number; failures: number; success_rate: number | null; avg_latency_ms: number | null; total_tokens: number }[];
  models: { provider: string; model: string; requests: number; total_tokens: number; failures: number; avg_latency_ms: number | null }[];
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

const get = <T,>(path: string) => () => api.get<T>(path, { cache: 'no-store' });

export default function ChatbotAnalyticsTab() {
  const [range, setRange] = useState<Range>('30');
  const days = Number(range);
  const report = useQuery({ queryKey: ['admin', 'analytics', 'chatbot', days], queryFn: get<ChatReport>(`/api/admin/analytics/chatbot?days=${days}`), staleTime: 60_000 });
  const overview = useQuery({ queryKey: ['admin', 'chatbot', 'overview'], queryFn: get<Overview>('/api/admin/chatbot/overview'), staleTime: 30_000 });
  const providers = useQuery({ queryKey: ['admin', 'chatbot', 'providers', days], queryFn: get<Providers>(`/api/admin/chatbot/providers?days=${days}`), staleTime: 60_000 });
  const keys = useQuery({ queryKey: ['admin', 'chatbot', 'keys'], queryFn: get<{ keys: KeyRow[] }>('/api/admin/chatbot/keys'), staleTime: 30_000 });
  const activity = useQuery({ queryKey: ['admin', 'chatbot', 'activity'], queryFn: get<{ events: Activity[] }>('/api/admin/chatbot/activity?limit=50'), staleTime: 30_000 });
  const refreshing = report.isFetching || overview.isFetching || providers.isFetching || keys.isFetching || activity.isFetching;
  const refresh = () => { report.refetch(); overview.refetch(); providers.refetch(); keys.refetch(); activity.refetch(); };

  const r = report.data;
  const t = r?.totals, p = r?.previous;
  const o = overview.data;

  return (
    <AdminPage fill={false} title="Chatbot analytics" description="Usage and health of the club chatbot. What people type is never stored here."
      actions={<>
        <Segmented<Range> value={range} onChange={setRange} options={[{ id: '7', label: '7 days' }, { id: '30', label: '30 days' }, { id: '90', label: '90 days' }]} />
        <Button icon={<RefreshCw size={13} className={cx(refreshing && 'animate-spin')} />} onClick={refresh}>Refresh</Button>
      </>}>

      {o && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <Dot color={o.provider_pool_ready ? 'hsl(var(--success))' : 'hsl(var(--danger))'} label={o.provider_pool_ready ? 'Answering normally' : 'No AI provider is ready'} />
          <span>{o.groq_keys_total} Groq key{o.groq_keys_total === 1 ? '' : 's'} · {o.gemini_keys_total} Gemini key{o.gemini_keys_total === 1 ? '' : 's'}</span>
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

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Questions per day" description={`Last ${days} days`} className="lg:col-span-2">
          {r ? <DayBars noun="Questions" points={r.by_day.map((d) => ({ date: d.date, value: d.requests, detail: d.failed ? `${n(d.failed)} failed` : undefined }))} />
            : <div className="h-52 flex items-center justify-center"><Spinner /></div>}
        </Panel>
        <Panel title="What people asked about">
          {t ? <RankBars empty="No questions yet." rows={TOPICS.map((tp) => ({ key: tp.key, label: tp.label, value: t.topics[tp.key] })).filter((x) => x.value > 0).sort((a, b) => b.value - a.value)} />
            : <div className="h-40 flex items-center justify-center"><Spinner /></div>}
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Models" description={t ? `Groq ${n(t.groq_requests)} · Gemini ${n(t.gemini_requests)}${t.fallbacks ? ` · ${n(t.fallbacks)} fell back to another key` : ''}` : undefined}>
          {providers.data ? (
            providers.data.models.length === 0 ? <p className="px-4 py-8 text-center text-xs text-muted-foreground">No AI answers in this period.</p> : (
              <table className="w-full text-xs">
                <thead><tr className="text-muted-foreground text-left">
                  <th className="px-4 py-2 font-medium">Model</th><th className="px-2 py-2 font-medium text-right">Requests</th>
                  <th className="px-2 py-2 font-medium text-right">Failed</th><th className="px-2 py-2 font-medium text-right">Avg time</th><th className="px-4 py-2 font-medium text-right">Tokens</th>
                </tr></thead>
                <tbody>
                  {providers.data.models.map((m) => (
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
          ) : <div className="h-32 flex items-center justify-center">{providers.error ? <span className="text-xs text-danger">{errorMessage(providers.error)}</span> : <Spinner />}</div>}
        </Panel>

        <Panel title="API keys" description="Today">
          {keys.data ? (
            keys.data.keys.length === 0 ? <p className="px-4 py-8 text-center text-xs text-muted-foreground">No keys configured.</p> : (
              <ul className="divide-y divide-border">
                {keys.data.keys.map((k) => (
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
          ) : <div className="h-32 flex items-center justify-center">{keys.error ? <span className="text-xs text-danger">{errorMessage(keys.error)}</span> : <Spinner />}</div>}
        </Panel>
      </div>

      <RecentRequests q={activity} />
    </AdminPage>
  );
}

function RecentRequests({ q }: { q: { data?: { events: Activity[] }; isLoading: boolean; isFetching: boolean; error: unknown } }) {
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
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-[13px] font-semibold text-foreground">Latest 50 questions <span className="font-normal text-muted-foreground">· timing and tokens only</span></h2>
      <DataTable<Activity>
        columns={columns}
        rows={q.data?.events ?? []}
        rowKey={(a) => a.id}
        loading={q.isLoading}
        refreshing={q.isFetching && !q.isLoading}
        error={q.error ? errorMessage(q.error, "Couldn't load recent questions.") : null}
        empty="No questions yet."
      />
    </section>
  );
}
