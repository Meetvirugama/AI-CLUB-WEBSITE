/**
 * Client for the admin Final Submission Form Builder and Submissions Viewer.
 *   Form:        /api/admin/events/{id}/submission-form (+ /fields, /fields/bulk, /fields/reorder)
 *   Fields:      /api/admin/submission-fields/{id}
 *   Submissions: /api/admin/submissions (+ /summary, /export, /{id})
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../lib/apiClient';
import { getApiUrl, getAuthHeaders } from '../../../lib/api';
import type { FormField } from './eventsApi';

export interface SubmissionFormConfig {
  event_id: number;
  is_open: boolean;
  title: string;
  instructions: string | null;
  deadline: string | null;
  fields: FormField[];
}

export interface SubmissionRow {
  id: number;
  event_id: number;
  event_title: string;
  user_id: number;
  user_name: string;
  user_email: string;
  team_name: string | null;
  submitted_at: string;
  updated_at: string;
  file_count: number;
}

export interface SubmissionsSummary {
  total: number;
  last_7d: number;
  teams: number;
  by_day: { date: string; count: number }[];
}

export interface SubmissionDetail {
  id: number;
  event_id: number;
  event_title: string;
  user_id: number;
  user_name: string;
  user_email: string;
  team_name: string | null;
  submitted_at: string;
  updated_at: string;
  responses_flat: Record<string, unknown>;
  uploaded_files: {
    id: number;
    field_id: number;
    field_label: string;
    file_url: string;
    original_name: string | null;
    uploaded_at: string;
  }[];
}

export function useSubmissionRefresh() {
  const qc = useQueryClient();
  return () => {
    for (const key of [['admin', 'submission-form'], ['admin', 'submissions']]) {
      qc.invalidateQueries({ queryKey: key });
    }
  };
}

export const useSubmissionForm = (eventId: number | null) =>
  useQuery({
    queryKey: ['admin', 'submission-form', eventId],
    enabled: eventId !== null,
    queryFn: () =>
      api.get<SubmissionFormConfig>(`/api/admin/events/${eventId}/submission-form`, {
        cache: 'no-store',
      }),
  });

export function useSubmissionFieldWrites(eventId: number | null) {
  const refresh = useSubmissionRefresh();
  const updateConfig = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      api.patch<SubmissionFormConfig>(`/api/admin/events/${eventId}/submission-form`, body),
    onSuccess: refresh,
  });
  const create = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      api.post(`/api/admin/events/${eventId}/submission-form/fields`, body),
    onSuccess: refresh,
  });
  const bulk = useMutation({
    mutationFn: (fields: unknown[]) =>
      api.post(`/api/admin/events/${eventId}/submission-form/fields/bulk`, { fields }),
    onSuccess: refresh,
  });
  const update = useMutation({
    mutationFn: ({ id, body }: { id: number; body: Record<string, unknown> }) =>
      api.patch(`/api/admin/submission-fields/${id}`, body),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: (id: number) => api.delete(`/api/admin/submission-fields/${id}`),
    onSuccess: refresh,
  });
  const reorder = useMutation({
    mutationFn: (ids: number[]) =>
      api.post(`/api/admin/events/${eventId}/submission-form/fields/reorder`, { ids }),
    onSuccess: refresh,
  });
  return { updateConfig, create, bulk, update, remove, reorder };
}

export const useSubmissionDetail = (id: number | null) =>
  useQuery({
    queryKey: ['admin', 'submissions', 'detail', id],
    enabled: id !== null,
    queryFn: () => api.get<SubmissionDetail>(`/api/admin/submissions/${id}`, { cache: 'no-store' }),
  });

export function useSubmissionWrites() {
  const refresh = useSubmissionRefresh();
  const remove = useMutation({
    mutationFn: (id: number) => api.delete(`/api/admin/submissions/${id}`),
    onSuccess: refresh,
  });
  return { remove };
}

export async function exportSubmissionsCsv(eventId: number, title: string) {
  const res = await fetch(getApiUrl(`/api/admin/submissions/export?event_id=${eventId}`), {
    headers: getAuthHeaders(),
    credentials: 'include',
  });
  if (!res.ok) throw new Error('Export failed.');
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'event'}_submissions.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
