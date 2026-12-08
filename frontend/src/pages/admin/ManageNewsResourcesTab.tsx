/**
 * News & Resources: the News page's items and the learning resources list.
 * Backed by /api/admin/news and /api/admin/resources (backend/admin_api/news_resources.py).
 */
import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ExternalLink, ImageOff, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  AdminPage, PageTabs, StatStrip, Toolbar, Segmented, SearchInput, FilterSelect, DataTable, Pagination, Drawer,
  Column, SortState,
} from './ui/layout';
import { Badge, Button, Field, FormSection, IconButton, Input, Textarea } from './ui/primitives';
import { useEditForm } from './ui/useEditForm';
import { AdminTabProps, errorMessage, fmtDate, host, useAdminList, useAdminSummary, useAdminWrites, useDebounced } from './adminApi';

const PAGE_SIZE = 50;

// ─── Types (backend/admin_api/news_resources.py) ──────────────────────────────

interface AdminNews {
  id: number; title: string | null; description: string | null; link: string | null;
  sources: string | null; image_url: string | null; created_at: string;
}
interface NewsSummary { total: number; added_30d: number; with_image: number; with_link: number }

interface AdminResource {
  id: number; title: string; description: string; resource_type: string; url: string; group_name: string; order_no: number;
}
interface ResourcesSummary { total: number; by_type: Record<string, number>; groups: { name: string; count: number }[] }

/** Suggested types; the site also uses others (PAPERS, TOOLS, …), so any short word is allowed. */
const RESOURCE_TYPES = ['VIDEO', 'COURSE', 'BOOK', 'PAPERS', 'ARTICLE', 'TOOLS', 'DATA'];
const typeLabel = (t: string) => t.charAt(0) + t.slice(1).toLowerCase();
const TYPE_TONE: Record<string, 'info' | 'success' | 'warning' | 'neutral'> = { VIDEO: 'info', COURSE: 'success', BOOK: 'warning' };

function LinkOut({ href }: { href: string | null }) {
  if (!href) return <span className="text-xs text-muted-foreground">—</span>;
  return (
    <a href={href} target="_blank" rel="noreferrer" title={href} onClick={(e) => e.stopPropagation()}
      className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground max-w-full">
      <span className="truncate">{host(href)}</span><ExternalLink size={11} className="shrink-0" />
    </a>
  );
}

/** A small news image; a placeholder when there is none or it fails to load. */
function Thumb({ src }: { src: string | null }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [src]);
  return src && !broken
    ? <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setBroken(true)} className="w-12 h-8 rounded object-cover bg-muted shrink-0" />
    : <div title={src ? "Image didn't load" : 'No image'} className="w-12 h-8 rounded bg-muted flex items-center justify-center shrink-0 text-muted-foreground/60"><ImageOff size={13} /></div>;
}

function RowActions({ label, onEdit, onDelete }: { label: string; onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex justify-end gap-0.5 opacity-70 group-hover:opacity-100" onClick={(e) => e.stopPropagation()}>
      <IconButton label={`Edit ${label}`} onClick={onEdit}><Pencil size={14} /></IconButton>
      <IconButton label={`Delete ${label}`} onClick={onDelete} className="hover:text-danger"><Trash2 size={14} /></IconButton>
    </div>
  );
}

// ─── News ─────────────────────────────────────────────────────────────────────

type ImageFilter = 'all' | 'image' | 'noimage';

