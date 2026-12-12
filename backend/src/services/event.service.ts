
import prisma from '../config/prisma';

interface CreateEventInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  totalSeats: number;
}

export const createEvent = async (data: CreateEventInput) => {
  const event = await prisma.event.create({
    data: {
      eventCode: data.eventCode,
      name: data.name,
      venue: data.venue,
      category: data.category,
      dateTime: new Date(data.dateTime),
      ticketPrice: data.ticketPrice,
      totalSeats: data.totalSeats,
      availableSeats: data.totalSeats,
    },
  });

  return event;
};

export interface ListEventsFilters {
  search?: string;
  category?: string;
}

export const listEvents = async (filters: ListEventsFilters) => {
  const events = await prisma.event.findMany({
    where: {
      dateTime: {
        gt: new Date(),
      },
      ...(filters.search && {
        name: {
          contains: filters.search,
          mode: 'insensitive',
        },
      }),
      ...(filters.category && {
        category: {
          equals: filters.category,
          mode: 'insensitive',
        },
      }),
    },
    orderBy: {
      dateTime: 'asc',
    },
  });

  return events;
};
