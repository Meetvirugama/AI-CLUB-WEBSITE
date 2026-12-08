/**
 * Registration form builder: the fields one event asks for, in order, with a live preview.
 * Fields: /api/admin/events/{id}/form-fields (+ /bulk, /reorder), /api/admin/form-fields/{id}.
 */
import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Braces, ExternalLink, Plus, Trash2, Upload } from 'lucide-react';
import { AdminPage, DataTable, Drawer, Panel, Column } from './ui/layout';
import { Badge, Button, Field, IconButton, Input, RowActions, Select, TagInput, Textarea, cx } from './ui/primitives';
import { useEditForm } from './ui/useEditForm';
import { AdminTabProps, errorMessage } from './adminApi';
import {
  AdminEvent, CHOICE_TYPES, EVENT_STATUS, FIELD_TYPES, FieldType, FormField, eventDates, fieldTypeLabel,
  useEventOptions, useFieldWrites, useFormFields,
} from './events/eventsApi';

interface Props extends AdminTabProps {
  eventId: number | null;
  setEventId: (id: number | null) => void;
  onEditEvent: () => void;
}

export default function FormBuilderTab({ showToast, openConfirm, eventId, setEventId, onEditEvent }: Props) {
  const events = useEventOptions();
  const list = useMemo(() => events.data ?? [], [events.data]);
  // Pick the newest event when nothing is chosen yet.
  useEffect(() => { if (eventId === null && list.length) setEventId(list[0].id); }, [eventId, list, setEventId]);
  const event = list.find((e) => e.id === eventId) ?? null;

  const fields = useFormFields(eventId);
  const writes = useFieldWrites(eventId);
  const rows = useMemo(() => [...(fields.data ?? [])].sort((a, b) => a.order_no - b.order_no || a.id - b.id), [fields.data]);
  const [editing, setEditing] = useState<FormField | 'new' | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);

  const move = async (row: FormField, dir: -1 | 1) => {
    const ids = rows.map((r) => r.id);
    const i = ids.indexOf(row.id), j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    try { await writes.reorder.mutateAsync(ids); }
    catch (e) { showToast(errorMessage(e, 'Reordering failed.'), 'error'); }
  };

  const remove = (row: FormField) => openConfirm(`Delete "${row.label}"?`,
    "Answers people already gave to this question stay in their registrations, but it won't be asked again.",
    async () => {
      try { await writes.remove.mutateAsync(row.id); showToast('Field deleted.', 'success'); setEditing(null); }
      catch (e) { showToast(errorMessage(e, 'Delete failed.'), 'error'); }
    }, true);

  const busy = writes.reorder.isPending || fields.isFetching;
  const columns: Column<FormField>[] = [
    {
      key: 'move', header: <span className="sr-only">Order</span>, width: 'w-[64px]',
      render: (r) => {
        const i = rows.indexOf(r);
        return (
          <div className="flex gap-0.5" onClick={(e) => e.stopPropagation()}>
            <IconButton label={`Move ${r.label} up`} disabled={i === 0 || busy} onClick={() => move(r, -1)} className="w-6 h-6 disabled:opacity-30"><ArrowUp size={13} /></IconButton>
            <IconButton label={`Move ${r.label} down`} disabled={i === rows.length - 1 || busy} onClick={() => move(r, 1)} className="w-6 h-6 disabled:opacity-30"><ArrowDown size={13} /></IconButton>
          </div>
        );
      },
    },
    {
      key: 'label', header: 'Question',
      render: (r) => (
        <div className="min-w-0">
          <div className="font-medium text-foreground truncate">{r.label}{r.required && <span className="text-danger ml-0.5" aria-label="required">*</span>}</div>
          <div className="text-xs text-muted-foreground truncate">
            {r.options?.length ? r.options.join(' · ') : r.field_type === 'file' ? fileRule(r) : r.placeholder || '—'}
          </div>
        </div>
      ),
    },
    { key: 'type', header: 'Type', width: 'w-[22%]', render: (r) => <Badge>{fieldTypeLabel(r.field_type)}</Badge> },
    {
      key: 'actions', header: <span className="sr-only">Actions</span>, width: 'w-[84px]', align: 'right',
      render: (r) => <RowActions label={r.label} onEdit={() => setEditing(r)} onDelete={() => remove(r)} />,
    },
  ];

  return (
    <AdminPage title="Registration form" description="What people fill in when they register. Name and email come from their account."
      actions={<>
        <Select aria-label="Event" value={eventId ?? ''} onChange={(e) => setEventId(e.target.value ? Number(e.target.value) : null)} className="h-8 w-64 text-xs">
          {!list.length && <option value="">No events yet</option>}
          {list.map((e) => <option key={e.id} value={e.id}>{e.title || 'Untitled'} · {eventDates(e)}</option>)}
        </Select>
        <Button icon={<Braces size={14} />} onClick={() => setBulkOpen(true)} disabled={!event}>Paste JSON</Button>
        <Button variant="primary" icon={<Plus size={14} />} onClick={() => setEditing('new')} disabled={!event}>Add field</Button>
      </>}>

      {event && <EventLine event={event} onEdit={onEditEvent} />}

      {!event ? (
        <Panel title="No event selected"><p className="p-5 text-sm text-muted-foreground">{events.isLoading ? 'Loading events…' : 'Create an event first, then build its form here.'}</p></Panel>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(320px,400px)] min-h-0 flex-1">
          <DataTable<FormField>
            columns={columns}
            rows={rows}
            rowKey={(r) => r.id}
            loading={fields.isLoading}
            refreshing={fields.isFetching && !fields.isLoading}
            error={fields.error ? errorMessage(fields.error, "Couldn't load the form.") : null}
            empty="No questions yet. People will register with just their name and email."
            onRowClick={setEditing}
            footer={rows.length > 0 && <div className="px-4 py-2 text-xs text-muted-foreground">{rows.length} question{rows.length === 1 ? '' : 's'} · {rows.filter((r) => r.required).length} required</div>}
          />
          <Panel title="Preview" description="As registrants see it." className="min-h-0" bodyClassName="overflow-y-auto">
            <FormPreview fields={rows} event={event} />
          </Panel>
        </div>
      )}

      <FieldDrawer editing={editing} onClose={() => setEditing(null)} onDelete={remove} nextOrder={(rows.at(-1)?.order_no ?? -10) + 10}
        save={async (body, id) => {
          if (id) await writes.update.mutateAsync({ id, body });
          else await writes.create.mutateAsync(body);
          showToast(id ? 'Field saved.' : 'Field added.', 'success');
          setEditing(null);
        }} />
      <BulkDrawer open={bulkOpen} onClose={() => setBulkOpen(false)} startOrder={(rows.at(-1)?.order_no ?? -10) + 10}
        save={async (items) => {
          await writes.bulk.mutateAsync(items);
          showToast(`${items.length} field${items.length === 1 ? '' : 's'} added.`, 'success');
          setBulkOpen(false);
        }} />
    </AdminPage>
  );
}

