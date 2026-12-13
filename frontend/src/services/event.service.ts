
import api from './api';
import type { Event, EventsResponse } from '../types/event';

export interface EventFilters {
  search?: string;
  category?: string;
}

export interface CreateEventInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  totalSeats: number;
}

export type UpdateEventInput = Partial<
  Pick<Event, 'name' | 'venue' | 'category' | 'dateTime'>
> & {
  ticketPrice?: number;
};

export const getEvents = async (filters: EventFilters = {}) => {
  const response = await api.get<EventsResponse>('/events', {
    params: filters,
  });

  return response.data.events;
};

export const createEvent = async (data: CreateEventInput) => {
  const response = await api.post<{ message: string; event: Event }>(
    '/events',
    data
  );

  return response.data.event;
};

export const updateEvent = async (
  eventId: string,
  data: UpdateEventInput
) => {
  const response = await api.put<{ message: string; event: Event }>(
    `/events/${eventId}`,
    data
  );

  return response.data.event;
};

export const deleteEvent = async (eventId: string) => {
  const response = await api.delete<{ message: string }>(
    `/events/${eventId}`
  );

  return response.data;
};

export const addSeats = async (
  eventId: string,
  additionalSeats: number
) => {
  const response = await api.patch<{ message: string; event: Event }>(
    `/events/${eventId}/seats`,
    { additionalSeats }
  );

  return response.data.event;
};
