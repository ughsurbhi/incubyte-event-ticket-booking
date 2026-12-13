
import { Request, Response } from 'express';
import {
  createBooking,getMyBookings,cancelBooking,
  BookingError,
} from '../services/booking.service';
import { AuthRequest } from '../middleware/auth.middleware';

export const createBookingController = async (
  req: Request,
  res: Response
) => {
  try {
    const { eventId, tickets } = req.body;
    const authReq = req as AuthRequest;

    if (
      typeof eventId !== 'string' ||
      !eventId.trim() ||
      typeof tickets !== 'number' ||
      !Number.isInteger(tickets) ||
      tickets <= 0
    ) {
      return res.status(400).json({
        message: 'A valid event ID and positive ticket quantity are required',
      });
    }

    const booking = await createBooking({
      userId: authReq.user!.userId,
      eventId,
      tickets,
    });

    return res.status(201).json({
      message: 'Booking created successfully',
      booking,
    });
  } catch (error) {
    if (error instanceof BookingError) {
      return res.status(error.statusCode).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: 'Something went wrong',
    });
  }
};
// export const getMyBookings = async (userId: string) => {
//   return prisma.booking.findMany({
//     where: { userId },
//     include: {
//       event: true,
//     },
//     orderBy: {
//       bookedAt: 'desc',
//     },
//   });
// };

export const getMyBookingsController = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const bookings = await getMyBookings(authReq.user!.userId);

    return res.status(200).json({ bookings });
  } catch (error) {
    return res.status(500).json({ message: 'Something went wrong' });
  }
};

export const cancelBookingController = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;

    const booking = await cancelBooking(
      String(req.params.id),
      authReq.user!.userId
    );

    return res.status(200).json({
      message: 'Booking cancelled successfully',
      booking,
    });
  } catch (error) {
    if (error instanceof BookingError) {
      return res.status(error.statusCode).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: 'Something went wrong',
    });
  }
};
