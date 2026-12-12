"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createBooking = exports.BookingError = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
class BookingError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.name = 'BookingError';
    }
}
exports.BookingError = BookingError;
const createBooking = async (data) => {
    return prisma_1.default.$transaction(async (tx) => {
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
exports.createBooking = createBooking;
