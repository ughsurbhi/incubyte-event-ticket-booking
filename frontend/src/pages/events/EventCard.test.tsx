
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import EventCard from './EventCard';
import { createBooking } from '../../services/booking.service';
import type { Event } from '../../types/event';

vi.mock('../../services/booking.service', () => ({
  createBooking: vi.fn(),
}));

const mockEvent: Event = {
  id: 'event-123',
  eventCode: 'EVT001',
  name: 'Tech Conference 2026',
  venue: 'Bangalore',
  category: 'Technology',
  dateTime: '2026-12-20T10:00:00.000Z',
  ticketPrice: '500',
  totalSeats: 100,
  availableSeats: 50,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

describe('EventCard', () => {
  const mockOnBookingSuccess = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should display event details and ticket price', () => {
    render(
      <EventCard
        event={mockEvent}
        onBookingSuccess={mockOnBookingSuccess}
      />
    );

    expect(screen.getByText('Tech Conference 2026')).toBeInTheDocument();
    expect(screen.getByText('Technology')).toBeInTheDocument();
    expect(screen.getByText('Venue: Bangalore')).toBeInTheDocument();
    expect(screen.getByText('₹500.00')).toBeInTheDocument();
    expect(screen.getByText('Available seats: 50')).toBeInTheDocument();
  });

  it('should calculate total price based on ticket quantity', () => {
    render(
      <EventCard
        event={mockEvent}
        onBookingSuccess={mockOnBookingSuccess}
      />
    );

    const quantityInput = screen.getByLabelText('Number of tickets');

    fireEvent.change(quantityInput, { target: { value: '3' } });

    expect(screen.getByText('Total: ₹1500.00')).toBeInTheDocument();
  });

  it('should disable booking when quantity exceeds available seats', () => {
    render(
      <EventCard
        event={mockEvent}
        onBookingSuccess={mockOnBookingSuccess}
      />
    );

    fireEvent.change(screen.getByLabelText('Number of tickets'), {
      target: { value: '51' },
    });

    expect(
      screen.getByRole('button', { name: 'Book Tickets' })
    ).toBeDisabled();
  });

  it('should book tickets successfully', async () => {
    vi.mocked(createBooking).mockResolvedValue({
      message: 'Booking successful',
    } as Awaited<ReturnType<typeof createBooking>>);

    render(
      <EventCard
        event={mockEvent}
        onBookingSuccess={mockOnBookingSuccess}
      />
    );

    fireEvent.change(screen.getByLabelText('Number of tickets'), {
      target: { value: '2' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Book Tickets' }));

    await waitFor(() => {
      expect(createBooking).toHaveBeenCalledWith('event-123', 2);
      expect(screen.getByText('Booking successful')).toBeInTheDocument();
      expect(mockOnBookingSuccess).toHaveBeenCalledOnce();
    });

    expect(screen.getByLabelText('Number of tickets')).toHaveValue(1);
  });

  it('should display an error when booking fails', async () => {
    vi.mocked(createBooking).mockRejectedValue(
      new Error('Network error')
    );

    render(
      <EventCard
        event={mockEvent}
        onBookingSuccess={mockOnBookingSuccess}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Book Tickets' }));

    await waitFor(() => {
      expect(
        screen.getByText('Something went wrong. Please try again.')
      ).toBeInTheDocument();
    });

    expect(mockOnBookingSuccess).not.toHaveBeenCalled();
  });

  it('should hide booking controls when event is sold out', () => {
    render(
      <EventCard
        event={{ ...mockEvent, availableSeats: 0 }}
        onBookingSuccess={mockOnBookingSuccess}
      />
    );

    expect(screen.getByText('Sold out')).toBeInTheDocument();
    expect(screen.queryByLabelText('Number of tickets')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Book Tickets' })).not.toBeInTheDocument();
  });
});
