
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import app from '../../src/app';

const prisma = new PrismaClient();

describe('PATCH /api/events/:id/seats', () => {
  let adminToken: string;
  let userToken: string;
  let eventId: string;

  beforeAll(() => {
    const secret = process.env.JWT_SECRET || 'development-only-secret';

    adminToken = jwt.sign(
      { userId: 'admin-1', role: 'ADMIN' },
      secret,
      { expiresIn: '1h' }
    );

    userToken = jwt.sign(
      { userId: 'user-1', role: 'USER' },
      secret,
      { expiresIn: '1h' }
    );
  });

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const event = await prisma.event.create({
      data: {
        eventCode: 'EVT001',
        name: 'Tech Conference 2026',
        venue: 'KIIT Convention Centre',
        category: 'Technology',
        dateTime: new Date('2027-03-15T10:00:00.000Z'),
        ticketPrice: 499,
        totalSeats: 100,
        availableSeats: 70,
      },
    });

    eventId = event.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should add seats when requested by an admin', async () => {
    const response = await request(app)
      .patch(`/api/events/${eventId}/seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ additionalSeats: 50 });

    expect(response.status).toBe(200);
    expect(response.body.event.totalSeats).toBe(150);
    expect(response.body.event.availableSeats).toBe(120);
  });

  it('should reject requests without authentication', async () => {
    const response = await request(app)
      .patch(`/api/events/${eventId}/seats`)
      .send({ additionalSeats: 50 });

    expect(response.status).toBe(401);
  });

  it('should reject requests from regular users', async () => {
    const response = await request(app)
      .patch(`/api/events/${eventId}/seats`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ additionalSeats: 50 });

    expect(response.status).toBe(403);
  });

  it('should reject zero or negative additional seats', async () => {
    for (const additionalSeats of [0, -10]) {
      const response = await request(app)
        .patch(`/api/events/${eventId}/seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ additionalSeats });

      expect(response.status).toBe(400);
    }
  });

  it('should reject non-integer additional seats', async () => {
    const response = await request(app)
      .patch(`/api/events/${eventId}/seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ additionalSeats: 2.5 });

    expect(response.status).toBe(400);
  });

  it('should return 404 when the event does not exist', async () => {
    const response = await request(app)
      .patch('/api/events/non-existent-id/seats')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ additionalSeats: 50 });

    expect(response.status).toBe(404);
  });
});
