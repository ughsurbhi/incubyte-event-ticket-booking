"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listEventsController = exports.createEventController = void 0;
const event_service_1 = require("../services/event.service");
const client_1 = require("@prisma/client");
const event_service_2 = require("../services/event.service");
const createEventController = async (req, res) => {
    try {
        const { eventCode, name, venue, category, dateTime, ticketPrice, totalSeats, } = req.body;
        if (typeof eventCode !== 'string' || !eventCode.trim() ||
            typeof name !== 'string' || !name.trim() ||
            typeof venue !== 'string' || !venue.trim() ||
            typeof category !== 'string' || !category.trim() ||
            !dateTime ||
            ticketPrice === undefined ||
            totalSeats === undefined) {
            return res.status(400).json({
                message: 'All event fields are required',
            });
        }
        const parsedDate = new Date(dateTime);
        if (typeof dateTime !== 'string' ||
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate <= new Date()) {
            return res.status(400).json({
                message: 'Event date must be a valid future date',
            });
        }
        if (typeof totalSeats !== 'number' ||
            !Number.isInteger(totalSeats) ||
            totalSeats <= 0) {
            return res.status(400).json({
                message: 'Total seats must be a positive integer',
            });
        }
        if (typeof ticketPrice !== 'number' ||
            !Number.isFinite(ticketPrice) ||
            ticketPrice < 0) {
            return res.status(400).json({
                message: 'Ticket price must be a non-negative number',
            });
        }
        const event = await (0, event_service_2.createEvent)({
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
    }
    catch (error) {
        if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
            error.code === 'P2002') {
            return res.status(409).json({
                message: 'Event code already exists',
            });
        }
        return res.status(500).json({
            message: 'Something went wrong',
        });
    }
};
exports.createEventController = createEventController;
const listEventsController = async (req, res) => {
    try {
        const search = typeof req.query.search === 'string'
            ? req.query.search.trim()
            : undefined;
        const category = typeof req.query.category === 'string'
            ? req.query.category.trim()
            : undefined;
        const events = await (0, event_service_1.listEvents)({
            search,
            category,
        });
        return res.status(200).json({
            events,
        });
    }
    catch (error) {
        return res.status(500).json({
            message: 'Something went wrong',
        });
    }
};
exports.listEventsController = listEventsController;
