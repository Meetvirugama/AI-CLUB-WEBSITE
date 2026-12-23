import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { COURSES } from '../../learnpath/data';
import RoadmapProgressTab from './RoadmapProgressTab';
import type { RoadmapProgressRow } from './queries';

const firstDay = COURSES['genai-core'].phases[0].days[0];
const timeSeriesDay = COURSES['time-series'].phases[0].days[0];
const row = (over: Partial<RoadmapProgressRow>): RoadmapProgressRow => ({
  user_id: 1, name: '202301001 202301001', email: '202301001@dau.ac.in', picture: null, last_login: null,
  member_id: null, member_linked: false, member_match: null, member_name: null, member_role: null, member_photo: null,
  done: [], updated_at: null, ...over,
});

vi.mock('./queries', () => ({
  useAdminMembers: () => ({ data: [{ id: 10, name: 'Akshat Makwana', role: 'Member' }] }),
  useAdminRoadmapProgress: () => ({
    isLoading: false, isFetching: false, error: null, refetch: vi.fn(),
    data: [
      row({ user_id: 1, member_id: 10, member_linked: true, member_match: 'linked', member_name: 'Akshat Makwana', member_role: 'Member',
            done: firstDay.tasks.map((t) => `${firstDay.id}__${t.id}`), updated_at: new Date().toISOString() }),
      row({ user_id: 2, member_id: 11, member_match: 'email', member_name: 'Parth Agrawal', member_role: 'Convenor',
            done: timeSeriesDay.tasks.map((t) => `${timeSeriesDay.id}__${t.id}`) }),
      row({ user_id: 3 }),
    ],
  }),
}));

const renderTab = () =>
  render(<QueryClientProvider client={new QueryClient()}><RoadmapProgressTab showToast={vi.fn()} /></QueryClientProvider>);

describe('RoadmapProgressTab', () => {
  it('shows core and members by default, with progress per track', () => {
    renderTab();
    expect(screen.getByText('Akshat Makwana')).toBeTruthy();
    expect(screen.getByText('Parth Agrawal')).toBeTruthy();
    expect(screen.queryByText('202301001 202301001')).toBeNull(); // not in club: hidden by default
    expect(screen.getByText('of 2 people')).toBeTruthy();

    fireEvent.click(screen.getByText('Akshat Makwana'));
    expect(screen.getByText(/^1 \/ \d+ days complete/)).toBeTruthy();
    expect(screen.getByText('Linked by an admin')).toBeTruthy();
  });

  it('filters to core, and to everyone', () => {
    renderTab();
    fireEvent.click(screen.getByRole('button', { name: /^Core\s*\d+$/ }));
    expect(screen.queryByText('Akshat Makwana')).toBeNull();
    expect(screen.getByText('Parth Agrawal')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^All users\s*\d+$/ }));
    expect(screen.getByText('202301001 202301001')).toBeTruthy();
  });

  it('shows progress for the standalone Time Series challenge', () => {
    renderTab();
    fireEvent.click(screen.getByText('Parth Agrawal'));
    expect(screen.getByText(/^1 \/ 3 days complete/)).toBeTruthy();
    expect(screen.getByText('Day 2 · Forecasting Models & Techniques')).toBeTruthy();
  });
});