function NewsView({ showToast, openConfirm, editing, setEditing }: AdminTabProps & {
  editing: AdminNews | 'new' | null; setEditing: (n: AdminNews | 'new' | null) => void;
}) {
  const [image, setImage] = useState<ImageFilter>('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortState>({ key: 'created', order: 'desc' });
  const [page, setPage] = useState(1);
  const q = useDebounced(search);
  useEffect(() => setPage(1), [image, q, sort]);

  const list = useAdminList<AdminNews>('news', {
    q, has_image: image === 'all' ? null : image === 'image', sort: sort.key, order: sort.order, page, page_size: PAGE_SIZE,
  });
  const summary = useAdminSummary<NewsSummary>('news');
  const writes = useAdminWrites<AdminNews>('news', [['admin', 'overview']]);
  const s = summary.data;

  const remove = (n: AdminNews) => openConfirm('Delete this news item?', `"${n.title || 'Untitled'}" will be removed from the News page. This can't be undone.`, async () => {
    try {
      await writes.remove.mutateAsync(n.id);
      showToast('News item deleted.', 'success');
      setEditing(null);
    } catch (e) { showToast(errorMessage(e, 'Delete failed.'), 'error'); }
  }, true);

  const columns: Column<AdminNews>[] = [
    {
      key: 'title', header: 'Headline', sortKey: 'title',
      render: (n) => (
        <div className="flex items-center gap-3 min-w-0">
          <Thumb src={n.image_url} />
          <div className="min-w-0">
            <div className="font-medium text-foreground truncate">{n.title || 'Untitled'}</div>
            <div className="text-xs text-muted-foreground truncate">{n.description || 'No summary'}</div>
          </div>
        </div>
      ),
    },
    { key: 'source', header: 'Source', width: 'w-[16%]', hideBelow: 'md', render: (n) => <span className="text-xs text-muted-foreground truncate block">{n.sources || '—'}</span> },
    { key: 'link', header: 'Link', width: 'w-[18%]', hideBelow: 'sm', render: (n) => <LinkOut href={n.link} /> },
    { key: 'created', header: 'Added', sortKey: 'created', width: 'w-[12%]', hideBelow: 'lg', render: (n) => <span className="text-xs text-muted-foreground">{fmtDate(n.created_at)}</span> },
    { key: 'actions', header: <span className="sr-only">Actions</span>, width: 'w-[84px]', align: 'right',
      render: (n) => <RowActions label={n.title || 'news item'} onEdit={() => setEditing(n)} onDelete={() => remove(n)} /> },
  ];

  const data = list.data;
  return (
    <>
      <StatStrip loading={!s} stats={[
        { label: 'News items', value: s?.total ?? 0, hint: 'On the News page, newest first' },
        { label: 'Added in 30 days', value: s?.added_30d ?? 0, hint: s && s.added_30d === 0 ? 'Nothing new this month' : 'Recently added' },
        { label: 'With an image', value: s?.with_image ?? 0, hint: s ? `${s.total - s.with_image} use the placeholder` : '' },
        { label: 'With a link', value: s?.with_link ?? 0, hint: 'Opens the full story' },
      ]} />

      <Toolbar>
        <Segmented<ImageFilter> value={image} onChange={setImage} options={[
          { id: 'all', label: 'All', count: s?.total },
          { id: 'image', label: 'With image', count: s?.with_image },
          { id: 'noimage', label: 'No image', count: s ? s.total - s.with_image : undefined },
        ]} />
        <SearchInput className="w-full sm:w-64 sm:ml-auto" value={search} onChange={setSearch} placeholder="Search headline, source, link" />
      </Toolbar>

      <DataTable<AdminNews>
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(n) => n.id}
        loading={list.isLoading}
        refreshing={list.isFetching && !list.isLoading}
        error={list.error ? errorMessage(list.error, "Couldn't load news.") : null}
        empty={search || image !== 'all' ? 'No news matches these filters.' : 'No news yet. Add the first story.'}
        sort={sort}
        onSort={setSort}
        onRowClick={setEditing}
        footer={data && <Pagination page={data.page} pages={data.pages} total={data.total} pageSize={data.page_size} onPage={setPage} />}
      />

      <NewsDrawer editing={editing} onClose={() => setEditing(null)} onDelete={remove}
        save={async (id, body) => {
          if (id) await writes.update.mutateAsync({ id, body });
          else await writes.create.mutateAsync(body);
          showToast(id ? 'News item saved.' : 'News item added.', 'success');
          setEditing(null);
        }} />
    </>
  );
}

type NewsForm = { title: string; description: string; link: string; sources: string; image_url: string };
const EMPTY_NEWS: NewsForm = { title: '', description: '', link: '', sources: '', image_url: '' };