const fileRule = (r: Pick<FormField, 'file_max_size_kb' | 'file_allowed_types'>) =>
  [r.file_max_size_kb && `Up to ${r.file_max_size_kb >= 1024 ? `${+(r.file_max_size_kb / 1024).toFixed(1)} MB` : `${r.file_max_size_kb} KB`}`,
    r.file_allowed_types && r.file_allowed_types.split(',').map((t) => t.split('/')[1] === '*' ? t.split('/')[0] : t.split('/')[1]).join(', ')]
    .filter(Boolean).join(' · ');

function EventLine({ event, onEdit }: { event: AdminEvent; onEdit: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
      <Badge tone={EVENT_STATUS[event.status]?.tone ?? 'neutral'}>{EVENT_STATUS[event.status]?.label ?? event.status}</Badge>
      <span>{event.registration_count} registered</span>
      {event.registration_link && (
        <span className="inline-flex items-center gap-1 text-warning">
          <ExternalLink size={12} /> This event uses an external registration link, so this form isn't shown.
          <button className="underline underline-offset-2 hover:text-foreground" onClick={onEdit}>Change</button>
        </span>
      )}
      {event.registration_count > 0 && !event.registration_link && <span>Changes apply to new registrations only.</span>}
    </div>
  );
}

// ─── Preview ──────────────────────────────────────────────────────────────────

