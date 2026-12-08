/**
 * Create Event: a new event, then on to its registration form or the events list.
 */
import { useRef, useState } from 'react';
import { AdminPage } from './ui/layout';
import { Button } from './ui/primitives';
import { EventFields, useEventForm } from './events/EventForm';
import { useEventWrites } from './events/eventsApi';

interface Props {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  /** Called with the new event's id; `next` says where the admin chose to go. */
  onCreated: (eventId: number, next: 'form' | 'list') => void;
}

export default function CreateEventTab({ showToast, onCreated }: Props) {
  const f = useEventForm('new');
  const { create } = useEventWrites();
  // Which button submitted: a ref, because the submit handler runs before a state update would land.
  const nextRef = useRef<'form' | 'list'>('form');
  const [next, setNext] = useState<'form' | 'list'>('form');
  const choose = (v: 'form' | 'list') => { nextRef.current = v; setNext(v); };

  const submit = f.handleSubmit(async (payload) => {
    const res = await create.mutateAsync(payload);
    showToast(`${res.event.title || 'Event'} created.`, 'success');
    f.reset();
    onCreated(res.event.id, nextRef.current);
  });

  return (
    <AdminPage fill={false} title="Create event" description="It appears on the Events page as soon as it's saved.">
      <form id="create-event-form" onSubmit={submit} className="max-w-3xl w-full rounded-lg border border-border bg-card">
        <div className="px-5 pt-5">
          <EventFields f={f} />
        </div>
        <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-2 px-5 py-3 border-t border-border bg-card/95 backdrop-blur rounded-b-lg">
          {f.formError && <span className="mr-auto text-xs text-danger">{f.formError}</span>}
          <Button onClick={() => f.reset()} disabled={f.saving}>Clear</Button>
          <Button type="submit" onClick={() => choose('list')} loading={f.saving && next === 'list'} disabled={f.saving}>Create</Button>
          <Button type="submit" variant="primary" onClick={() => choose('form')} loading={f.saving && next === 'form'} disabled={f.saving}>
            Create and build its form
          </Button>
        </div>
      </form>
    </AdminPage>
  );
}
