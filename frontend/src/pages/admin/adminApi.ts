/**
 * Client for the admin console API (backend/admin_api). Every list endpoint takes
 * q / sort / order / page / page_size plus its own filters, and returns a page envelope.
 */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { api } from '../../lib/apiClient';

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export type ListQuery = Record<string, string | number | boolean | null | undefined>;

const qs = (query: ListQuery) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null && v !== '') p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : '';
};

/** One page of an admin list; the previous page stays on screen while the next loads. */
export function useAdminList<T>(resource: string, query: ListQuery) {
  return useQuery<Page<T>>({
    queryKey: ['admin', resource, 'list', query],
    queryFn: () => api.get<Page<T>>(`/api/admin/${resource}${qs(query)}`, { cache: 'no-store' }),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  });
}

export function useAdminSummary<T>(resource: string) {
  return useQuery<T>({
    queryKey: ['admin', resource, 'summary'],
    queryFn: () => api.get<T>(`/api/admin/${resource}/summary`, { cache: 'no-store' }),
    staleTime: 15_000,
  });
}

/** Create, update and delete for one resource. Every admin query of that resource refreshes after. */
export function useAdminWrites<T, TIn = Partial<T>>(resource: string, alsoRefresh: string[][] = []) {
  const qc = useQueryClient();
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['admin', resource] });
    for (const key of alsoRefresh) qc.invalidateQueries({ queryKey: key });
  };
  const create = useMutation({
    mutationFn: (body: TIn) => api.post<T>(`/api/admin/${resource}`, body),
    onSuccess: refresh,
  });
  const update = useMutation({
    mutationFn: ({ id, body }: { id: number; body: TIn }) => api.patch<T>(`/api/admin/${resource}/${id}`, body),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: (id: number) => api.delete<{ deleted: number }>(`/api/admin/${resource}/${id}`),
    onSuccess: refresh,
  });
  const reorder = useMutation({
    mutationFn: (ids: number[]) => api.post<{ reordered: number }>(`/api/admin/${resource}/reorder`, { ids }),
    onSuccess: refresh,
  });
  return { create, update, remove, reorder };
}

/** `value`, once it has stopped changing for `ms`. */
export function useDebounced<T>(value: T, ms = 250): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/** Field errors from a 422 response, keyed by field name. */
export function fieldErrors(error: unknown): Record<string, string> {
  const e = error as { getFieldErrors?: () => Record<string, string> } | null;
  const raw = e?.getFieldErrors?.() ?? {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) out[k.split('.')[0]] = v.replace(/^Value error,\s*/i, '');
  return out;
}

export const errorMessage = (error: unknown, fallback = 'Something went wrong.') =>
  (error as Error | null)?.message || fallback;

/** Props every admin page gets from the shell. */
export interface AdminTabProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  openConfirm: (title: string, msg: string, onConfirm: () => Promise<void> | void, isDestructive?: boolean) => void;
}

/** The host of a URL, for showing links compactly (github.com, arxiv.org). */
export const host = (url: string) => { try { return new URL(url).host.replace(/^www\./, ''); } catch { return url; } };

export const fmtDate = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }) : '—';
