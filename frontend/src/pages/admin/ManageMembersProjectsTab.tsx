import { FormEvent, useEffect, useMemo, useState } from 'react';
import { ExternalLink, Github, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  AdminPage, PageTabs, StatStrip, Toolbar, Segmented, SearchInput, FilterSelect, DataTable, Pagination, Drawer,
  Column, SortState,
} from './ui/layout';
import { Avatar, Badge, Button, Dot, Field, FormSection, IconButton, Input, Select, TagInput, Textarea } from './ui/primitives';
import { errorMessage, fieldErrors, useAdminList, useAdminSummary, useAdminWrites, useDebounced } from './adminApi';

interface Props {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  openConfirm: (title: string, msg: string, onConfirm: () => Promise<void> | void, isDestructive?: boolean) => void;
}

// ─── Types (backend/admin_api) ────────────────────────────────────────────────

export interface AdminMember {
  id: number;
  name: string;
  role: string;
  photo: string | null;
  description: string | null;
  github: string | null;
  linkedin: string | null;
  portfolio: string | null;
  year: string | null;
  joined_year: string | null;
  skills: string[];
  interests: string[];
  achievements: string | null;
  exploring: string | null;
  order_no: number;
  created_at: string;
  student_email: string | null;
  has_account: boolean;
  project_count: number;
}

interface MembersSummary {
  total: number; core: number; member: number; alumni: number;
  with_student_email: number; with_account: number; missing_photo: number; missing_bio: number;
}

export interface AdminProject {
  id: number;
  title: string;
  author: string | null;
  author_id: number | null;
  author_member: { id: number; name: string; role: string; photo: string | null } | null;
  description: string | null;
  tags: string[];
  github_link: string | null;
  demo_link: string | null;
  contributors: string[];
  created_at: string;
}

interface ProjectsSummary {
  total: number; with_demo: number; with_github: number; linked_to_member: number;
  top_tags: { tag: string; count: number }[];
}

// ─── Roles ────────────────────────────────────────────────────────────────────

const ROLES = ['Convenor', 'Deputy Convenor', 'Core Member', 'Extended Core Member', 'Member', 'Ex Convenor', 'Ex Deputy Convenor', 'Ex Core Member', 'Alumni'];
const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Alumni'];

export const roleColor = (role: string) =>
  role === 'Convenor' || role === 'Deputy Convenor' ? '#d97706'
  : role === 'Core Member' || role === 'Extended Core Member' ? '#7c3aed'
  : role === 'Member' ? '#0284c7'
  : '#059669';

const PAGE_SIZE = 50;

// ─── Members ──────────────────────────────────────────────────────────────────

type Group = 'all' | 'core' | 'member' | 'alumni';
type Missing = 'any' | 'photo' | 'bio' | 'email';

interface MemberForm {
  name: string; role: string; year: string; joined_year: string; order_no: string;
  photo: string; github: string; linkedin: string; portfolio: string;
  description: string; skills: string[]; interests: string[]; achievements: string; exploring: string;
  student_email: string;
}

const EMPTY_MEMBER: MemberForm = {
  name: '', role: 'Member', year: '', joined_year: '', order_no: '99', photo: '', github: '', linkedin: '', portfolio: '',
  description: '', skills: [], interests: [], achievements: '', exploring: '', student_email: '',
};

const toMemberForm = (m: AdminMember): MemberForm => ({
  name: m.name, role: m.role, year: m.year ?? '', joined_year: m.joined_year ?? '', order_no: String(m.order_no),
  photo: m.photo ?? '', github: m.github ?? '', linkedin: m.linkedin ?? '', portfolio: m.portfolio ?? '',
  description: m.description ?? '', skills: m.skills, interests: m.interests,
  achievements: m.achievements ?? '', exploring: m.exploring ?? '', student_email: m.student_email ?? '',
});

