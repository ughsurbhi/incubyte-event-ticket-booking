
import type { Event } from './event';

export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

export interface Booking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: string;
  bookedAt: string;
  status: BookingStatus;
  event: Event;
}

export interface BookingResponse {
  message: string;
  booking: Booking;
}

export interface MyBookingsResponse {
  bookings: Booking[];
}
