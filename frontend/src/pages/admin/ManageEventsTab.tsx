/**
 * Manage Events: every event with its status, dates, registrations and form, and an edit drawer.
 * Lists from /api/admin/events; edits go to /api/admin/events/{id} (status recomputed by the server).
 */
import { useEffect, useState } from 'react';
import { ClipboardList, ListChecks, Plus, Trash2 } from 'lucide-react';
import { AdminPage, StatStrip, Toolbar, Segmented, SearchInput, FilterSelect, DataTable, Pagination, Drawer, Column, SortState } from './ui/layout';
import { Badge, Button, IconButton, RowActions, Thumb } from './ui/primitives';
import { AdminTabProps, errorMessage, useAdminList, useAdminSummary, useDebounced } from './adminApi';
import { EventFields, useEventForm } from './events/EventForm';
import {
  AdminEvent, EVENT_CATEGORIES, EVENT_STATUS, EventStatus, EventsSummary, eventDates, fmtTime, teamFormat, useEventWrites,
} from './events/eventsApi';

type StatusFilter = 'all' | EventStatus;

interface Props extends AdminTabProps {
  onCreate: () => void;
  openRegistrations: (eventId: number) => void;
  openFormBuilder: (eventId: number) => void;
}

export default function ManageEventsTab({ showToast, openConfirm, onCreate, openRegistrations, openFormBuilder }: Props) {
  const [status, setStatus] = useState<StatusFilter>('all');
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortState>({ key: 'date', order: 'desc' });
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<AdminEvent | null>(null);
  const q = useDebounced(search);
  useEffect(() => setPage(1), [status, category, q, sort]);

  const list = useAdminList<AdminEvent>('events', {
    q, status: status === 'all' ? null : status, category: category === 'all' ? null : category,
    sort: sort.key, order: sort.order, page, page_size: 50,
  });
  const summary = useAdminSummary<EventsSummary>('events');
  const writes = useEventWrites();
  const s = summary.data;

  const remove = (e: AdminEvent) => openConfirm(`Delete ${e.title || 'this event'}?`,
    `Its ${e.registration_count} registration${e.registration_count === 1 ? '' : 's'}, uploaded files and registration form will be deleted too. This can't be undone.`,
    async () => {
      try {
        await writes.remove.mutateAsync(e.id);
        showToast('Event deleted.', 'success');
        setEditing(null);
      } catch (err) { showToast(errorMessage(err, 'Delete failed.'), 'error'); }
    }, true);

  const columns: Column<AdminEvent>[] = [
    {
      key: 'event', header: 'Event', sortKey: 'title',
      render: (e) => (
        <div className="flex items-center gap-3 min-w-0">
          <Thumb src={e.banner} className="w-14 h-9" />
          <div className="min-w-0">
            <div className="font-medium text-foreground truncate">{e.title || 'Untitled'}</div>
            <div className="text-xs text-muted-foreground truncate">
              {[e.category && e.category.charAt(0).toUpperCase() + e.category.slice(1), teamFormat(e), e.venue].filter(Boolean).join(' · ')}
            </div>
          </div>
        </div>
      ),
    },
    { key: 'status', header: 'Status', width: 'w-[15%]', hideBelow: 'sm', render: (e) => <Badge tone={EVENT_STATUS[e.status]?.tone ?? 'neutral'}>{EVENT_STATUS[e.status]?.label ?? e.status}</Badge> },
    {
      key: 'date', header: 'When', sortKey: 'date', width: 'w-[16%]', hideBelow: 'md',
      render: (e) => (
        <div className="min-w-0">
          <div className="text-xs text-foreground truncate">{eventDates(e)}</div>
          {e.start_time && <div className="text-[11px] text-muted-foreground">{fmtTime(e.start_time)}{e.end_time ? ` – ${fmtTime(e.end_time)}` : ''}</div>}
        </div>
      ),
    },
    {
      key: 'registrations', header: 'Registrations', sortKey: 'registrations', width: 'w-[12%]', align: 'right',
      render: (e) => (
        <button onClick={(ev) => { ev.stopPropagation(); openRegistrations(e.id); }} className="text-xs tabular-nums text-foreground hover:underline underline-offset-2">
          {e.registration_count}
        </button>
      ),
    },
    {
      key: 'form', header: 'Form', width: 'w-[10%]', hideBelow: 'lg',
      render: (e) => e.registration_link
        ? <span className="text-xs text-muted-foreground" title={e.registration_link}>External</span>
        : <span className={e.field_count ? 'text-xs text-foreground' : 'text-xs text-warning'}>{e.field_count ? `${e.field_count} fields` : 'No fields'}</span>,
    },
    {
      key: 'actions', header: <span className="sr-only">Actions</span>, width: 'w-[150px]', align: 'right',
      render: (e) => (
        <div className="flex justify-end items-center gap-0.5" onClick={(ev) => ev.stopPropagation()}>
          <IconButton label={`Registrations for ${e.title}`} onClick={() => openRegistrations(e.id)} className="opacity-70 group-hover:opacity-100"><ClipboardList size={14} /></IconButton>
          <IconButton label={`Registration form for ${e.title}`} onClick={() => openFormBuilder(e.id)} className="opacity-70 group-hover:opacity-100"><ListChecks size={14} /></IconButton>
          <RowActions label={e.title || 'event'} onEdit={() => setEditing(e)} onDelete={() => remove(e)} />
        </div>
      ),
    },
  ];

  const data = list.data;
  return (
    <AdminPage title="Events" description="Every event, its registrations and its registration form."
      actions={<Button variant="primary" icon={<Plus size={14} />} onClick={onCreate}>Create event</Button>}>
      <StatStrip loading={!s} stats={[
        { label: 'Events', value: s?.total ?? 0, hint: s ? `${s.by_status.completed} completed` : '' },
        { label: 'Open for registration', value: s?.by_status.registration_open ?? 0, hint: s ? `${s.by_status.upcoming} opening later` : '' },
        { label: 'Registrations', value: s?.registrations ?? 0, hint: 'Across all events' },
        { label: 'Next event', value: s?.next_event ? eventDates({ event_start_date: s.next_event.date, event_end_date: null, event_date: null }) : '—', hint: s?.next_event?.title ?? 'Nothing scheduled' },
      ]} />

      <Toolbar>
        <Segmented<StatusFilter> value={status} onChange={setStatus} options={[
          { id: 'all', label: 'All', count: s?.total },
          { id: 'registration_open', label: 'Open', count: s?.by_status.registration_open },
          { id: 'upcoming', label: 'Upcoming', count: s?.by_status.upcoming },
          { id: 'registration_closed', label: 'Closed', count: s?.by_status.registration_closed },
          { id: 'completed', label: 'Completed', count: s?.by_status.completed },
        ]} />
        <FilterSelect label="Category" value={category} onChange={setCategory} options={[
          { id: 'all', label: 'Any category' },
          ...EVENT_CATEGORIES.map((c) => ({ id: c, label: c.charAt(0).toUpperCase() + c.slice(1) })),
        ]} />
        <SearchInput className="w-full sm:w-60 sm:ml-auto" value={search} onChange={setSearch} placeholder="Search title, venue" />
      </Toolbar>

      <DataTable<AdminEvent>
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(e) => e.id}
        loading={list.isLoading}
        refreshing={list.isFetching && !list.isLoading}
        error={list.error ? errorMessage(list.error, "Couldn't load events.") : null}
        empty={search || status !== 'all' || category !== 'all' ? 'No events match these filters.' : 'No events yet. Create the first one.'}
        sort={sort}
        onSort={setSort}
        onRowClick={setEditing}
        footer={data && <Pagination page={data.page} pages={data.pages} total={data.total} pageSize={data.page_size} onPage={setPage} />}
      />

      <EditEventDrawer event={editing} onClose={() => setEditing(null)} onDelete={remove}
        onOpenRegistrations={openRegistrations} onOpenForm={openFormBuilder}
        save={async (id, body) => {
          await writes.update.mutateAsync({ id, body });
          showToast('Event saved.', 'success');
          setEditing(null);
        }} />
    </AdminPage>
  );
}

