
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminDashboard from './AdminDashboard';
import {
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  addSeats,
} from '../../services/event.service';
import type { Event } from '../../types/event';

vi.mock('../../services/event.service', () => ({
  getEvents: vi.fn(),
  createEvent: vi.fn(),
  updateEvent: vi.fn(),
  deleteEvent: vi.fn(),
  addSeats: vi.fn(),
}));

const mockGetEvents = vi.mocked(getEvents);
const mockCreateEvent = vi.mocked(createEvent);
const mockUpdateEvent = vi.mocked(updateEvent);
const mockDeleteEvent = vi.mocked(deleteEvent);
const mockAddSeats = vi.mocked(addSeats);

const eventFixture: Event = {
  id: 'event-1',
  eventCode: 'EVT001',
  name: 'Tech Conference',
  venue: 'Convention Centre',
  category: 'Technology',
  dateTime: new Date(Date.now() + 86400000 * 10).toISOString(),
  ticketPrice: '500',
  totalSeats: 100,
  availableSeats: 80,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const fillCreateForm = async (user: ReturnType<typeof userEvent.setup>) => {
  const fields: Record<string, string> = {
    eventCode: 'EVT002',
    name: 'Music Festival',
    venue: 'City Arena',
    category: 'Music',
    dateTime: '2027-01-15T18:00',
    ticketPrice: '750',
    totalSeats: '200',
  };

  for (const [name, value] of Object.entries(fields)) {
    const input = document.querySelector(
      `input[name="${name}"]`
    ) as HTMLInputElement;

    await user.type(input, value);
  }
};

describe('AdminDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetEvents.mockResolvedValue([eventFixture]);
  });

  it('should display the dashboard and existing events', async () => {
    render(<AdminDashboard />);

    expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
    //expect(screen.getByText('Create Event')).toBeInTheDocument();
    expect(
  screen.getByRole('heading', { name: 'Create Event' })
).toBeInTheDocument();

    expect(await screen.findByText('Tech Conference')).toBeInTheDocument();
    expect(screen.getByText('Code: EVT001')).toBeInTheDocument();
    expect(screen.getByText('Venue: Convention Centre')).toBeInTheDocument();
    expect(screen.getByText('Seats: 80 available / 100 total')).toBeInTheDocument();
  });

  it('should create an event successfully', async () => {
    const user = userEvent.setup();

    mockCreateEvent.mockResolvedValueOnce({} as Awaited<ReturnType<typeof createEvent>>);

    render(<AdminDashboard />);

    await fillCreateForm(user);
    await user.click(screen.getByRole('button', { name: 'Create Event' }));

    await waitFor(() => {
      expect(mockCreateEvent).toHaveBeenCalledWith({
        eventCode: 'EVT002',
        name: 'Music Festival',
        venue: 'City Arena',
        category: 'Music',
        dateTime: new Date('2027-01-15T18:00').toISOString(),
        ticketPrice: 750,
        totalSeats: 200,
      });
    });

    expect(await screen.findByText('Event created successfully!')).toBeInTheDocument();
    expect(mockGetEvents).toHaveBeenCalledTimes(2);
  });

  it('should display an error when event creation fails', async () => {
    const user = userEvent.setup();

    mockCreateEvent.mockRejectedValueOnce(new Error('Network error'));

    render(<AdminDashboard />);

    await fillCreateForm(user);
    await user.click(screen.getByRole('button', { name: 'Create Event' }));

    expect(
      await screen.findByText('Unable to create event.')
    ).toBeInTheDocument();
  });

  it('should update an existing event', async () => {
    const user = userEvent.setup();

    mockUpdateEvent.mockResolvedValueOnce(
      {} as Awaited<ReturnType<typeof updateEvent>>
    );

    render(<AdminDashboard />);

    const article = await screen.findByRole('article');
    await user.click(within(article).getByRole('button', { name: 'Edit Event' }));

    const nameInput = within(article).getByDisplayValue('Tech Conference');
    await user.clear(nameInput);
    await user.type(nameInput, 'Updated Conference');

    await user.click(within(article).getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
      expect(mockUpdateEvent).toHaveBeenCalledWith(
        'event-1',
        expect.objectContaining({
          name: 'Updated Conference',
          venue: 'Convention Centre',
          category: 'Technology',
          ticketPrice: 500,
        })
      );
    });

    expect(await screen.findByText('Event updated successfully!')).toBeInTheDocument();
  });

  it('should delete an event after confirmation', async () => {
    const user = userEvent.setup();

    mockDeleteEvent.mockResolvedValueOnce(
      {} as Awaited<ReturnType<typeof deleteEvent>>
    );

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(<AdminDashboard />);

    const article = await screen.findByRole('article');
    await user.click(within(article).getByRole('button', { name: 'Delete Event' }));

    expect(mockDeleteEvent).toHaveBeenCalledWith('event-1');
    expect(await screen.findByText('Event deleted successfully!')).toBeInTheDocument();
  });

  it('should not delete an event when confirmation is declined', async () => {
    const user = userEvent.setup();

    vi.spyOn(window, 'confirm').mockReturnValue(false);

    render(<AdminDashboard />);

    const article = await screen.findByRole('article');
    await user.click(within(article).getByRole('button', { name: 'Delete Event' }));

    expect(mockDeleteEvent).not.toHaveBeenCalled();
  });

  it('should add seats to an event', async () => {
    const user = userEvent.setup();

    mockAddSeats.mockResolvedValueOnce(
      {} as Awaited<ReturnType<typeof addSeats>>
    );

    render(<AdminDashboard />);

    await screen.findByText('Tech Conference');

    await user.type(
      screen.getByPlaceholderText('Number of seats'),
      '25'
    );

    await user.click(screen.getByRole('button', { name: 'Add' }));

    await waitFor(() => {
      expect(mockAddSeats).toHaveBeenCalledWith('event-1', 25);
    });

    expect(await screen.findByText('Seats added successfully!')).toBeInTheDocument();
  });

  it('should reject invalid seat quantities', async () => {
    const user = userEvent.setup();

    render(<AdminDashboard />);

    await screen.findByText('Tech Conference');

    await user.type(
      screen.getByPlaceholderText('Number of seats'),
      '0'
    );

    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(
      await screen.findByText('Enter a valid positive number of seats.')
    ).toBeInTheDocument();

    expect(mockAddSeats).not.toHaveBeenCalled();
  });

  it('should display an error when events cannot be loaded', async () => {
    mockGetEvents.mockRejectedValueOnce(new Error('Network error'));

    render(<AdminDashboard />);

    expect(
      await screen.findByText('Unable to load events.')
    ).toBeInTheDocument();
  });
});