function NewsDrawer({ editing, onClose, onDelete, save }: {
  editing: AdminNews | 'new' | null; onClose: () => void; onDelete: (n: AdminNews) => void;
  save: (id: number | null, body: NewsForm) => Promise<void>;
}) {
  const f = useEditForm<AdminNews, NewsForm>(editing, EMPTY_NEWS, (n) => ({
    title: n.title ?? '', description: n.description ?? '', link: n.link ?? '', sources: n.sources ?? '', image_url: n.image_url ?? '',
  }));
  const submit = f.submit(() => save(f.row?.id ?? null, f.form), () => (f.form.title.trim() ? {} : { title: 'Title is required.' }));

  return (
    <Drawer open={editing !== null} onClose={onClose}
      title={f.row ? (f.row.title || 'Untitled') : 'Add news'}
      description={f.row ? `Added ${fmtDate(f.row.created_at)}` : 'Shown at the top of the News page once saved.'}
      footer={<>
        {f.row && <Button variant="danger" className="mr-auto" icon={<Trash2 size={13} />} onClick={() => onDelete(f.row!)}>Delete</Button>}
        {f.formError && <span className="text-xs text-danger mr-2 truncate">{f.formError}</span>}
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" type="submit" form="news-form" loading={f.saving}>{f.row ? 'Save changes' : 'Add news'}</Button>
      </>}>
      <form id="news-form" onSubmit={submit}>
        <FormSection title="Story">
          <Field label="Headline" required error={f.errors.title}><Input {...f.text('title')} placeholder="e.g. OpenAI releases a new reasoning model" /></Field>
          <Field label="Summary" error={f.errors.description} hint="One or two sentences shown under the headline.">
            <Textarea {...f.text('description')} rows={4} />
          </Field>
          <Field label="Source" error={f.errors.sources}><Input {...f.text('sources')} placeholder="e.g. The Verge, arXiv" /></Field>
        </FormSection>
        <FormSection title="Links">
          <Field label="Link to the story" error={f.errors.link}
            hint={f.form.link && !f.errors.link ? <a href={f.form.link} target="_blank" rel="noreferrer" className="underline">{host(f.form.link)}</a> : undefined}>
            <Input {...f.text('link')} placeholder="https://…" />
          </Field>
          <Field label="Image URL" error={f.errors.image_url}><Input {...f.text('image_url')} placeholder="https://…/cover.jpg" /></Field>
          {f.form.image_url && !f.errors.image_url && (
            <img src={f.form.image_url} alt="Preview" referrerPolicy="no-referrer" className="w-full max-h-48 object-cover rounded-md border border-border bg-muted" />
          )}
        </FormSection>
      </form>
    </Drawer>
  );
}

// ─── Resources ────────────────────────────────────────────────────────────────

