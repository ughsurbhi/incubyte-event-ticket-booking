
import { Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import {
  createEvent,
  listEvents,
  updateEvent,
  deleteEvent,
  addSeats,
} from '../services/event.service';

export const createEventController = async (
  req: Request,
  res: Response
) => {
  try {
    const {
      eventCode,
      name,
      venue,
      category,
      dateTime,
      ticketPrice,
      totalSeats,
    } = req.body;

    if (
      typeof eventCode !== 'string' || !eventCode.trim() ||
      typeof name !== 'string' || !name.trim() ||
      typeof venue !== 'string' || !venue.trim() ||
      typeof category !== 'string' || !category.trim() ||
      !dateTime ||
      ticketPrice === undefined ||
      totalSeats === undefined
    ) {
      return res.status(400).json({
        message: 'All event fields are required',
      });
    }

    const parsedDate = new Date(dateTime);

    if (
      typeof dateTime !== 'string' ||
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate <= new Date()
    ) {
      return res.status(400).json({
        message: 'Event date must be a valid future date',
      });
    }

    if (
      typeof totalSeats !== 'number' ||
      !Number.isInteger(totalSeats) ||
      totalSeats <= 0
    ) {
      return res.status(400).json({
        message: 'Total seats must be a positive integer',
      });
    }

    if (
      typeof ticketPrice !== 'number' ||
      !Number.isFinite(ticketPrice) ||
      ticketPrice < 0
    ) {
      return res.status(400).json({
        message: 'Ticket price must be a non-negative number',
      });
    }

    const event = await createEvent({
      eventCode: eventCode.trim(),
      name: name.trim(),
      venue: venue.trim(),
      category: category.trim(),
      dateTime,
      ticketPrice,
      totalSeats,
    });

    return res.status(201).json({
      message: 'Event created successfully',
      event,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      return res.status(409).json({
        message: 'Event code already exists',
      });
    }

    return res.status(500).json({
      message: 'Something went wrong',
    });
  }
};

export const listEventsController = async (
  req: Request,
  res: Response
) => {
  try {
    const search =
      typeof req.query.search === 'string'
        ? req.query.search.trim()
        : undefined;

    const category =
      typeof req.query.category === 'string'
        ? req.query.category.trim()
        : undefined;

    const events = await listEvents({
      search,
      category,
    });

    return res.status(200).json({
      events,
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Something went wrong',
    });
  }
};

export const updateEventController = async (
  req: Request,
  res: Response
) => {
  try {
    const { name, venue, category, dateTime, ticketPrice } = req.body;

    const allowedFields = [
      'name',
      'venue',
      'category',
      'dateTime',
      'ticketPrice',
    ];

    if (
      !req.body ||
      Object.keys(req.body).length === 0 ||
      Object.keys(req.body).some(
        (key) => !allowedFields.includes(key)
      )
    ) {
      return res.status(400).json({
        message: 'Provide valid event fields to update',
      });
    }

    for (const value of [name, venue, category]) {
      if (
        value !== undefined &&
        (typeof value !== 'string' || !value.trim())
      ) {
        return res.status(400).json({
          message: 'Text fields cannot be empty',
        });
      }
    }

    if (dateTime !== undefined) {
      if (typeof dateTime !== 'string') {
        return res.status(400).json({
          message: 'Event date must be a valid future date',
        });
      }

      const parsedDate = new Date(dateTime);

      if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate <= new Date()
      ) {
        return res.status(400).json({
          message: 'Event date must be a valid future date',
        });
      }
    }

    if (
      ticketPrice !== undefined &&
      (
        typeof ticketPrice !== 'number' ||
        !Number.isFinite(ticketPrice) ||
        ticketPrice < 0
      )
    ) {
      return res.status(400).json({
        message: 'Ticket price must be a non-negative number',
      });
    }

    const eventId = req.params.id;

    if (typeof eventId !== 'string') {
      return res.status(400).json({
        message: 'Invalid event ID',
      });
    }

    const event = await updateEvent(eventId, {
      name: name?.trim(),
      venue: venue?.trim(),
      category: category?.trim(),
      dateTime,
      ticketPrice,
    });

    return res.status(200).json({
      message: 'Event updated successfully',
      event,
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'EVENT_NOT_FOUND') {
      return res.status(404).json({
        message: 'Event not found',
      });
    }

    return res.status(500).json({
      message: 'Something went wrong',
    });
  }
};

// export const deleteEventController = async (
//   req: Request,
//   res: Response
// ) => {
//   try {
//     const eventId = req.params.id;

//     if (typeof eventId !== 'string') {
//       return res.status(400).json({
//         message: 'Invalid event ID',
//       });
//     }

//     await deleteEvent(eventId);

//     return res.status(200).json({
//       message: 'Event deleted successfully',
//     });
//   } catch (error) {
//     if (error instanceof Error && error.message === 'EVENT_NOT_FOUND') {
//       return res.status(404).json({
//         message: 'Event not found',
//       });
//     }

//     return res.status(500).json({
//       message: 'Something went wrong',
//     });
//   }
// };

export const deleteEventController = async (
  req: Request,
  res: Response
) => {
  try {
    const eventId = req.params.id;

    if (typeof eventId !== 'string') {
      return res.status(400).json({
        message: 'Invalid event ID',
      });
    }

    await deleteEvent(eventId);

    return res.status(200).json({
      message: 'Event deleted successfully',
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'EVENT_NOT_FOUND') {
      return res.status(404).json({
        message: 'Event not found',
      });
    }

    if (error instanceof Error && error.message === 'EVENT_HAS_BOOKINGS') {
      return res.status(409).json({
        message: 'Cannot delete an event with existing bookings',
      });
    }

    return res.status(500).json({
      message: 'Something went wrong',
    });
  }
};


export const addSeatsController = async (
  req: Request,
  res: Response
) => {
  try {
    const { additionalSeats } = req.body;

    if (
      typeof additionalSeats !== 'number' ||
      !Number.isInteger(additionalSeats) ||
      additionalSeats <= 0
    ) {
      return res.status(400).json({
        message: 'Additional seats must be a positive integer',
      });
    }

    const eventId = req.params.id;

    if (typeof eventId !== 'string') {
      return res.status(400).json({
        message: 'Invalid event ID',
      });
    }

    const event = await addSeats(eventId, additionalSeats);

    return res.status(200).json({
      message: 'Seats added successfully',
      event,
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'EVENT_NOT_FOUND') {
      return res.status(404).json({
        message: 'Event not found',
      });
    }
    return res.status(500).json({
      message: 'Something went wrong',
    });
  }
};
