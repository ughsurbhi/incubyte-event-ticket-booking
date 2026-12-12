
import prisma from '../config/prisma';

export class BookingError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = 'BookingError';
  }
}

interface CreateBookingInput {
  userId: string;
  eventId: string;
  tickets: number;
}

export const createBooking = async (data: CreateBookingInput) => {
  return prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({
      where: { id: data.eventId },
    });

    if (!event) {
      throw new BookingError('Event not found', 404);
    }

    if (event.dateTime <= new Date()) {
      throw new BookingError('Cannot book a past event', 400);
    }

    // Atomically reserve seats only if enough are still available.
    const seatUpdate = await tx.event.updateMany({
      where: {
        id: data.eventId,
        dateTime: { gt: new Date() },
        availableSeats: { gte: data.tickets },
      },
      data: {
        availableSeats: {
          decrement: data.tickets,
        },
      },
    });

    if (seatUpdate.count === 0) {
      throw new BookingError('Not enough seats available', 400);
    }

    const totalPrice = event.ticketPrice.mul(data.tickets);

    const booking = await tx.booking.create({
      data: {
        userId: data.userId,
        eventId: data.eventId,
        tickets: data.tickets,
        totalPrice,
      },
    });

    return booking;
  });
};


export const getMyBookings = async (userId: string) => {
  return prisma.booking.findMany({
    where: { userId },
    include: {
      event: true,
    },
    orderBy: {
      bookedAt: 'desc',
    },
  });
};
