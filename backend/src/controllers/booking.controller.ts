
import { Request, Response } from 'express';
import {
  createBooking,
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