function FormPreview({ fields, event }: { fields: FormField[]; event: AdminEvent }) {
  const box = 'w-full h-8 rounded-md border border-border bg-background px-2.5 text-xs text-muted-foreground flex items-center';
  return (
    <div className="p-4 space-y-4 text-sm" aria-hidden>
      <div>
        <p className="font-semibold text-foreground">{event.title || 'Untitled'}</p>
        <p className="text-xs text-muted-foreground">{eventDates(event)}{event.event_type === 'team' ? ' · Team registration' : ''}</p>
      </div>
      <PreviewRow label="Full name" required><div className={box}>From their account</div></PreviewRow>
      <PreviewRow label="Email" required><div className={box}>From their account</div></PreviewRow>
      {event.event_type === 'team' && (
        <PreviewRow label="Team name" required><div className={box}>Team name</div></PreviewRow>
      )}
      {fields.map((f) => (
        <PreviewRow key={f.id} label={f.label} required={f.required}>
          {f.field_type === 'textarea' ? <div className={cx(box, 'h-16 items-start pt-1.5')}>{f.placeholder}</div>
            : f.field_type === 'radio' || f.field_type === 'checkbox' ? (
              <div className="space-y-1">
                {(f.options ?? []).map((o) => (
                  <div key={o} className="flex items-center gap-2 text-xs text-foreground">
                    <span className={cx('w-3.5 h-3.5 border border-border bg-background', f.field_type === 'radio' ? 'rounded-full' : 'rounded-sm')} />{o}
                  </div>
                ))}
              </div>
            ) : f.field_type === 'dropdown' ? <div className={cx(box, 'justify-between')}>{f.options?.[0] ?? 'Choose'}<ArrowDown size={12} /></div>
            : f.field_type === 'file' ? (
              <div className="rounded-md border border-dashed border-border px-3 py-3 text-xs text-muted-foreground flex items-center gap-2">
                <Upload size={13} /> Upload a file <span className="ml-auto">{fileRule(f)}</span>
              </div>
            ) : <div className={box}>{f.placeholder || (f.field_type === 'date' ? 'dd/mm/yyyy' : '')}</div>}
        </PreviewRow>
      ))}
      <div className="h-8 rounded-md bg-foreground/90 text-background text-xs font-medium flex items-center justify-center">Register</div>
    </div>
  );
}

function PreviewRow({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium text-foreground">{label}{required && <span className="text-danger ml-0.5">*</span>}</p>
      {children}
    </div>
  );
}

// ─── Add / edit one field ─────────────────────────────────────────────────────

type FieldForm = {
  label: string; field_type: FieldType; placeholder: string; required: boolean;
  options: string[]; file_max_size_kb: string; file_allowed_types: string;
};
const EMPTY_FIELD: FieldForm = {
  label: '', field_type: 'text', placeholder: '', required: false, options: [],
  file_max_size_kb: '5120', file_allowed_types: 'image/*,application/pdf',
};
const toFieldForm = (f: FormField): FieldForm => ({
  label: f.label, field_type: f.field_type, placeholder: f.placeholder ?? '', required: f.required,
  options: f.options ?? [], file_max_size_kb: String(f.file_max_size_kb ?? 5120), file_allowed_types: f.file_allowed_types ?? '',
});

function FieldDrawer({ editing, onClose, onDelete, save, nextOrder }: {
  editing: FormField | 'new' | null; onClose: () => void; onDelete: (f: FormField) => void; nextOrder: number;
  save: (body: Record<string, unknown>, id?: number) => Promise<void>;
}) {
  const f = useEditForm<FormField, FieldForm>(editing, EMPTY_FIELD, toFieldForm);
  const { form, errors, text, set } = f;
  const choice = CHOICE_TYPES.includes(form.field_type);
  const file = form.field_type === 'file';

  const submit = f.submit(async () => {
    const body: Record<string, unknown> = {
      label: form.label.trim(), placeholder: form.placeholder.trim() || null, required: form.required,
      options: choice ? form.options : null,
      file_max_size_kb: file ? Number(form.file_max_size_kb) : null,
      file_allowed_types: file ? form.file_allowed_types.trim() || null : null,
    };
    if (f.row) {
      // The type stays fixed once a field exists, so answers already given still match it.
      await save(body, f.row.id);
    } else {
      await save({ ...body, field_type: form.field_type, order_no: nextOrder });
    }
  }, () => {
    const e: Record<string, string> = {};
    if (!form.label.trim()) e.label = 'What should the question say?';
    if (choice && form.options.length < 2) e.options = 'Give at least two choices.';
    if (file) {
      const kb = Number(form.file_max_size_kb);
      if (!Number.isInteger(kb) || kb < 1 || kb > 102400) e.file_max_size_kb = 'Between 1 and 102400 KB.';
      if (form.file_allowed_types.split(',').some((t) => t.trim() && !t.includes('/'))) e.file_allowed_types = 'Use MIME types, like image/* or application/pdf.';
    }
    return e;
  });

  return (
    <Drawer open={editing !== null} onClose={onClose} title={f.row ? 'Edit field' : 'Add field'}
      description={f.row ? fieldTypeLabel(f.row.field_type) : 'A question on the registration form.'}
      footer={<>
        {f.row && <Button variant="danger" className="mr-auto" icon={<Trash2 size={13} />} onClick={() => onDelete(f.row!)}>Delete</Button>}
        {f.formError && <span className="text-xs text-danger mr-2 truncate" title={f.formError}>{f.formError}</span>}
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" type="submit" form="field-form" loading={f.saving}>{f.row ? 'Save changes' : 'Add field'}</Button>
      </>}>
      <form id="field-form" onSubmit={submit} className="space-y-4">
        <Field label="Question" required error={errors.label}><Input {...text('label')} placeholder="e.g. GitHub profile" autoFocus /></Field>
        {!f.row && (
          <Field label="Answer type" error={errors.field_type}>
            <Select {...text('field_type')}>
              {FIELD_TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
            </Select>
          </Field>
        )}
        {choice ? (
          <Field label="Choices" required error={errors.options} hint="Press Enter after each one.">
            <TagInput value={form.options} onChange={set('options')} placeholder="Add a choice" />
          </Field>
        ) : !file && (
          <Field label="Placeholder" error={errors.placeholder} hint="Grey example text inside the box."><Input {...text('placeholder')} placeholder="e.g. https://github.com/…" /></Field>
        )}
        {file && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Largest file (KB)" error={errors.file_max_size_kb}><Input {...text('file_max_size_kb')} inputMode="numeric" /></Field>
            <Field label="Allowed types" error={errors.file_allowed_types}><Input {...text('file_allowed_types')} placeholder="image/*,application/pdf" /></Field>
          </div>
        )}
        <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer select-none">
          <input type="checkbox" checked={form.required} onChange={(e) => set('required')(e.target.checked)} className="accent-foreground" />
          Required
        </label>
      </form>
    </Drawer>
  );
}

