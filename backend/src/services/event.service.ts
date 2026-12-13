import { Prisma } from '@prisma/client';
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

export interface UpdateEventInput {
  name?: string;
  venue?: string;
  category?: string;
  dateTime?: string;
  ticketPrice?: number;
}

export const updateEvent = async (
  eventId: string,
  data: UpdateEventInput
) => {
  const existingEvent = await prisma.event.findUnique({
    where: { id: eventId },
  });

  if (!existingEvent) {
    throw new Error('EVENT_NOT_FOUND');
  }

  return prisma.event.update({
    where: { id: eventId },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.venue !== undefined && { venue: data.venue }),
      ...(data.category !== undefined && { category: data.category }),
      ...(data.dateTime !== undefined && {
        dateTime: new Date(data.dateTime),
      }),
      ...(data.ticketPrice !== undefined && {
        ticketPrice: data.ticketPrice,
      }),
    },
  });
};

// export const deleteEvent = async (eventId: string) => {
//   const existingEvent = await prisma.event.findUnique({
//     where: { id: eventId },
//   });

//   if (!existingEvent) {
//     throw new Error('EVENT_NOT_FOUND');
//   }

//   await prisma.event.delete({
//     where: { id: eventId },
//   });

//   return existingEvent;
// };

export const deleteEvent = async (eventId: string) => {
  const existingEvent = await prisma.event.findUnique({
    where: { id: eventId },
  });

  if (!existingEvent) {
    throw new Error('EVENT_NOT_FOUND');
  }

  try {
    await prisma.event.delete({
      where: { id: eventId },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2003'
    ) {
      throw new Error('EVENT_HAS_BOOKINGS');
    }

    throw error;
  }

  return existingEvent;
};


export const addSeats = async (
  eventId: string,
  additionalSeats: number
) => {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
  });

  if (!event) {
    throw new Error('EVENT_NOT_FOUND');
  }

  return prisma.event.update({
    where: { id: eventId },
    data: {
      totalSeats: {
        increment: additionalSeats,
      },
      availableSeats: {
        increment: additionalSeats,
      },
    },
  });
};
