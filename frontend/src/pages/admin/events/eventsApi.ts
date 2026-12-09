/**
 * Client for the admin event pages.
 *   Lists:   /api/admin/events, /api/admin/registrations (+ /summary)      backend/admin_api/events.py
 *   Events:  POST /api/admin/events, PUT|DELETE /api/admin/events/{id}      backend/events/routes.py
 *   Form:    /api/admin/events/{id}/form-fields, /api/admin/form-fields/{id} backend/forms/routes.py
 *   One registration: GET|PATCH|DELETE /api/admin/registrations/{id}, CSV export  backend/admin/routes.py
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../lib/apiClient';
import { getApiUrl, getAuthHeaders } from '../../../lib/api';

export type EventStatus = 'registration_open' | 'upcoming' | 'registration_closed' | 'completed';

export interface AdminEvent {
  id: number;
  title: string | null;
  description: string | null;
  banner: string | null;
  category: string | null;
  venue: string | null;
  contact_email: string | null;
  event_type: 'individual' | 'team' | null;
  min_team_size: number | null;
  max_team_size: number | null;
  event_date: string | null;
  event_start_date: string | null;
  event_end_date: string | null;
  start_time: string | null;
  end_time: string | null;
  registration_start: string | null;
  registration_end: string | null;
  status: EventStatus;
  winners: string | null;
  winner_link: string | null;
  registration_link: string | null;
  created_at: string;
  registration_count: number;
  field_count: number;
}

export interface EventsSummary {
  total: number;
  by_status: Record<EventStatus, number>;
  registrations: number;
  next_event: { id: number; title: string; date: string } | null;
}

export interface RegistrationRow {
  id: number; event_id: number; event_title: string; event_type: string | null;
  user_id: number; user_name: string; user_email: string; team_name: string | null; team_size: number; registered_at: string;
}

export interface RegistrationsSummary {
  total: number; last_7d: number; teams: number; people: number; by_day: { date: string; count: number }[];
}

export interface RegistrationDetail {
  id: number; event_id: number; event_title: string; user_id: number; user_name: string; user_email: string;
  team_name: string | null; registered_at: string;
  responses_flat: Record<string, unknown>;
  team: { id: number; team_name: string; leader_id: number; members: { id: number; member_name: string; member_email: string }[] } | null;
  uploaded_files: { id: number; field_id: number; field_label: string; file_url: string; original_name: string | null; uploaded_at: string }[];
}

export type FieldType = 'text' | 'email' | 'phone' | 'number' | 'textarea' | 'dropdown' | 'radio' | 'checkbox' | 'date' | 'file';

export interface FormField {
  id: number; template_id: number; label: string; field_type: FieldType; placeholder: string | null; required: boolean;
  options: string[] | null; order_no: number; file_max_size_kb: number | null; file_allowed_types: string | null;
}

export const FIELD_TYPES: { id: FieldType; label: string }[] = [
  { id: 'text', label: 'Short text' }, { id: 'textarea', label: 'Long text' }, { id: 'email', label: 'Email' },
  { id: 'phone', label: 'Phone' }, { id: 'number', label: 'Number' }, { id: 'date', label: 'Date' },
  { id: 'dropdown', label: 'Dropdown' }, { id: 'radio', label: 'Single choice' }, { id: 'checkbox', label: 'Checkboxes' },
  { id: 'file', label: 'File upload' },
];
export const CHOICE_TYPES: FieldType[] = ['dropdown', 'radio', 'checkbox'];
export const fieldTypeLabel = (t: string) => FIELD_TYPES.find((f) => f.id === t)?.label ?? t;

export const EVENT_CATEGORIES = ['hackathon', 'workshop', 'talk', 'competition', 'networking', 'webinar', 'bootcamp', 'other'];

export const EVENT_STATUS: Record<EventStatus, { label: string; tone: 'success' | 'info' | 'warning' | 'neutral' }> = {
  registration_open: { label: 'Registration open', tone: 'success' },
  upcoming: { label: 'Upcoming', tone: 'info' },
  registration_closed: { label: 'Registration closed', tone: 'warning' },
  completed: { label: 'Completed', tone: 'neutral' },
};

// ─── Formatting ───────────────────────────────────────────────────────────────

const IST = 'Asia/Kolkata';
const day = (d: string) => new Date(`${d}T00:00:00+05:30`);

/** "12 Dec 2026", or "12–14 Dec 2026" for several days. */
export function eventDates(e: Pick<AdminEvent, 'event_start_date' | 'event_end_date' | 'event_date'>) {
  const start = e.event_start_date || e.event_date;
  if (!start) return 'No date';
  const end = e.event_end_date && e.event_end_date !== start ? e.event_end_date : null;
  const f = (d: string, o: Intl.DateTimeFormatOptions) => day(d).toLocaleDateString('en-IN', { ...o, timeZone: IST });
  if (!end) return f(start, { day: 'numeric', month: 'short', year: 'numeric' });
  return `${f(start, { day: 'numeric', month: 'short' })} – ${f(end, { day: 'numeric', month: 'short', year: 'numeric' })}`;
}

