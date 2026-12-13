
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import app from '../../src/app';

const prisma = new PrismaClient();

describe('PUT /api/events/:id', () => {
  let adminToken: string;
  let userToken: string;
  let eventId: string;

  const eventData = {
    eventCode: 'EVT001',
    name: 'Tech Conference 2026',
    venue: 'KIIT Convention Centre',
    category: 'Technology',
    dateTime: '2027-03-15T10:00:00.000Z',
    ticketPrice: 499,
    totalSeats: 100,
  };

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
        ...eventData,
        dateTime: new Date(eventData.dateTime),
        availableSeats: eventData.totalSeats,
      },
    });

    eventId = event.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should update event details when requested by an admin', async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Updated Tech Conference',
        venue: 'New Convention Centre',
        category: 'Technology',
        dateTime: '2027-04-15T10:00:00.000Z',
        ticketPrice: 599,
      });

    expect(response.status).toBe(200);
    expect(response.body.event.name).toBe('Updated Tech Conference');
    expect(response.body.event.venue).toBe('New Convention Centre');
    expect(Number(response.body.event.ticketPrice)).toBe(599);
  });

  it('should preserve seat counts when updating event details', async () => {
    await prisma.event.update({
      where: { id: eventId },
      data: { availableSeats: 70 },
    });

    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Updated Tech Conference' });

    expect(response.status).toBe(200);
    expect(response.body.event.totalSeats).toBe(100);
    expect(response.body.event.availableSeats).toBe(70);
  });

  it('should reject requests without authentication', async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .send({ name: 'Updated Tech Conference' });

    expect(response.status).toBe(401);
  });

  it('should reject requests from regular users', async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Updated Tech Conference' });

    expect(response.status).toBe(403);
  });

  it('should return 404 when the event does not exist', async () => {
    const response = await request(app)
      .put('/api/events/non-existent-id')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Updated Tech Conference' });

    expect(response.status).toBe(404);
  });

  it('should reject an invalid ticket price', async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ticketPrice: -100 });

    expect(response.status).toBe(400);
  });
});
