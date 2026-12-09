/**
 * Queries used by Roadmap Progress (/api/admin/roadmap-progress and the member list).
 */
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/apiClient';

/** A club member, as Roadmap Progress needs it to link accounts. */
export interface MemberRecord {
  id: number;
  name: string;
  role: string;
  photo?: string | null;
  /** Private: the member's DAU student email, to find their sign-in account. */
  student_email?: string | null;
}

/** Every club member (the admin list, which carries the private student email). */
export const useAdminMembers = () =>
  useQuery({
    queryKey: ['admin', 'members', 'all'],
    queryFn: () => api.get<{ items: MemberRecord[] }>('/api/admin/members?page_size=200', { cache: 'no-store' }),
    staleTime: 30_000,
    select: (d) => d.items,
  });

// ─── Roadmap progress ─────────────────────────────────────────────────────────

export interface RoadmapProgressRow {
  user_id: number;
  name: string;
  email: string;
  picture: string | null;
  last_login: string | null;
  member_id: number | null;
  member_linked: boolean;
  /** How the account was matched to the member: linked by an admin, student email, or name. */
  member_match: 'linked' | 'email' | 'name' | null;
  member_name: string | null;
  member_role: string | null;
  member_photo: string | null;
  done: string[];
  updated_at: string | null;
}

export const useAdminRoadmapProgress = () =>
  useQuery<RoadmapProgressRow[]>({
    queryKey: ['admin', 'roadmapProgress'],
    queryFn: () => api.get<RoadmapProgressRow[]>('/api/admin/roadmap-progress', { cache: 'no-store' }),
    staleTime: 30_000,
  });