function EditEventDrawer({ event, onClose, onDelete, save, onOpenRegistrations, onOpenForm }: {
  event: AdminEvent | null; onClose: () => void; onDelete: (e: AdminEvent) => void;
  save: (id: number, body: Record<string, unknown>) => Promise<void>;
  onOpenRegistrations: (id: number) => void; onOpenForm: (id: number) => void;
}) {
  const f = useEventForm(event);
  const submit = f.handleSubmit((payload) => save(event!.id, payload));
  return (
    <Drawer open={event !== null} onClose={onClose} width="max-w-2xl"
      title={event?.title || 'Event'}
      description={event ? <span className="inline-flex items-center gap-2">
        <Badge tone={EVENT_STATUS[event.status]?.tone ?? 'neutral'}>{EVENT_STATUS[event.status]?.label ?? event.status}</Badge>
        <button className="underline underline-offset-2 hover:text-foreground" onClick={() => onOpenRegistrations(event.id)}>{event.registration_count} registrations</button>
        <span>·</span>
        <button className="underline underline-offset-2 hover:text-foreground" onClick={() => onOpenForm(event.id)}>{event.field_count} form fields</button>
      </span> : undefined}
      footer={<>
        {event && <Button variant="danger" className="mr-auto" icon={<Trash2 size={13} />} onClick={() => onDelete(event)}>Delete</Button>}
        {f.formError && <span className="text-xs text-danger mr-2 truncate" title={f.formError}>{f.formError}</span>}
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" type="submit" form="edit-event-form" loading={f.saving}>Save changes</Button>
      </>}>
      <form id="edit-event-form" onSubmit={submit}>
        <EventFields f={f} />
      </form>
    </Drawer>
  );
}
