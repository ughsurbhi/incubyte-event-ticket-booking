
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import app from '../../src/app';

const prisma = new PrismaClient();

describe('POST /api/events', () => {
  let adminToken: string;
  let userToken: string;

  const eventData = {
    eventCode: 'EVT001',
    name: 'Tech Conference 2026',
    venue: 'KIIT Convention Centre',
    category: 'Technology',
    dateTime: '2027-03-15T10:00:00.000Z',
    ticketPrice: 499,
    totalSeats: 100,
  };

  beforeAll(async () => {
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
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should create an event when requested by an admin', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(eventData);

    expect(response.status).toBe(201);
    expect(response.body.event.name).toBe(eventData.name);
    expect(response.body.event.availableSeats).toBe(100);
  });

  it('should reject requests without authentication', async () => {
    const response = await request(app)
      .post('/api/events')
      .send(eventData);

    expect(response.status).toBe(401);
  });

  it('should reject requests from regular users', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send(eventData);

    expect(response.status).toBe(403);
  });

  it('should reject duplicate event codes', async () => {
    await prisma.event.create({
      data: {
        ...eventData,
        availableSeats: eventData.totalSeats,
      },
    });

    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(eventData);

    expect(response.status).toBe(409);
  });

  it('should reject events with zero or negative seats', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        ...eventData,
        totalSeats: 0,
      });

    expect(response.status).toBe(400);
  });

  it('should reject events with invalid ticket prices', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        ...eventData,
        ticketPrice: -100,
      });

    expect(response.status).toBe(400);
  });
});