// ─── Paste several fields as JSON ─────────────────────────────────────────────

const SAMPLE = `[
  { "label": "GitHub profile", "field_type": "text", "required": true },
  { "label": "Year", "field_type": "dropdown", "options": ["1st", "2nd", "3rd", "4th"] },
  { "label": "Resume", "field_type": "file" }
]`;

function BulkDrawer({ open, onClose, save, startOrder }: {
  open: boolean; onClose: () => void; startOrder: number; save: (items: Record<string, unknown>[]) => Promise<void>;
}) {
  const [json, setJson] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (open) { setJson(''); setError(''); } }, [open]);

  const parsed = useMemo(() => {
    if (!json.trim()) return null;
    try {
      const v = JSON.parse(json);
      if (!Array.isArray(v) || !v.length) return 'Paste a list: [ {...}, {...} ].';
      const bad = v.findIndex((x) => !x || typeof x !== 'object' || !x.label || !FIELD_TYPES.some((t) => t.id === x.field_type));
      if (bad >= 0) return `Item ${bad + 1} needs a label and a field_type (${FIELD_TYPES.map((t) => t.id).join(', ')}).`;
      return v as Record<string, unknown>[];
    } catch (e) { return `Not valid JSON: ${(e as Error).message}`; }
  }, [json]);

  const submit = async () => {
    if (!Array.isArray(parsed)) return;
    setSaving(true); setError('');
    try { await save(parsed.map((x, i) => ({ order_no: startOrder + i * 10, ...x }))); }
    catch (e) { setError(errorMessage(e, 'Adding fields failed.')); }
    finally { setSaving(false); }
  };

  return (
    <Drawer open={open} onClose={onClose} title="Paste fields as JSON" description="Adds several questions at once, after the existing ones."
      footer={<>
        {(error || typeof parsed === 'string') && <span className="text-xs text-danger mr-auto truncate" title={error || (parsed as string)}>{error || (parsed as string)}</span>}
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={submit} loading={saving} disabled={!Array.isArray(parsed)}>
          {Array.isArray(parsed) ? `Add ${parsed.length} field${parsed.length === 1 ? '' : 's'}` : 'Add fields'}
        </Button>
      </>}>
      <div className="space-y-3">
        <Textarea value={json} onChange={(e) => setJson(e.target.value)} rows={14} spellCheck={false} placeholder={SAMPLE}
          className="font-mono text-xs" invalid={typeof parsed === 'string'} />
        <p className="text-xs text-muted-foreground">
          Each item needs <code>label</code> and <code>field_type</code>. Optional: <code>required</code>, <code>placeholder</code>,
          {' '}<code>options</code> (dropdown, radio, checkbox), <code>file_max_size_kb</code> and <code>file_allowed_types</code> (file).
        </p>
        <Button onClick={() => setJson(SAMPLE)}>Use the example</Button>
      </div>
    </Drawer>
  );
}