function ResourcesView({ showToast, openConfirm, editing, setEditing }: AdminTabProps & {
  editing: AdminResource | 'new' | null; setEditing: (r: AdminResource | 'new' | null) => void;
}) {
  const [type, setType] = useState('all');
  const [group, setGroup] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortState>({ key: 'order', order: 'asc' });
  const [page, setPage] = useState(1);
  const q = useDebounced(search);
  useEffect(() => setPage(1), [type, group, q, sort]);

  const list = useAdminList<AdminResource>('resources', {
    q, type: type === 'all' ? null : type, group: group === 'all' ? null : group,
    sort: sort.key, order: sort.order, page, page_size: PAGE_SIZE,
  });
  // The whole list in site order, to move one resource up or down without disturbing the rest.
  const all = useAdminList<AdminResource>('resources', { sort: 'order', page_size: 200 });
  const summary = useAdminSummary<ResourcesSummary>('resources');
  const writes = useAdminWrites<AdminResource>('resources', [['admin', 'overview']]);
  const s = summary.data;
  const rows = list.data?.items ?? [];
  const canMove = sort.key === 'order' && sort.order === 'asc' && !q;

  const move = async (r: AdminResource, dir: -1 | 1) => {
    const i = rows.findIndex((x) => x.id === r.id);
    const other = rows[i + dir];
    const ids = (all.data?.items ?? []).map((x) => x.id);
    const a = ids.indexOf(r.id), b = other ? ids.indexOf(other.id) : -1;
    if (a < 0 || b < 0) return;
    [ids[a], ids[b]] = [ids[b], ids[a]];
    try { await writes.reorder.mutateAsync(ids); }
    catch (e) { showToast(errorMessage(e, 'Reordering failed.'), 'error'); }
  };

  const remove = (r: AdminResource) => openConfirm(`Delete ${r.title}?`, "It will be removed from the Resources page, with everyone's progress on it. This can't be undone.", async () => {
    try {
      await writes.remove.mutateAsync(r.id);
      showToast(`${r.title} deleted.`, 'success');
      setEditing(null);
    } catch (e) { showToast(errorMessage(e, 'Delete failed.'), 'error'); }
  }, true);

  const columns: Column<AdminResource>[] = [
    ...(canMove ? [{
      key: 'move', header: <span className="sr-only">Order</span>, width: 'w-[64px]',
      render: (r: AdminResource) => {
        const i = rows.findIndex((x) => x.id === r.id);
        return (
          <div className="flex gap-0.5" onClick={(e) => e.stopPropagation()}>
            <IconButton label={`Move ${r.title} up`} disabled={i === 0 || writes.reorder.isPending} onClick={() => move(r, -1)} className="w-6 h-6 disabled:opacity-30"><ArrowUp size={13} /></IconButton>
            <IconButton label={`Move ${r.title} down`} disabled={i === rows.length - 1 || writes.reorder.isPending} onClick={() => move(r, 1)} className="w-6 h-6 disabled:opacity-30"><ArrowDown size={13} /></IconButton>
          </div>
        );
      },
    } satisfies Column<AdminResource>] : []),
    {
      key: 'title', header: 'Resource', sortKey: 'title',
      render: (r) => (
        <div className="min-w-0">
          <div className="font-medium text-foreground truncate">{r.title}</div>
          <div className="text-xs text-muted-foreground truncate">{r.description || 'No description'}</div>
        </div>
      ),
    },
    { key: 'type', header: 'Type', sortKey: 'type', width: 'w-[11%]', hideBelow: 'sm', render: (r) => <Badge tone={TYPE_TONE[r.resource_type] ?? 'neutral'}>{typeLabel(r.resource_type)}</Badge> },
    { key: 'group', header: 'Group', sortKey: 'group', width: 'w-[18%]', hideBelow: 'md', render: (r) => <span className="text-xs text-foreground truncate block">{r.group_name}</span> },
    { key: 'link', header: 'Link', width: 'w-[17%]', hideBelow: 'lg', render: (r) => <LinkOut href={r.url} /> },
    { key: 'actions', header: <span className="sr-only">Actions</span>, width: 'w-[84px]', align: 'right',
      render: (r) => <RowActions label={r.title} onEdit={() => setEditing(r)} onDelete={() => remove(r)} /> },
  ];

  const data = list.data;
  const topType = s && Object.entries(s.by_type).sort((a, b) => b[1] - a[1])[0];
  return (
    <>
      <StatStrip loading={!s} stats={[
        { label: 'Resources', value: s?.total ?? 0, hint: 'On the Resources page' },
        { label: 'Groups', value: s?.groups.length ?? 0, hint: s?.groups.slice(0, 2).map((g) => g.name).join(', ') },
        { label: 'Most common type', value: topType ? typeLabel(topType[0]) : '—', hint: topType ? `${topType[1]} resources` : '' },
        { label: 'Types used', value: s ? Object.keys(s.by_type).length : 0,
          hint: s && Object.entries(s.by_type).map(([t, n]) => `${n} ${typeLabel(t).toLowerCase()}`).join(' · ') },
      ]} />

      <Toolbar>
        <FilterSelect label="Group" value={group} onChange={setGroup} options={[
          { id: 'all', label: 'All groups' },
          ...(s?.groups ?? []).map((g) => ({ id: g.name, label: `${g.name} (${g.count})` })),
        ]} />
        <FilterSelect label="Type" value={type} onChange={setType} options={[
          { id: 'all', label: 'Any type' },
          ...Object.entries(s?.by_type ?? {}).sort().map(([t, n]) => ({ id: t, label: `${typeLabel(t)} (${n})` })),
        ]} />
        <SearchInput className="w-full sm:w-64 sm:ml-auto" value={search} onChange={setSearch} placeholder="Search title, group, link" />
      </Toolbar>

      <DataTable<AdminResource>
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        loading={list.isLoading}
        refreshing={(list.isFetching && !list.isLoading) || writes.reorder.isPending}
        error={list.error ? errorMessage(list.error, "Couldn't load resources.") : null}
        empty={search || type !== 'all' || group !== 'all' ? 'No resources match these filters.' : 'No resources yet. Add the first one.'}
        sort={sort}
        onSort={setSort}
        onRowClick={setEditing}
        footer={data && <Pagination page={data.page} pages={data.pages} total={data.total} pageSize={data.page_size} onPage={setPage} />}
      />

      <ResourceDrawer editing={editing} groups={s?.groups.map((g) => g.name) ?? []} types={Object.keys(s?.by_type ?? {})} onClose={() => setEditing(null)} onDelete={remove}
        save={async (id, body) => {
          if (id) await writes.update.mutateAsync({ id, body });
          else await writes.create.mutateAsync(body);
          showToast(id ? 'Resource saved.' : 'Resource added.', 'success');
          setEditing(null);
        }} />
    </>
  );
}

type ResourceForm = { title: string; description: string; resource_type: string; url: string; group_name: string };
const EMPTY_RESOURCE: ResourceForm = { title: '', description: '', resource_type: 'VIDEO', url: '', group_name: '' };

