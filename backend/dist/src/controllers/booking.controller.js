"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createBookingController = void 0;
const booking_service_1 = require("../services/booking.service");
const createBookingController = async (req, res) => {
    try {
        const { eventId, tickets } = req.body;
        const authReq = req;
        if (typeof eventId !== 'string' ||
            !eventId.trim() ||
            typeof tickets !== 'number' ||
            !Number.isInteger(tickets) ||
            tickets <= 0) {
            return res.status(400).json({
                message: 'A valid event ID and positive ticket quantity are required',
            });
        }
        const booking = await (0, booking_service_1.createBooking)({
            userId: authReq.user.userId,
            eventId,
            tickets,
        });
        return res.status(201).json({
            message: 'Booking created successfully',
            booking,
        });
    }
    catch (error) {
        if (error instanceof booking_service_1.BookingError) {
            return res.status(error.statusCode).json({
                message: error.message,
            });
        }
        return res.status(500).json({
            message: 'Something went wrong',
        });
    }
};
exports.createBookingController = createBookingController;
