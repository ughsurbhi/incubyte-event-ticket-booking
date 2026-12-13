
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import app from '../../src/app';

const prisma = new PrismaClient();

describe('DELETE /api/events/:id', () => {
  let adminToken: string;
  let userToken: string;
  let eventId: string;

  const eventData = {
    eventCode: 'EVT001',
    name: 'Tech Conference 2026',
    venue: 'KIIT Convention Centre',
    category: 'Technology',
    dateTime: new Date('2027-03-15T10:00:00.000Z'),
    ticketPrice: 499,
    totalSeats: 100,
    availableSeats: 100,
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
      data: eventData,
    });

    eventId = event.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should delete an event when requested by an admin', async () => {
    const response = await request(app)
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Event deleted successfully');

    const deletedEvent = await prisma.event.findUnique({
      where: { id: eventId },
    });

    expect(deletedEvent).toBeNull();
  });

  it('should reject requests without authentication', async () => {
    const response = await request(app)
      .delete(`/api/events/${eventId}`);

    expect(response.status).toBe(401);
  });

  it('should reject requests from regular users', async () => {
    const response = await request(app)
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(403);
  });

  it('should return 404 when the event does not exist', async () => {
    const response = await request(app)
      .delete('/api/events/non-existent-id')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(404);
  });

it('should prevent deletion of an event that has existing bookings', async () => {
  const user = await prisma.user.create({
    data: {
      name: 'Test User',
      email: 'testuser@example.com',
      password: 'hashedpassword123',
      role: 'USER',
    },
  });

  const booking = await prisma.booking.create({
    data: {
      userId: user.id,
      eventId,
      tickets: 2,
      totalPrice: 998,
    },
  });

  const response = await request(app)
    .delete(`/api/events/${eventId}`)
    .set('Authorization', `Bearer ${adminToken}`);

  expect(response.status).toBe(409);
  expect(response.body.message).toBe(
    'Cannot delete an event with existing bookings'
  );

  const event = await prisma.event.findUnique({
    where: { id: eventId },
  });

  const savedBooking = await prisma.booking.findUnique({
    where: { id: booking.id },
  });

  expect(event).not.toBeNull();
  expect(savedBooking).not.toBeNull();
});

});
