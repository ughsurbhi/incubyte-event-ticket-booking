"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listEvents = exports.createEvent = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const createEvent = async (data) => {
    const event = await prisma_1.default.event.create({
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
exports.createEvent = createEvent;
const listEvents = async (filters) => {
    const events = await prisma_1.default.event.findMany({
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
exports.listEvents = listEvents;