export const fmtTime = (t: string | null) => {
  if (!t) return null;
  const [h, m] = t.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

export const fmtDateTime = (iso: string | null) => iso
  ? new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: IST })
  : '—';

export const teamFormat = (e: Pick<AdminEvent, 'event_type' | 'min_team_size' | 'max_team_size'>) =>
  e.event_type === 'team'
    ? `Teams of ${e.min_team_size === e.max_team_size ? e.min_team_size : `${e.min_team_size ?? '?'}–${e.max_team_size ?? '?'}`}`
    : 'Individual';

// ─── Hooks ────────────────────────────────────────────────────────────────────

/** Every event (for pickers), newest first. */
export const useEventOptions = () =>
  useQuery({
    queryKey: ['admin', 'events', 'list', { page_size: 200 }],
    queryFn: () => api.get<{ items: AdminEvent[] }>('/api/admin/events?page_size=200', { cache: 'no-store' }),
    staleTime: 15_000,
    select: (d) => d.items,
  });

/** After any event change: the lists, the dashboard and the public events pages. */
export function useEventRefresh() {
  const qc = useQueryClient();
  return () => {
    for (const key of [['admin', 'events'], ['admin', 'registrations'], ['admin', 'overview'], ['admin', 'form-fields'], ['events']])
      qc.invalidateQueries({ queryKey: key });
  };
}

export function useEventWrites() {
  const refresh = useEventRefresh();
  const create = useMutation({
    mutationFn: (body: Record<string, unknown>) => api.post<AdminEvent>('/api/admin/events', body),
    onSuccess: refresh,
  });
  const update = useMutation({
    mutationFn: ({ id, body }: { id: number; body: Record<string, unknown> }) => api.patch<AdminEvent>(`/api/admin/events/${id}`, body),
    onSuccess: refresh,
  });
  const remove = useMutation({ mutationFn: (id: number) => api.delete(`/api/admin/events/${id}`), onSuccess: refresh });
  return { create, update, remove };
}

export const useFormFields = (eventId: number | null) =>
  useQuery({
    queryKey: ['admin', 'form-fields', eventId],
    enabled: eventId !== null,
    queryFn: () => api.get<{ event_id: number; fields: FormField[] }>(`/api/admin/events/${eventId}/form-fields`, { cache: 'no-store' }),
    select: (d) => d.fields,
  });

export function useFieldWrites(eventId: number | null) {
  const refresh = useEventRefresh();
  const create = useMutation({ mutationFn: (body: Record<string, unknown>) => api.post(`/api/admin/events/${eventId}/form-fields`, body), onSuccess: refresh });
  const bulk = useMutation({ mutationFn: (fields: unknown[]) => api.post(`/api/admin/events/${eventId}/form-fields/bulk`, { fields }), onSuccess: refresh });
  const update = useMutation({ mutationFn: ({ id, body }: { id: number; body: Record<string, unknown> }) => api.patch(`/api/admin/form-fields/${id}`, body), onSuccess: refresh });
  const remove = useMutation({ mutationFn: (id: number) => api.delete(`/api/admin/form-fields/${id}`), onSuccess: refresh });
  const reorder = useMutation({ mutationFn: (ids: number[]) => api.post(`/api/admin/events/${eventId}/form-fields/reorder`, { ids }), onSuccess: refresh });
  return { create, bulk, update, remove, reorder };
}

export const useRegistrationDetail = (id: number | null) =>
  useQuery({
    queryKey: ['admin', 'registrations', 'detail', id],
    enabled: id !== null,
    queryFn: () => api.get<RegistrationDetail>(`/api/admin/registrations/${id}`, { cache: 'no-store' }),
  });

export function useRegistrationWrites() {
  const refresh = useEventRefresh();
  const update = useMutation({
    mutationFn: ({ id, body }: { id: number; body: Record<string, unknown> }) => api.patch(`/api/admin/registrations/${id}`, body),
    onSuccess: refresh,
  });
  const remove = useMutation({ mutationFn: (id: number) => api.delete(`/api/admin/registrations/${id}`), onSuccess: refresh });
  return { update, remove };
}

/** Downloads one event's registrations as CSV. */
export async function exportRegistrationsCsv(eventId: number, title: string) {
  const res = await fetch(getApiUrl(`/api/admin/registrations/export?event_id=${eventId}`), { headers: getAuthHeaders(), credentials: 'include' });
  if (!res.ok) throw new Error('Export failed.');
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'event'}_registrations.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
