/**
 * Homepage Strip: the scrolling row of topics under the homepage hero.
 * Backed by /api/admin/home-topics (backend/admin_api/home_topics.py).
 */
import { FormEvent, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { AdminPage, StatStrip, Toolbar, Segmented, DataTable, Drawer, Column } from './ui/layout';
import { Badge, Button, Field, FormSection, IconButton, Input, RowActions, cx } from './ui/primitives';
import { useEditForm } from './ui/useEditForm';
import { useReorder } from './ui/reorder';
import { AdminTabProps, errorMessage, fieldErrors, fmtDate, useAdminList, useAdminSummary, useAdminWrites } from './adminApi';
import { DEFAULT_TOPICS, HOME_TOPICS_KEY } from '../../components/redesign/homeTopics';

interface AdminHomeTopic { id: number; label: string; order_no: number; is_active: boolean; created_at: string }
interface TopicsSummary { total: number; shown: number }

type Shown = 'all' | 'shown' | 'hidden';

/** The strip as visitors see it: shown topics in order, separated by stars. */
function StripPreview({ labels, fallback }: { labels: string[]; fallback: boolean }) {
  return (
    <section className="rounded-lg border border-border bg-card overflow-hidden">
      <header className="h-10 px-4 flex items-center justify-between border-b border-border">
        <h2 className="text-[13px] font-semibold text-foreground">On the homepage</h2>
        {fallback
          ? <Badge tone="warning">No topics shown · the site uses its built-in list</Badge>
          : <span className="text-xs text-muted-foreground">{labels.length} topics, scrolling left</span>}
      </header>
      <div className="relative overflow-hidden py-4 [mask-image:linear-gradient(90deg,transparent,#000_4%,#000_96%,transparent)]">
        <div className="flex w-max items-center">
          {labels.map((t, i) => (
            <span key={`${t}-${i}`} className={cx('flex items-center whitespace-nowrap px-4 text-lg font-medium', fallback ? 'text-muted-foreground' : 'text-foreground')}>
              {t}<span className="ml-8 text-xs text-muted-foreground">✦</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function ManageHomepageTab({ showToast, openConfirm }: AdminTabProps) {
  const qc = useQueryClient();
  const [shown, setShown] = useState<Shown>('all');
  const [editing, setEditing] = useState<AdminHomeTopic | null>(null);
  const [draft, setDraft] = useState('');
  const [draftError, setDraftError] = useState('');

  const list = useAdminList<AdminHomeTopic>('home-topics', { shown: shown === 'all' ? null : shown === 'shown', page_size: 200 });
  const all = useAdminList<AdminHomeTopic>('home-topics', { page_size: 200 });
  const summary = useAdminSummary<TopicsSummary>('home-topics');
  const writes = useAdminWrites<AdminHomeTopic>('home-topics', [['admin', 'overview'], HOME_TOPICS_KEY]);
  const rows = list.data?.items ?? [];
  const s = summary.data;
  const order = useReorder<AdminHomeTopic>('home-topics', rows, writes.reorder, (m) => showToast(m, 'error'), (t) => t.label);
  const live = (all.data?.items ?? []).filter((t) => t.is_active).map((t) => t.label);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) { setDraftError('Type a topic first.'); return; }
    try {
      await writes.create.mutateAsync({ label: draft, is_active: true });
      setDraft(''); setDraftError('');
      showToast('Topic added to the end of the strip.', 'success');
    } catch (err) {
      setDraftError(fieldErrors(err).label ?? errorMessage(err, 'Adding failed.'));
    }
  };

  const toggle = async (t: AdminHomeTopic) => {
    try {
      await writes.update.mutateAsync({ id: t.id, body: { is_active: !t.is_active } });
      showToast(t.is_active ? `${t.label} hidden.` : `${t.label} shown.`, 'success');
    } catch (e) { showToast(errorMessage(e, "Couldn't change it."), 'error'); }
  };

  const remove = (t: AdminHomeTopic) => openConfirm(`Delete ${t.label}?`, "It will be removed from the strip. To take it off for now, hide it instead.", async () => {
    try {
      await writes.remove.mutateAsync(t.id);
      showToast(`${t.label} deleted.`, 'success');
      setEditing(null);
    } catch (e) { showToast(errorMessage(e, 'Delete failed.'), 'error'); }
  }, true);

  const columns: Column<AdminHomeTopic>[] = [
    ...(shown === 'all' ? [order.column] : []),
    {
      key: 'label', header: 'Topic',
      render: (t) => <span className={cx('font-medium truncate block', t.is_active ? 'text-foreground' : 'text-muted-foreground line-through decoration-muted-foreground/40')}>{t.label}</span>,
    },
    {
      key: 'shown', header: 'On the site', width: 'w-[150px]',
      render: (t) => (
        <button onClick={(e) => { e.stopPropagation(); toggle(t); }} disabled={writes.update.isPending}
          className={cx('inline-flex items-center gap-1.5 h-6 px-2 rounded-md border text-[11px] font-medium transition-colors',
            t.is_active ? 'bg-success/10 text-success border-success/20 hover:bg-success/15' : 'bg-muted text-muted-foreground border-border hover:text-foreground')}>
          {t.is_active ? <Eye size={12} /> : <EyeOff size={12} />}{t.is_active ? 'Shown' : 'Hidden'}
        </button>
      ),
    },
    { key: 'created', header: 'Added', width: 'w-[120px]', hideBelow: 'md', render: (t) => <span className="text-xs text-muted-foreground">{fmtDate(t.created_at)}</span> },
    { key: 'actions', header: <span className="sr-only">Actions</span>, width: 'w-[84px]', align: 'right',
      render: (t) => <RowActions label={t.label} onEdit={() => setEditing(t)} onDelete={() => remove(t)} /> },
  ];

  return (
    <AdminPage title="Homepage Strip" description="The scrolling row of topics under the homepage hero.">
      <StatStrip loading={!s} stats={[
        { label: 'Topics', value: s?.total ?? 0, hint: 'Shown and hidden' },
        { label: 'On the site', value: s?.shown ?? 0, hint: s && s.shown === 0 ? 'Using the built-in list' : 'In this order' },
        { label: 'Hidden', value: s ? s.total - s.shown : 0, hint: 'Kept for later' },
      ]} />

      <StripPreview labels={live.length ? live : DEFAULT_TOPICS} fallback={!all.isLoading && live.length === 0} />

      <Toolbar>
        <Segmented<Shown> value={shown} onChange={setShown} options={[
          { id: 'all', label: 'All', count: s?.total },
          { id: 'shown', label: 'Shown', count: s?.shown },
          { id: 'hidden', label: 'Hidden', count: s ? s.total - s.shown : undefined },
        ]} />
        <form onSubmit={add} className="flex items-start gap-2 w-full sm:w-auto sm:ml-auto">
          <div className="flex-1 sm:w-64">
            <Input value={draft} onChange={(e) => { setDraft(e.target.value); setDraftError(''); }} invalid={!!draftError}
              placeholder="New topic, e.g. Kaggle contests" maxLength={120} aria-label="New topic" />
            {draftError && <p className="mt-1 text-[11px] text-danger">{draftError}</p>}
          </div>
          <Button type="submit" variant="primary" icon={<Plus size={14} />} loading={writes.create.isPending}>Add</Button>
        </form>
      </Toolbar>

      <DataTable<AdminHomeTopic>
        columns={columns}
        rows={rows}
        rowKey={(t) => t.id}
        loading={list.isLoading}
        refreshing={(list.isFetching && !list.isLoading) || order.busy}
        error={list.error ? errorMessage(list.error, "Couldn't load topics.") : null}
        empty={shown === 'all' ? 'No topics yet. The site shows its built-in list until you add some.' : `No ${shown} topics.`}
        onRowClick={setEditing}
      />

      <TopicDrawer editing={editing} onClose={() => setEditing(null)} onDelete={remove} onToggle={toggle}
        save={async (id, body) => {
          await writes.update.mutateAsync({ id, body });
          await qc.invalidateQueries({ queryKey: HOME_TOPICS_KEY });
          showToast('Topic saved.', 'success');
          setEditing(null);
        }} />
    </AdminPage>
  );
}

type TopicForm = { label: string };

function TopicDrawer({ editing, onClose, onDelete, onToggle, save }: {
  editing: AdminHomeTopic | null; onClose: () => void; onDelete: (t: AdminHomeTopic) => void; onToggle: (t: AdminHomeTopic) => void;
  save: (id: number, body: TopicForm) => Promise<void>;
}) {
  const f = useEditForm<AdminHomeTopic, TopicForm>(editing, { label: '' }, (t) => ({ label: t.label }));
  const submit = f.submit(() => save(f.row!.id, f.form), () => (f.form.label.trim() ? {} : { label: 'Label is required.' }));
  return (
    <Drawer open={editing !== null} onClose={onClose} width="max-w-md"
      title={f.row?.label ?? ''} description={f.row ? (f.row.is_active ? 'Shown on the homepage' : 'Hidden from the homepage') : undefined}
      footer={<>
        {f.row && <Button variant="danger" className="mr-auto" icon={<Trash2 size={13} />} onClick={() => onDelete(f.row!)}>Delete</Button>}
        {f.formError && <span className="text-xs text-danger mr-2 truncate">{f.formError}</span>}
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" type="submit" form="topic-form" loading={f.saving}>Save changes</Button>
      </>}>
      <form id="topic-form" onSubmit={submit}>
        <FormSection title="Topic">
          <Field label="Label" required error={f.errors.label} hint="Short is best: two to four words."><Input {...f.text('label')} maxLength={120} /></Field>
          {f.row && (
            <div className="flex items-center justify-between rounded-md border border-border px-3 py-2.5">
              <div>
                <div className="text-[13px] text-foreground">{f.row.is_active ? 'Shown on the site' : 'Hidden from the site'}</div>
                <div className="text-[11px] text-muted-foreground">Hidden topics stay here for later.</div>
              </div>
              <IconButton label={f.row.is_active ? 'Hide' : 'Show'} onClick={() => onToggle(f.row!)} className="w-auto px-2.5 border border-border text-xs gap-1.5">
                {f.row.is_active ? <><EyeOff size={13} /> Hide</> : <><Eye size={13} /> Show</>}
              </IconButton>
            </div>
          )}
        </FormSection>
      </form>
    </Drawer>
  );
}