function MembersView({ showToast, openConfirm, editing, setEditing }: Props & {
  editing: AdminMember | 'new' | null; setEditing: (m: AdminMember | 'new' | null) => void;
}) {
  const [group, setGroup] = useState<Group>('all');
  const [missing, setMissing] = useState<Missing>('any');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortState>({ key: 'order', order: 'asc' });
  const [page, setPage] = useState(1);
  const q = useDebounced(search);
  useEffect(() => setPage(1), [group, missing, q, sort]);

  const list = useAdminList<AdminMember>('members', {
    q, group: group === 'all' ? null : group, missing: missing === 'any' ? null : missing,
    sort: sort.key, order: sort.order, page, page_size: PAGE_SIZE,
  });
  const summary = useAdminSummary<MembersSummary>('members');
  const writes = useAdminWrites<AdminMember>('members', [['admin', 'members'], ['admin', 'roadmapProgress']]);
  const s = summary.data;

  const remove = (m: AdminMember) => openConfirm(
    `Delete ${m.name}?`,
    `They'll be removed from the Team page.${m.project_count ? ` Their ${m.project_count} project${m.project_count > 1 ? 's stay' : ' stays'} on the site, unlinked.` : ''} This can't be undone.`,
    async () => {
      try {
        await writes.remove.mutateAsync(m.id);
        showToast(`${m.name} deleted.`, 'success');
        setEditing(null);
      } catch (e) { showToast(errorMessage(e, 'Delete failed.'), 'error'); }
    }, true);

  const columns: Column<AdminMember>[] = [
    {
      key: 'member', header: 'Member', sortKey: 'name',
      render: (m) => (
        <div className="flex items-center gap-3 min-w-0">
          <Avatar src={m.photo} name={m.name} />
          <div className="min-w-0">
            <div className="font-medium text-foreground truncate">{m.name}</div>
            <div className="text-xs text-muted-foreground truncate">{m.student_email ?? 'No student email'}</div>
          </div>
        </div>
      ),
    },
    { key: 'role', header: 'Role', sortKey: 'role', width: 'w-[20%] sm:w-[19%]', hideBelow: 'sm', render: (m) => <Dot color={roleColor(m.role)} label={m.role} /> },
    { key: 'year', header: 'Year', sortKey: 'year', width: 'w-[11%]', hideBelow: 'md', render: (m) => <span className="text-xs text-muted-foreground">{m.year ?? '—'}</span> },
    { key: 'projects', header: 'Projects', width: 'w-[9%]', hideBelow: 'lg', render: (m) => <span className="tabular-nums text-xs">{m.project_count || <span className="text-muted-foreground">—</span>}</span> },
    {
      key: 'account', header: 'Site account', width: 'w-[13%]', hideBelow: 'md',
      render: (m) => m.has_account ? <Badge tone="success">Signed in</Badge> : <span className="text-xs text-muted-foreground">—</span>,
    },
    { key: 'order', header: 'Order', sortKey: 'order', width: 'w-[8%]', hideBelow: 'lg', render: (m) => <span className="font-mono text-xs text-muted-foreground">{m.order_no}</span> },
    {
      key: 'actions', header: <span className="sr-only">Actions</span>, width: 'w-[84px]', align: 'right',
      render: (m) => (
        <div className="flex justify-end gap-0.5 opacity-70 group-hover:opacity-100" onClick={(e) => e.stopPropagation()}>
          <IconButton label={`Edit ${m.name}`} onClick={() => setEditing(m)}><Pencil size={14} /></IconButton>
          <IconButton label={`Delete ${m.name}`} onClick={() => remove(m)} className="hover:text-danger"><Trash2 size={14} /></IconButton>
        </div>
      ),
    },
  ];

  const data = list.data;
  return (
    <>
      <StatStrip loading={!s} stats={[
        { label: 'Members', value: s?.total ?? 0, hint: s ? `${s.core} core · ${s.member} members · ${s.alumni} alumni` : '' },
        { label: 'Student email on file', value: s?.with_student_email ?? 0, hint: s ? `${s.with_account} signed in to the site` : '' },
        { label: 'Missing a photo', value: s?.missing_photo ?? 0, hint: 'Shown with initials' },
        { label: 'Missing a bio', value: s?.missing_bio ?? 0, hint: 'Profile looks empty' },
      ]} />

      <Toolbar>
        <Segmented<Group> value={group} onChange={setGroup} options={[
          { id: 'all', label: 'All', count: s?.total },
          { id: 'core', label: 'Core', count: s?.core },
          { id: 'member', label: 'Members', count: s?.member },
          { id: 'alumni', label: 'Alumni', count: s?.alumni },
        ]} />
        <FilterSelect<Missing> label="Profile" value={missing} onChange={setMissing} options={[
          { id: 'any', label: 'Any profile' },
          { id: 'photo', label: 'Missing photo' },
          { id: 'bio', label: 'Missing bio' },
          { id: 'email', label: 'Missing student email' },
        ]} />
        <SearchInput className="w-full sm:w-60 sm:ml-auto" value={search} onChange={setSearch} placeholder="Search name, role, email, skill" />
      </Toolbar>

      <DataTable<AdminMember>
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(m) => m.id}
        loading={list.isLoading}
        refreshing={list.isFetching && !list.isLoading}
        error={list.error ? errorMessage(list.error, "Couldn't load members.") : null}
        empty={search || group !== 'all' || missing !== 'any' ? 'No members match these filters.' : 'No members yet. Add the first one.'}
        sort={sort}
        onSort={setSort}
        onRowClick={setEditing}
        footer={data && <Pagination page={data.page} pages={data.pages} total={data.total} pageSize={data.page_size} onPage={setPage} />}
      />

      <MemberDrawer
        editing={editing}
        onClose={() => setEditing(null)}
        onDelete={remove}
        save={async (id, body) => {
          if (id) await writes.update.mutateAsync({ id, body });
          else await writes.create.mutateAsync(body);
          showToast(id ? 'Member saved.' : 'Member added.', 'success');
          setEditing(null);
        }}
      />
    </>
  );
}

