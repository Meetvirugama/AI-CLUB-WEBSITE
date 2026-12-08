/**
 * Queries used by Roadmap Progress. The other admin pages use adminApi.ts (paged /api/admin/* lists).
 */
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/apiClient';

export interface MemberRecord {
  id: number;
  name: string;
  role: string;
  photo?: string;
  description?: string;
  github?: string;
  linkedin?: string;
  portfolio?: string | null;
  year?: string | null;
  joined_year?: string | null;
  /** JSON arrays of strings. */
  skills?: string | null;
  interests?: string | null;
  achievements?: string | null;
  exploring?: string | null;
  order_no?: number;
  /** Private: the member's DAU student email, to find their sign-in account. Admin API only. */
  student_email?: string | null;
}

export const useAdminMembers = () =>
  useQuery<MemberRecord[]>({
    queryKey: ['admin', 'members'],
    // The admin list also carries each member's private student email.
    queryFn: () => api.get<MemberRecord[]>('/api/members/admin', { cache: 'no-store' }),
    staleTime: 30_000,
  });

// ─── Projects ─────────────────────────────────────────────────────────────────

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
