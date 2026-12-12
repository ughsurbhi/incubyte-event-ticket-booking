"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const client_1 = require("@prisma/client");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const app_1 = __importDefault(require("../../src/app"));
const prisma = new client_1.PrismaClient();
describe('POST /api/bookings', () => {
    let userToken;
    let userId;
    let eventId;
    beforeEach(async () => {
        await prisma.booking.deleteMany();
        await prisma.event.deleteMany();
        await prisma.user.deleteMany();
        const user = await prisma.user.create({
            data: {
                name: 'Test User',
                email: 'test@example.com',
                password: 'hashed-password-placeholder',
            },
        });
        userId = user.id;
        const event = await prisma.event.create({
            data: {
                eventCode: 'EVTBOOK01',
                name: 'Booking Test Event',
                venue: 'KIIT Convention Centre',
                category: 'Technology',
                dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                ticketPrice: 499,
                totalSeats: 100,
                availableSeats: 100,
            },
        });
        eventId = event.id;
        userToken = jsonwebtoken_1.default.sign({ userId, role: 'USER' }, process.env.JWT_SECRET || 'development-only-secret', { expiresIn: '1h' });
    });
    afterAll(async () => {
        await prisma.$disconnect();
    });
    it('should create a booking successfully', async () => {
        const response = await (0, supertest_1.default)(app_1.default)
            .post('/api/bookings')
            .set('Authorization', `Bearer ${userToken}`)
            .send({
            eventId,
            tickets: 2,
        });
        expect(response.status).toBe(201);
        expect(response.body.booking.tickets).toBe(2);
        expect(Number(response.body.booking.totalPrice)).toBe(998);
        expect(response.body.booking.status).toBe('CONFIRMED');
        const updatedEvent = await prisma.event.findUnique({
            where: { id: eventId },
        });
        expect(updatedEvent?.availableSeats).toBe(98);
    });
    it('should reject booking requests without authentication', async () => {
        const response = await (0, supertest_1.default)(app_1.default)
            .post('/api/bookings')
            .send({
            eventId,
            tickets: 2,
        });
        expect(response.status).toBe(401);
    });
    it('should reject bookings with zero or negative tickets', async () => {
        const response = await (0, supertest_1.default)(app_1.default)
            .post('/api/bookings')
            .set('Authorization', `Bearer ${userToken}`)
            .send({
            eventId,
            tickets: 0,
        });
        expect(response.status).toBe(400);
    });
    it('should reject bookings when requested tickets exceed available seats', async () => {
        const response = await (0, supertest_1.default)(app_1.default)
            .post('/api/bookings')
            .set('Authorization', `Bearer ${userToken}`)
            .send({
            eventId,
            tickets: 101,
        });
        expect(response.status).toBe(400);
    });
    it('should reject bookings for events that do not exist', async () => {
        const response = await (0, supertest_1.default)(app_1.default)
            .post('/api/bookings')
            .set('Authorization', `Bearer ${userToken}`)
            .send({
            eventId: 'non-existent-event-id',
            tickets: 2,
        });
        expect(response.status).toBe(404);
    });
    it('should reject bookings for past events', async () => {
        await prisma.event.update({
            where: { id: eventId },
            data: {
                dateTime: new Date('2025-01-01T10:00:00.000Z'),
            },
        });
        const response = await (0, supertest_1.default)(app_1.default)
            .post('/api/bookings')
            .set('Authorization', `Bearer ${userToken}`)
            .send({
            eventId,
            tickets: 2,
        });
        expect(response.status).toBe(400);
    });
    it('should not oversell seats when bookings happen concurrently', async () => {
        await prisma.event.update({
            where: { id: eventId },
            data: {
                totalSeats: 100,
                availableSeats: 5,
            },
        });
        const secondUser = await prisma.user.create({
            data: {
                name: 'Second User',
                email: 'second@example.com',
                password: 'hashed-password-placeholder',
            },
        });
        const secondUserToken = jsonwebtoken_1.default.sign({ userId: secondUser.id, role: 'USER' }, process.env.JWT_SECRET || 'development-only-secret', { expiresIn: '1h' });
        const [firstResponse, secondResponse] = await Promise.all([
            (0, supertest_1.default)(app_1.default)
                .post('/api/bookings')
                .set('Authorization', `Bearer ${userToken}`)
                .send({ eventId, tickets: 4 }),
            (0, supertest_1.default)(app_1.default)
                .post('/api/bookings')
                .set('Authorization', `Bearer ${secondUserToken}`)
                .send({ eventId, tickets: 4 }),
        ]);
        const successfulResponses = [
            firstResponse,
            secondResponse,
        ].filter(response => response.status === 201);
        const failedResponses = [
            firstResponse,
            secondResponse,
        ].filter(response => response.status === 400);
        expect(successfulResponses).toHaveLength(1);
        expect(failedResponses).toHaveLength(1);
        const updatedEvent = await prisma.event.findUnique({
            where: { id: eventId },
        });
        expect(updatedEvent?.availableSeats).toBe(1);
        const bookings = await prisma.booking.findMany({
            where: { eventId },
        });
        expect(bookings).toHaveLength(1);
    });
});
