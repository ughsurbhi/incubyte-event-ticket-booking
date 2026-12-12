"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const client_1 = require("@prisma/client");
const app_1 = __importDefault(require("../../src/app"));
const prisma = new client_1.PrismaClient();
describe('GET /api/events', () => {
    beforeEach(async () => {
        await prisma.booking.deleteMany();
        await prisma.event.deleteMany();
        await prisma.user.deleteMany();
        await prisma.event.createMany({
            data: [
                {
                    eventCode: 'EVT101',
                    name: 'Tech Conference',
                    venue: 'KIIT Convention Centre',
                    category: 'Technology',
                    dateTime: new Date('2027-03-15T10:00:00.000Z'),
                    ticketPrice: 499,
                    totalSeats: 100,
                    availableSeats: 100,
                },
                {
                    eventCode: 'EVT102',
                    name: 'Music Festival',
                    venue: 'Bhubaneswar Stadium',
                    category: 'Music',
                    dateTime: new Date('2027-04-20T18:00:00.000Z'),
                    ticketPrice: 999,
                    totalSeats: 200,
                    availableSeats: 150,
                },
                {
                    eventCode: 'EVT103',
                    name: 'Past Technology Event',
                    venue: 'KIIT Auditorium',
                    category: 'Technology',
                    dateTime: new Date('2025-01-01T10:00:00.000Z'),
                    ticketPrice: 299,
                    totalSeats: 50,
                    availableSeats: 50,
                },
            ],
        });
    });
    afterAll(async () => {
        await prisma.$disconnect();
    });
    it('should return only upcoming events', async () => {
        const response = await (0, supertest_1.default)(app_1.default).get('/api/events');
        expect(response.status).toBe(200);
        expect(response.body.events).toHaveLength(2);
        expect(response.body.events.some((event) => event.eventCode === 'EVT103')).toBe(false);
    });
    it('should search events by name', async () => {
        const response = await (0, supertest_1.default)(app_1.default)
            .get('/api/events')
            .query({ search: 'Tech' });
        expect(response.status).toBe(200);
        expect(response.body.events).toHaveLength(1);
        expect(response.body.events[0].name).toBe('Tech Conference');
    });
    it('should filter events by category', async () => {
        const response = await (0, supertest_1.default)(app_1.default)
            .get('/api/events')
            .query({ category: 'Music' });
        expect(response.status).toBe(200);
        expect(response.body.events).toHaveLength(1);
        expect(response.body.events[0].category).toBe('Music');
    });
    it('should return an empty array when no events match', async () => {
        const response = await (0, supertest_1.default)(app_1.default)
            .get('/api/events')
            .query({ search: 'Nonexistent Event' });
        expect(response.status).toBe(200);
        expect(response.body.events).toEqual([]);
    });
});
