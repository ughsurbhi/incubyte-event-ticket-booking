
import api from './api';
import type {
  BookingResponse,
  MyBookingsResponse,
} from '../types/booking';

export const createBooking = async (eventId: string, tickets: number) => {
  const response = await api.post<BookingResponse>('/bookings', {
    eventId,
    tickets,
  });

  return response.data;
};

export const getMyBookings = async () => {
  const response = await api.get<MyBookingsResponse>('/bookings/my');
  return response.data.bookings;
};

export const cancelBooking = async (bookingId: string) => {
  const response = await api.patch<BookingResponse>(
    `/bookings/${bookingId}/cancel`
  );

  return response.data;
};
