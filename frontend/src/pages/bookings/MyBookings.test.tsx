
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MyBookings from './MyBookings';
import {
  getMyBookings,
  cancelBooking,
} from '../../services/booking.service';
import type { Booking } from '../../types/booking';

vi.mock('../../services/booking.service', () => ({
  getMyBookings: vi.fn(),
  cancelBooking: vi.fn(),
}));

const mockGetMyBookings = vi.mocked(getMyBookings);
const mockCancelBooking = vi.mocked(cancelBooking);

const futureDate = new Date(Date.now() + 86400000 * 10).toISOString();
const pastDate = new Date(Date.now() - 86400000 * 10).toISOString();

const createBooking = (
  overrides: Partial<Booking> = {}
): Booking => ({
  id: 'booking-1',
  userId: 'user-1',
eventId: 'event-1',
  tickets: 2,
  totalPrice: '1000',
  bookedAt: new Date().toISOString(),
  status: 'CONFIRMED',
  event: {
    id: 'event-1',
    eventCode: 'EVT001',
    name: 'Tech Conference',
    venue: 'Convention Centre',
    category: 'Technology',
    dateTime: futureDate,
    ticketPrice: '500',
    totalSeats: 100,
    availableSeats: 98,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  ...overrides,
});

describe('MyBookings', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetMyBookings.mockResolvedValue([]);
  });

  it('should show the loading state while bookings are being fetched', () => {
    mockGetMyBookings.mockReturnValue(new Promise(() => {}));

    render(<MyBookings />);

    expect(screen.getByText('Loading your bookings...')).toBeInTheDocument();
  });

  it('should display booking details', async () => {
    mockGetMyBookings.mockResolvedValueOnce([createBooking()]);

    render(<MyBookings />);

    expect(await screen.findByText('Tech Conference')).toBeInTheDocument();
    expect(screen.getByText('Technology')).toBeInTheDocument();
    expect(screen.getByText('Venue: Convention Centre')).toBeInTheDocument();
    expect(screen.getByText('Tickets: 2')).toBeInTheDocument();
    expect(screen.getByText('₹1000.00')).toBeInTheDocument();
    expect(screen.getByText('CONFIRMED')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel Booking' })).toBeInTheDocument();
  });

  it('should display an empty state when there are no bookings', async () => {
    mockGetMyBookings.mockResolvedValueOnce([]);

    render(<MyBookings />);

    expect(
      await screen.findByText("You haven't booked any events yet.")
    ).toBeInTheDocument();
  });

  it('should display an error when bookings cannot be loaded', async () => {
    mockGetMyBookings.mockRejectedValueOnce(new Error('Network error'));

    render(<MyBookings />);

    expect(
      await screen.findByText('Unable to load your bookings.')
    ).toBeInTheDocument();
  });

  it('should not cancel a booking when confirmation is declined', async () => {
    const user = userEvent.setup();
    mockGetMyBookings.mockResolvedValueOnce([createBooking()]);
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);

    render(<MyBookings />);

    await user.click(
      await screen.findByRole('button', { name: 'Cancel Booking' })
    );

    expect(confirmSpy).toHaveBeenCalledWith(
      'Are you sure you want to cancel this booking?'
    );
    expect(mockCancelBooking).not.toHaveBeenCalled();
  });

  it('should cancel a booking and refresh the booking list', async () => {
    const user = userEvent.setup();

    mockGetMyBookings
      .mockResolvedValueOnce([createBooking()])
      .mockResolvedValueOnce([
        createBooking({ status: 'CANCELLED' }),
      ]);

    // mockCancelBooking.mockResolvedValueOnce({
    //   message: 'Booking cancelled successfully.',
    // });
    mockCancelBooking.mockResolvedValueOnce({
  booking: createBooking({ status: 'CANCELLED' }),
  message: 'Booking cancelled successfully.',
});

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(<MyBookings />);

    await user.click(
      await screen.findByRole('button', { name: 'Cancel Booking' })
    );

    await waitFor(() => {
      expect(mockCancelBooking).toHaveBeenCalledWith('booking-1');
      expect(mockGetMyBookings).toHaveBeenCalledTimes(2);
    });

    expect(
      await screen.findByText('Booking cancelled successfully.')
    ).toBeInTheDocument();

    expect(screen.getByText('CANCELLED')).toBeInTheDocument();
    expect(
      screen.getByText('This booking has been cancelled.')
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Cancel Booking' })
    ).not.toBeInTheDocument();
  });

  it('should not show cancellation for an already cancelled booking', async () => {
    mockGetMyBookings.mockResolvedValueOnce([
      createBooking({ status: 'CANCELLED' }),
    ]);

    render(<MyBookings />);

    expect(await screen.findByText('CANCELLED')).toBeInTheDocument();
    expect(
      screen.getByText('This booking has been cancelled.')
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Cancel Booking' })
    ).not.toBeInTheDocument();
  });

  it('should not allow cancellation after the event has started', async () => {
    mockGetMyBookings.mockResolvedValueOnce([
      createBooking({
        event: {
          ...createBooking().event,
          dateTime: pastDate,
        },
      }),
    ]);

    render(<MyBookings />);

    expect(await screen.findByText('Tech Conference')).toBeInTheDocument();
    expect(
      screen.getByText('Cancellation is no longer available.')
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Cancel Booking' })
    ).not.toBeInTheDocument();
  });

  it('should display an error if cancellation fails', async () => {
    const user = userEvent.setup();

    mockGetMyBookings.mockResolvedValueOnce([createBooking()]);
    mockCancelBooking.mockRejectedValueOnce(new Error('Network error'));

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    render(<MyBookings />);

    await user.click(
      await screen.findByRole('button', { name: 'Cancel Booking' })
    );

    expect(
      await screen.findByText('Something went wrong.')
    ).toBeInTheDocument();
  });
});
