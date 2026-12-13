
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Events from './Events';
import { getEvents } from '../../services/event.service';
import type { Event } from '../../types/event';

vi.mock('../../services/event.service', () => ({
  getEvents: vi.fn(),
}));

vi.mock('./EventCard', () => ({
  default: ({ event }: { event: Event }) => (
    <div>{event.name}</div>
  ),
}));

const mockEvents: Event[] = [
  {
    id: '1',
    eventCode: 'EVT001',
    name: 'Tech Conference',
    venue: 'Bangalore',
    category: 'Technology',
    dateTime: '2026-12-20T10:00:00.000Z',
    ticketPrice: '500',
    totalSeats: 100,
    availableSeats: 50,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: '2',
    eventCode: 'EVT002',
    name: 'Music Festival',
    venue: 'Mumbai',
    category: 'Music',
    dateTime: '2026-12-25T10:00:00.000Z',
    ticketPrice: '800',
    totalSeats: 200,
    availableSeats: 100,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

describe('Events', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should display loading state initially', () => {
    vi.mocked(getEvents).mockReturnValue(new Promise(() => {}));

    render(<Events />);

    expect(screen.getByText('Loading events...')).toBeInTheDocument();
  });

  it('should fetch and display events', async () => {
    vi.mocked(getEvents).mockResolvedValue(mockEvents);

    render(<Events />);

    expect(await screen.findByText('Tech Conference')).toBeInTheDocument();
    expect(screen.getByText('Music Festival')).toBeInTheDocument();
    expect(getEvents).toHaveBeenCalledWith({});
  });

  it('should filter events by search text', async () => {
    vi.mocked(getEvents).mockResolvedValue(mockEvents);

    render(<Events />);

    await screen.findByText('Tech Conference');

    fireEvent.change(screen.getByPlaceholderText('Search events by name...'), {
      target: { value: 'Tech' },
    });

    await waitFor(() => {
      expect(getEvents).toHaveBeenLastCalledWith({ search: 'Tech' });
    });
  });

  it('should filter events by category', async () => {
    vi.mocked(getEvents).mockResolvedValue(mockEvents);

    render(<Events />);

    await screen.findByText('Tech Conference');

    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: 'Music' },
    });

    await waitFor(() => {
      expect(getEvents).toHaveBeenLastCalledWith({ category: 'Music' });
    });
  });

  it('should display empty state when no events are found', async () => {
    vi.mocked(getEvents).mockResolvedValue([]);

    render(<Events />);

    expect(await screen.findByText('No events found.')).toBeInTheDocument();
  });

  it('should display an error when fetching events fails', async () => {
    vi.mocked(getEvents).mockRejectedValue(new Error('Network error'));

    render(<Events />);

    expect(
      await screen.findByText('Unable to load events. Please try again.')
    ).toBeInTheDocument();
  });
});