function ResourceDrawer({ editing, groups, types, onClose, onDelete, save }: {
  editing: AdminResource | 'new' | null; groups: string[]; types: string[]; onClose: () => void; onDelete: (r: AdminResource) => void;
  save: (id: number | null, body: ResourceForm) => Promise<void>;
}) {
  const f = useEditForm<AdminResource, ResourceForm>(editing, EMPTY_RESOURCE, (r) => ({
    title: r.title, description: r.description, resource_type: r.resource_type, url: r.url, group_name: r.group_name,
  }));
  const check = () => {
    const e: Record<string, string> = {};
    if (!f.form.title.trim()) e.title = 'Title is required.';
    if (!f.form.url.trim()) e.url = 'Link is required.';
    if (!f.form.group_name.trim()) e.group_name = 'Group is required.';
    if (!f.form.resource_type.trim()) e.resource_type = 'Type is required.';
    return e;
  };
  const submit = f.submit(() => save(f.row?.id ?? null, f.form), check);
  const groupList = useMemo(() => Array.from(new Set(groups)), [groups]);
  const typeList = useMemo(() => Array.from(new Set([...types, ...RESOURCE_TYPES])).sort(), [types]);

  return (
    <Drawer open={editing !== null} onClose={onClose}
      title={f.row ? f.row.title : 'Add resource'}
      description={f.row ? `${typeLabel(f.row.resource_type)} in ${f.row.group_name}` : 'Added at the end of the list.'}
      footer={<>
        {f.row && <Button variant="danger" className="mr-auto" icon={<Trash2 size={13} />} onClick={() => onDelete(f.row!)}>Delete</Button>}
        {f.formError && <span className="text-xs text-danger mr-2 truncate">{f.formError}</span>}
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" type="submit" form="resource-form" loading={f.saving}>{f.row ? 'Save changes' : 'Add resource'}</Button>
      </>}>
      <form id="resource-form" onSubmit={submit}>
        <FormSection title="Resource">
          <Field label="Title" required error={f.errors.title}><Input {...f.text('title')} placeholder="e.g. Neural Networks: Zero to Hero" /></Field>
          <Field label="Description" error={f.errors.description}><Textarea {...f.text('description')} rows={3} placeholder="Why it's worth the time" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Type" required error={f.errors.resource_type}>
              <Input {...f.text('resource_type')} list="resource-types" placeholder="e.g. COURSE" className="uppercase" />
              <datalist id="resource-types">{typeList.map((t) => <option key={t} value={t} />)}</datalist>
            </Field>
            <Field label="Group" required error={f.errors.group_name} hint="Pick one or type a new group">
              <Input {...f.text('group_name')} list="resource-groups" placeholder="e.g. Start Here" />
              <datalist id="resource-groups">{groupList.map((g) => <option key={g} value={g} />)}</datalist>
            </Field>
          </div>
        </FormSection>
        <FormSection title="Link">
          <Field label="URL" required error={f.errors.url}
            hint={f.form.url && !f.errors.url ? <a href={f.form.url} target="_blank" rel="noreferrer" className="underline">{host(f.form.url)}</a> : undefined}>
            <Input {...f.text('url')} placeholder="https://…" />
          </Field>
        </FormSection>
      </form>
    </Drawer>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

type Subtab = 'news' | 'resources';

export default function ManageNewsResourcesTab(props: AdminTabProps) {
  const [tab, setTab] = useState<Subtab>('news');
  const [editingNews, setEditingNews] = useState<AdminNews | 'new' | null>(null);
  const [editingResource, setEditingResource] = useState<AdminResource | 'new' | null>(null);
  const news = useAdminSummary<NewsSummary>('news');
  const resources = useAdminSummary<ResourcesSummary>('resources');

  return (
    <AdminPage title="News & Resources" description="Stories on the News page, and the learning resources list."
      actions={
        <Button variant="primary" icon={<Plus size={14} />}
          onClick={() => (tab === 'news' ? setEditingNews('new') : setEditingResource('new'))}>
          {tab === 'news' ? 'Add news' : 'Add resource'}
        </Button>
      }>
      <PageTabs<Subtab> value={tab} onChange={setTab} tabs={[
        { id: 'news', label: 'News', count: news.data?.total },
        { id: 'resources', label: 'Resources', count: resources.data?.total },
      ]} />
      {tab === 'news'
        ? <NewsView {...props} editing={editingNews} setEditing={setEditingNews} />
        : <ResourcesView {...props} editing={editingResource} setEditing={setEditingResource} />}
    </AdminPage>
  );
}
