import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Team, { type Member } from '../components/club/Team';
import { getMemberPlacement, MEMBER_PLACEMENTS } from '../lib/memberPlacements';

const MOCK_MEMBERS: Member[] = [
  {
    id: 19,
    name: 'Siddharth Rambhia',
    role: 'Ex Convenor',
    photo: '',
    description: '',
    github: 'https://github.com/sidd-27',
    linkedin: 'https://www.linkedin.com/in/siddd27/',
    order_no: 10,
  },
  {
    id: 20,
    name: 'Jainil Jagtap',
    role: 'Ex Deputy Convenor',
    photo: '',
    description: '',
    linkedin: 'https://www.linkedin.com/in/jainiljagtap/',
    order_no: 11,
  },
  {
    id: 21,
    name: 'Devarsh Vasani',
    role: 'Ex Core Member',
    photo: '',
    description: '',
    linkedin: 'https://www.linkedin.com/in/devarshvasani/',
    order_no: 12,
  },
  {
    id: 22,
    name: 'Parshv Joshi',
    role: 'Ex Core Member',
    photo: '',
    description: '',
    linkedin: 'https://www.linkedin.com/in/parshvjoshi/',
    order_no: 13,
  },
  {
    id: 23,
    name: 'Jash Shah',
    role: 'Alumni',
    photo: '',
    description: '',
    linkedin: 'https://www.linkedin.com/in/jashshah0803/',
    order_no: 14,
  },
  {
    id: 74,
    name: 'Aarush Umale',
    role: 'Member',
    photo: '',
    description: '',
    order_no: 20,
  },
];

describe('Placed senior member cards', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);
        const body = url.includes('/api/members') ? MOCK_MEMBERS : [];
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(body),
        } as Response);
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('assigns distinct company names and unique color palettes to all five placed alumni', () => {
    const siddharth = getMemberPlacement({ name: 'Siddharth Rambhia' });
    const jainil = getMemberPlacement({ name: 'Jainil Jagtap' });
    const devarsh = getMemberPlacement({ name: 'Devarsh Vasani' });
    const parshv = getMemberPlacement({ name: 'Parshv Joshi' });
    const jash = getMemberPlacement({ name: 'Jash Shah' });

    expect(siddharth?.company).toBe('Kornea');
    expect(jainil?.company).toBe('Oracle');
    expect(devarsh?.company).toBe('Titan');
    expect(parshv?.company).toBe('Goldman Sachs');
    expect(jash?.company).toBe('FactSet');

    const placements = Object.values(MEMBER_PLACEMENTS);
    const primaryAccents = new Set(placements.map((p) => p.accent));
    const secondaryAccents = new Set(placements.map((p) => p.accentSecondary));
    expect(primaryAccents.size).toBe(5);
    expect(secondaryAccents.size).toBe(5);
  });

  it('renders rich placed cards with company names, unique accents, search and modal details', async () => {
    render(
      <MemoryRouter>
        <Team isHomepage={false} />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Grid' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Grid' }));

    const siddharthCard = await screen.findByRole('button', {
      name: /Siddharth Rambhia, Ex Convenor, placed at Kornea/i,
    });
    const jainilCard = screen.getByRole('button', {
      name: /Jainil Jagtap, Ex Deputy Convenor, placed at Oracle/i,
    });
    const devarshCard = screen.getByRole('button', {
      name: /Devarsh Vasani, Ex Core Member, placed at Titan/i,
    });
    const parshvCard = screen.getByRole('button', {
      name: /Parshv Joshi, Ex Core Member, placed at Goldman Sachs/i,
    });
    const jashCard = screen.getByRole('button', {
      name: /Jash Shah, Alumni, placed at FactSet/i,
    });
    const aarushCard = screen.getByRole('button', {
      name: /Aarush Umale, Member: open profile/i,
    });

    for (const card of [siddharthCard, jainilCard, devarshCard, parshvCard, jashCard]) {
      expect(card).toHaveClass('member-badge--placed');
      expect(within(card).getByText('Industry Placed')).toBeInTheDocument();
    }
    expect(aarushCard).not.toHaveClass('member-badge--placed');

    expect(within(siddharthCard).getByText('Kornea')).toBeInTheDocument();
    expect(within(jainilCard).getByText('Oracle')).toBeInTheDocument();
    expect(within(devarshCard).getByText('Titan')).toBeInTheDocument();
    expect(within(parshvCard).getByText('Goldman Sachs')).toBeInTheDocument();
    expect(within(jashCard).getByText('FactSet')).toBeInTheDocument();

    const accents = [siddharthCard, jainilCard, devarshCard, parshvCard, jashCard].map((c) =>
      c.style.getPropertyValue('--accent')
    );
    expect(new Set(accents).size).toBe(5);

    // Search by company name narrows down the grid to the placed member
    const searchInput = screen.getByPlaceholderText('Search by name or role...');
    fireEvent.change(searchInput, { target: { value: 'FactSet' } });
    expect(screen.getByText('Jash Shah')).toBeInTheDocument();
    expect(screen.queryByText('Jainil Jagtap')).not.toBeInTheDocument();

    // Clicking the card opens its modal with placement company info
    fireEvent.click(
      screen.getByRole('button', {
        name: /Jash Shah, Alumni, placed at FactSet/i,
      })
    );
    expect(screen.getAllByText('FactSet').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole('button', { name: 'Close profile' })).toBeInTheDocument();
  });
});