function MemberDrawer({ editing, onClose, onDelete, save }: {
  editing: AdminMember | 'new' | null;
  onClose: () => void;
  onDelete: (m: AdminMember) => void;
  save: (id: number | null, body: Record<string, unknown>) => Promise<void>;
}) {
  const member = editing && editing !== 'new' ? editing : null;
  const [form, setForm] = useState<MemberForm>(EMPTY_MEMBER);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  useEffect(() => {
    setForm(member ? toMemberForm(member) : EMPTY_MEMBER);
    setErrors({});
    setFormError('');
  }, [editing]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = <K extends keyof MemberForm>(k: K) => (v: MemberForm[K]) => setForm((f) => ({ ...f, [k]: v }));
  const text = (k: keyof MemberForm) => ({
    value: form[k] as string,
    onChange: (e: { target: { value: string } }) => set(k)(e.target.value as never),
    invalid: !!errors[k],
  });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { setErrors({ name: 'Name is required.' }); return; }
    setSaving(true);
    setErrors({});
    setFormError('');
    try {
      await save(member?.id ?? null, {
        ...form,
        order_no: Number(form.order_no) || 0,
        year: form.year || null,
      });
    } catch (err) {
      const fe = fieldErrors(err);
      setErrors(fe);
      setFormError(Object.keys(fe).length ? 'Check the highlighted fields.' : errorMessage(err, 'Saving failed.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer
      open={editing !== null}
      onClose={onClose}
      title={member ? member.name : 'Add member'}
      description={member ? `${member.role}${member.year ? ` · ${member.year}` : ''}` : 'Shown on the Team page once saved.'}
      footer={
        <>
          {member && <Button variant="danger" className="mr-auto" icon={<Trash2 size={13} />} onClick={() => onDelete(member)}>Delete</Button>}
          {formError && <span className="text-xs text-danger mr-2 truncate">{formError}</span>}
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" form="member-form" loading={saving}>{member ? 'Save changes' : 'Add member'}</Button>
        </>
      }
    >
      <form id="member-form" onSubmit={submit}>
        <FormSection title="Profile">
          <div className="flex items-center gap-4">
            <Avatar src={form.photo} name={form.name || '?'} size={56} />
            <Field label="Photo URL" hint="A direct image link, or a file in /public such as /name.jpg" error={errors.photo} className="flex-1">
              <Input {...text('photo')} placeholder="https://…" />
            </Field>
          </div>
          <Field label="Name" required error={errors.name}>
            <Input {...text('name')} placeholder="Full name" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Role" required error={errors.role}>
              <Select {...text('role')}>{ROLES.map((r) => <option key={r}>{r}</option>)}</Select>
            </Field>
            <Field label="College year" error={errors.year}>
              <Select {...text('year')}>
                <option value="">Not set</option>
                {YEARS.map((y) => <option key={y}>{y}</option>)}
              </Select>
            </Field>
            <Field label="Joined the club" error={errors.joined_year}>
              <Input {...text('joined_year')} inputMode="numeric" placeholder="2025" />
            </Field>
            <Field label="Order on Team page" hint="Lower comes first" error={errors.order_no}>
              <Input {...text('order_no')} type="number" min={0} />
            </Field>
          </div>
        </FormSection>

        <FormSection title="Links">
          <Field label="GitHub" error={errors.github}><Input {...text('github')} placeholder="https://github.com/…" /></Field>
          <Field label="LinkedIn" error={errors.linkedin}><Input {...text('linkedin')} placeholder="https://linkedin.com/in/…" /></Field>
          <Field label="Portfolio" error={errors.portfolio}><Input {...text('portfolio')} placeholder="https://…" /></Field>
        </FormSection>

        <FormSection title="About">
          <Field label="Bio" error={errors.description}><Textarea {...text('description')} rows={3} /></Field>
          <Field label="Skills" hint="Press Enter or comma to add" error={errors.skills}>
            <TagInput value={form.skills} onChange={set('skills')} placeholder="Machine Learning, Web Development" />
          </Field>
          <Field label="Interested in" error={errors.interests}>
            <TagInput value={form.interests} onChange={set('interests')} placeholder="Agents, Kaggle" />
          </Field>
          <Field label="Achievements" hint="One per line" error={errors.achievements}><Textarea {...text('achievements')} rows={3} /></Field>
          <Field label="Wants to explore" error={errors.exploring}><Textarea {...text('exploring')} rows={2} /></Field>
        </FormSection>

        <FormSection title="Private" description="Never shown on the site.">
          <Field label="Student email" error={errors.student_email}
            hint="Finds their sign-in account for Roadmap Progress. The student ID alone works too.">
            <Input {...text('student_email')} placeholder="202301234@dau.ac.in" />
          </Field>
        </FormSection>
      </form>
    </Drawer>
  );
}

// ─── Projects ─────────────────────────────────────────────────────────────────

type DemoFilter = 'all' | 'demo' | 'nodemo';

interface ProjectForm {
  title: string; author_id: string; author: string; contributors: string[];
  description: string; tags: string[]; github_link: string; demo_link: string;
}

const EMPTY_PROJECT: ProjectForm = { title: '', author_id: '', author: '', contributors: [], description: '', tags: [], github_link: '', demo_link: '' };

const host = (url: string) => { try { return new URL(url).host.replace(/^www\./, ''); } catch { return url; } };

function ProjectsView({ showToast, openConfirm, editing, setEditing }: Props & {
  editing: AdminProject | 'new' | null; setEditing: (p: AdminProject | 'new' | null) => void;
}) {
  const [demo, setDemo] = useState<DemoFilter>('all');
  const [author, setAuthor] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortState>({ key: 'created', order: 'desc' });
  const [page, setPage] = useState(1);
  const q = useDebounced(search);
  useEffect(() => setPage(1), [demo, author, q, sort]);

  const list = useAdminList<AdminProject>('projects', {
    q, has_demo: demo === 'all' ? null : demo === 'demo', author_id: author === 'all' ? null : author,
    sort: sort.key, order: sort.order, page, page_size: PAGE_SIZE,
  });
  const summary = useAdminSummary<ProjectsSummary>('projects');
  const members = useAdminList<AdminMember>('members', { sort: 'name', page_size: 200 });
  const writes = useAdminWrites<AdminProject>('projects', [['admin', 'members']]);
  const s = summary.data;
  const memberOptions = members.data?.items ?? [];

  const remove = (p: AdminProject) => openConfirm(`Delete ${p.title}?`, "It will be removed from the Projects page. This can't be undone.", async () => {
    try {
      await writes.remove.mutateAsync(p.id);
      showToast(`${p.title} deleted.`, 'success');
      setEditing(null);
    } catch (e) { showToast(errorMessage(e, 'Delete failed.'), 'error'); }
  }, true);

  const columns: Column<AdminProject>[] = [
    {
      key: 'project', header: 'Project', sortKey: 'title',
      render: (p) => (
        <div className="min-w-0">
          <div className="font-medium text-foreground truncate">{p.title}</div>
          <div className="text-xs text-muted-foreground truncate">{p.description || 'No description'}</div>
        </div>
      ),
    },
    {
      key: 'author', header: 'Author', sortKey: 'author', width: 'w-[22%]', hideBelow: 'sm',
      render: (p) => (
        <div className="flex items-center gap-2 min-w-0">
          <Avatar src={p.author_member?.photo} name={p.author_member?.name || p.author || '?'} size={24} />
          <div className="min-w-0">
            <div className="text-xs text-foreground truncate">{p.author_member?.name || p.author || '—'}</div>
            {p.contributors.length > 0 && <div className="text-[11px] text-muted-foreground truncate">+{p.contributors.length} contributor{p.contributors.length > 1 ? 's' : ''}</div>}
          </div>
        </div>
      ),
    },
    {
      key: 'tags', header: 'Tags', width: 'w-[22%]', hideBelow: 'md',
      render: (p) => (
        <div className="flex gap-1 overflow-hidden">
          {p.tags.slice(0, 2).map((t) => <Badge key={t} className="max-w-[110px] truncate">{t}</Badge>)}
          {p.tags.length > 2 && <Badge>+{p.tags.length - 2}</Badge>}
          {p.tags.length === 0 && <span className="text-xs text-muted-foreground">—</span>}
        </div>
      ),
    },
    {
      key: 'links', header: 'Links', width: 'w-[11%]', hideBelow: 'md',
      render: (p) => (
        <div className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
          {p.github_link && <a href={p.github_link} target="_blank" rel="noreferrer" title={p.github_link} className="w-7 h-7 inline-flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-muted"><Github size={14} /></a>}
          {p.demo_link && <a href={p.demo_link} target="_blank" rel="noreferrer" title={p.demo_link} className="w-7 h-7 inline-flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-muted"><ExternalLink size={14} /></a>}
          {!p.github_link && !p.demo_link && <span className="text-xs text-muted-foreground">—</span>}
        </div>
      ),
    },
    {
      key: 'created', header: 'Added', sortKey: 'created', width: 'w-[11%]', hideBelow: 'lg',
      render: (p) => <span className="text-xs text-muted-foreground">{new Date(p.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</span>,
    },
    {
      key: 'actions', header: <span className="sr-only">Actions</span>, width: 'w-[84px]', align: 'right',
      render: (p) => (
        <div className="flex justify-end gap-0.5 opacity-70 group-hover:opacity-100" onClick={(e) => e.stopPropagation()}>
          <IconButton label={`Edit ${p.title}`} onClick={() => setEditing(p)}><Pencil size={14} /></IconButton>
          <IconButton label={`Delete ${p.title}`} onClick={() => remove(p)} className="hover:text-danger"><Trash2 size={14} /></IconButton>
        </div>
      ),
    },
  ];

  const data = list.data;
  return (
    <>
      <StatStrip loading={!s} stats={[
        { label: 'Projects', value: s?.total ?? 0, hint: s?.top_tags.length ? `Top tags: ${s.top_tags.slice(0, 3).map((t) => t.tag).join(', ')}` : '' },
        { label: 'With a live demo', value: s?.with_demo ?? 0, hint: s ? `${s.total - s.with_demo} without` : '' },
        { label: 'With GitHub', value: s?.with_github ?? 0, hint: 'Repository linked' },
        { label: 'Linked to a member', value: s?.linked_to_member ?? 0, hint: 'Shows on their profile' },
      ]} />

      <Toolbar>
        <Segmented<DemoFilter> value={demo} onChange={setDemo} options={[
          { id: 'all', label: 'All', count: s?.total },
          { id: 'demo', label: 'Live demo', count: s?.with_demo },
          { id: 'nodemo', label: 'No demo', count: s ? s.total - s.with_demo : undefined },
        ]} />
        <FilterSelect label="Author" value={author} onChange={setAuthor} options={[
          { id: 'all', label: 'Any author' },
          ...memberOptions.map((m) => ({ id: String(m.id), label: m.name })),
        ]} />
        <SearchInput className="w-full sm:w-60 sm:ml-auto" value={search} onChange={setSearch} placeholder="Search title, author, tag" />
      </Toolbar>

      <DataTable<AdminProject>
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(p) => p.id}
        loading={list.isLoading}
        refreshing={list.isFetching && !list.isLoading}
        error={list.error ? errorMessage(list.error, "Couldn't load projects.") : null}
        empty={search || demo !== 'all' || author !== 'all' ? 'No projects match these filters.' : 'No projects yet. Add the first one.'}
        sort={sort}
        onSort={setSort}
        onRowClick={setEditing}
        footer={data && <Pagination page={data.page} pages={data.pages} total={data.total} pageSize={data.page_size} onPage={setPage} />}
      />

      <ProjectDrawer
        editing={editing}
        members={memberOptions}
        onClose={() => setEditing(null)}
        onDelete={remove}
        save={async (id, body) => {
          if (id) await writes.update.mutateAsync({ id, body });
          else await writes.create.mutateAsync(body);
          showToast(id ? 'Project saved.' : 'Project added.', 'success');
          setEditing(null);
        }}
      />
    </>
  );
}

function ProjectDrawer({ editing, members, onClose, onDelete, save }: {
  editing: AdminProject | 'new' | null;
  members: AdminMember[];
  onClose: () => void;
  onDelete: (p: AdminProject) => void;
  save: (id: number | null, body: Record<string, unknown>) => Promise<void>;
}) {
  const project = editing && editing !== 'new' ? editing : null;
  const [form, setForm] = useState<ProjectForm>(EMPTY_PROJECT);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  useEffect(() => {
    setForm(project ? {
      title: project.title, author_id: project.author_id ? String(project.author_id) : '', author: project.author ?? '',
      contributors: project.contributors, description: project.description ?? '', tags: project.tags,
      github_link: project.github_link ?? '', demo_link: project.demo_link ?? '',
    } : EMPTY_PROJECT);
    setErrors({});
    setFormError('');
  }, [editing]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = <K extends keyof ProjectForm>(k: K) => (v: ProjectForm[K]) => setForm((f) => ({ ...f, [k]: v }));
  const text = (k: keyof ProjectForm) => ({
    value: form[k] as string,
    onChange: (e: { target: { value: string } }) => set(k)(e.target.value as never),
    invalid: !!errors[k],
  });
  const linked = useMemo(() => members.find((m) => String(m.id) === form.author_id), [members, form.author_id]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) { setErrors({ title: 'Title is required.' }); return; }
    setSaving(true);
    setErrors({});
    setFormError('');
    try {
      await save(project?.id ?? null, {
        ...form,
        author_id: form.author_id ? Number(form.author_id) : null,
        author: linked ? linked.name : form.author,
      });
    } catch (err) {
      const fe = fieldErrors(err);
      setErrors(fe);
      setFormError(Object.keys(fe).length ? 'Check the highlighted fields.' : errorMessage(err, 'Saving failed.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer
      open={editing !== null}
      onClose={onClose}
      title={project ? project.title : 'Add project'}
      description={project ? `Added ${new Date(project.created_at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}` : 'Shown on the Projects page once saved.'}
      footer={
        <>
          {project && <Button variant="danger" className="mr-auto" icon={<Trash2 size={13} />} onClick={() => onDelete(project)}>Delete</Button>}
          {formError && <span className="text-xs text-danger mr-2 truncate">{formError}</span>}
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" form="project-form" loading={saving}>{project ? 'Save changes' : 'Add project'}</Button>
        </>
      }
    >
      <form id="project-form" onSubmit={submit}>
        <FormSection title="Project">
          <Field label="Title" required error={errors.title}><Input {...text('title')} placeholder="e.g. AURA Campus Assistant" /></Field>
          <Field label="Description" error={errors.description}>
            <Textarea {...text('description')} rows={4} placeholder="What it does, how it's built, results" />
          </Field>
          <Field label="Tags" hint="Press Enter or comma to add" error={errors.tags}>
            <TagInput value={form.tags} onChange={set('tags')} placeholder="RAG, Python" />
          </Field>
        </FormSection>

        <FormSection title="People">
          <Field label="Author" hint={linked ? 'Shows on their Team profile.' : 'Pick a club member, or type a name below.'} error={errors.author_id}>
            <Select {...text('author_id')}>
              <option value="">Not a club member</option>
              {members.map((m) => <option key={m.id} value={m.id}>{m.name} — {m.role}</option>)}
            </Select>
          </Field>
          {!linked && (
            <Field label="Author name" error={errors.author}><Input {...text('author')} placeholder="Name as it should appear" /></Field>
          )}
          <Field label="Contributors" hint="Club members listed here also see it on their profile" error={errors.contributors}>
            <TagInput value={form.contributors} onChange={set('contributors')} placeholder="Name, then Enter" />
          </Field>
        </FormSection>

        <FormSection title="Links">
          <Field label="GitHub repository" error={errors.github_link}><Input {...text('github_link')} placeholder="https://github.com/…" /></Field>
          <Field label="Live demo" error={errors.demo_link}
            hint={form.demo_link ? <a href={form.demo_link} target="_blank" rel="noreferrer" className="underline">{host(form.demo_link)}</a> : undefined}>
            <Input {...text('demo_link')} placeholder="https://…" />
          </Field>
        </FormSection>
      </form>
    </Drawer>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

type Subtab = 'members' | 'projects';

export default function ManageMembersProjectsTab(props: Props) {
  const [tab, setTab] = useState<Subtab>('members');
  const [editingMember, setEditingMember] = useState<AdminMember | 'new' | null>(null);
  const [editingProject, setEditingProject] = useState<AdminProject | 'new' | null>(null);
  const memberSummary = useAdminSummary<MembersSummary>('members');
  const projectSummary = useAdminSummary<ProjectsSummary>('projects');

  return (
    <AdminPage
      title="Members & Projects"
      description="Club members on the Team page, and the projects they've built."
      actions={
        <Button variant="primary" icon={<Plus size={14} />}
          onClick={() => (tab === 'members' ? setEditingMember('new') : setEditingProject('new'))}>
          {tab === 'members' ? 'Add member' : 'Add project'}
        </Button>
      }
    >
      <PageTabs<Subtab> value={tab} onChange={setTab} tabs={[
        { id: 'members', label: 'Members', count: memberSummary.data?.total },
        { id: 'projects', label: 'Projects', count: projectSummary.data?.total },
      ]} />
      {tab === 'members'
        ? <MembersView {...props} editing={editingMember} setEditing={setEditingMember} />
        : <ProjectsView {...props} editing={editingProject} setEditing={setEditingProject} />}
    </AdminPage>
  );
}
