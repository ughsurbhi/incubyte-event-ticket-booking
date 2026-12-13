
import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/config/prisma';
import bcrypt from 'bcrypt';

describe('PATCH /api/bookings/:id/cancel', () => {
  let userToken: string;
  let anotherUserToken: string;
  let userId: string;
  let anotherUserId: string;
  let eventId: string;
  let bookingId: string;
  let anotherBookingId: string;

  beforeAll(async () => {
    const password = await bcrypt.hash('password123', 10);

    const user = await prisma.user.create({
      data: {
        name: 'Cancellation User',
        email: 'cancel-user@test.com',
        password,
      },
    });

    const anotherUser = await prisma.user.create({
      data: {
        name: 'Another Cancellation User',
        email: 'another-cancel-user@test.com',
        password,
      },
    });

    userId = user.id;
    anotherUserId = anotherUser.id;

    const event = await prisma.event.create({
      data: {
        eventCode: 'CANCEL-001',
        name: 'Cancellation Test Event',
        venue: 'Test Venue',
        category: 'Music',
        dateTime: new Date('2027-03-15T18:00:00Z'),
        ticketPrice: 500,
        totalSeats: 100,
        availableSeats: 90,
      },
    });

    eventId = event.id;

    const booking = await prisma.booking.create({
      data: {
        userId: user.id,
        eventId: event.id,
        tickets: 5,
        totalPrice: 2500,
      },
    });

    bookingId = booking.id;

    const anotherBooking = await prisma.booking.create({
      data: {
        userId: anotherUser.id,
        eventId: event.id,
        tickets: 5,
        totalPrice: 2500,
      },
    });

    anotherBookingId = anotherBooking.id;

    const userLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'cancel-user@test.com', password: 'password123' });

    const anotherUserLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'another-cancel-user@test.com', password: 'password123' });

    userToken = userLogin.body.token;
    anotherUserToken = anotherUserLogin.body.token;
  });

  afterAll(async () => {
    await prisma.booking.deleteMany({ where: { eventId } });
    await prisma.event.deleteMany({ where: { eventCode: 'CANCEL-001' } });
    await prisma.user.deleteMany({
      where: {
        email: {
          in: ['cancel-user@test.com', 'another-cancel-user@test.com'],
        },
      },
    });
    await prisma.$disconnect();
  });

  it('should require authentication', async () => {
    const response = await request(app)
      .patch(`/api/bookings/${bookingId}/cancel`);

    expect(response.status).toBe(401);
  });

  it('should allow a user to cancel their own booking', async () => {
    const response = await request(app)
      .patch(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.booking.status).toBe('CANCELLED');
  });

  it('should restore the cancelled tickets to available seats', async () => {
    const event = await prisma.event.findUnique({ where: { id: eventId } });

    expect(event?.availableSeats).toBe(95);
  });

  it('should not allow a user to cancel another user booking', async () => {
    const response = await request(app)
      .patch(`/api/bookings/${anotherBookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(404);
  });

  it('should not allow a booking to be cancelled twice', async () => {
    const response = await request(app)
      .patch(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(400);
  });
  it('should restore seats only once when two cancellation requests happen simultaneously', async () => {
  // Create a separate booking for this concurrency test.
  const booking = await prisma.booking.create({
    data: {
      userId,
      eventId,
      tickets: 2,
      totalPrice: 1000,
    },
  });

  // Keep the event's available-seat count consistent with this booking.
  await prisma.event.update({
    where: { id: eventId },
    data: {
      availableSeats: {
        decrement: 2,
      },
    },
  });

  const [firstResponse, secondResponse] = await Promise.all([
    request(app)
      .patch(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`),

    request(app)
      .patch(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`),
  ]);

  const statuses = [
    firstResponse.status,
    secondResponse.status,
  ].sort();

  // Exactly one request should succeed.
  expect(statuses).toEqual([200, 400]);

  // The booking must be cancelled.
  const updatedBooking = await prisma.booking.findUnique({
    where: { id: booking.id },
  });

  expect(updatedBooking?.status).toBe('CANCELLED');

  // Seats must be restored exactly once.
  const updatedEvent = await prisma.event.findUnique({
    where: { id: eventId },
  });

  expect(updatedEvent?.availableSeats).toBe(95);
});
});
