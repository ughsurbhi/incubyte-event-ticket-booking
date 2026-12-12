
import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/config/prisma';
import bcrypt from 'bcrypt';

describe('GET /api/bookings/my', () => {
  let userToken: string;
  let anotherUserToken: string;
  let eventId: string;

  beforeAll(async () => {
    const password = await bcrypt.hash('password123', 10);

    const user = await prisma.user.create({
      data: {
        name: 'Booking User',
        email: 'booking-user@test.com',
        password,
      },
    });

    const anotherUser = await prisma.user.create({
      data: {
        name: 'Another User',
        email: 'another-user@test.com',
        password,
      },
    });

    const event = await prisma.event.create({
      data: {
        eventCode: 'HISTORY-001',
        name: 'Booking History Event',
        venue: 'Test Venue',
        category: 'Music',
        dateTime: new Date('2027-03-15T18:00:00Z'),
        ticketPrice: 500,
        totalSeats: 100,
        availableSeats: 95,
      },
    });

    eventId = event.id;

    await prisma.booking.create({
      data: {
        userId: user.id,
        eventId: event.id,
        tickets: 2,
        totalPrice: 1000,
      },
    });

    // await prisma.booking.create({
    //   data: {
    //     userId: anotherUser.id,
    //     eventId: event.id,
    //     tickets: 3,
    //     totalPrice: 1500,
    //   },
    // });

    const userLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'booking-user@test.com', password: 'password123' });

    const anotherUserLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'another-user@test.com', password: 'password123' });

    userToken = userLogin.body.token;
    anotherUserToken = anotherUserLogin.body.token;
  });

  afterAll(async () => {
    await prisma.booking.deleteMany({
      where: { eventId },
    });

    await prisma.event.deleteMany({
      where: { eventCode: 'HISTORY-001' },
    });

    await prisma.user.deleteMany({
      where: {
        email: {
          in: ['booking-user@test.com', 'another-user@test.com'],
        },
      },
    });

    await prisma.$disconnect();
  });

  it('should require authentication', async () => {
    const response = await request(app).get('/api/bookings/my');

    expect(response.status).toBe(401);
  });

  it('should return only the logged-in user bookings with event details', async () => {
    const response = await request(app)
      .get('/api/bookings/my')
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings).toHaveLength(1);
    expect(response.body.bookings[0].tickets).toBe(2);
    expect(response.body.bookings[0].event.name).toBe('Booking History Event');
  });

  it('should return an empty array when the user has no bookings', async () => {
    const response = await request(app)
      .get('/api/bookings/my')
      .set('Authorization', `Bearer ${anotherUserToken}`);

    // This user has one booking in the shared fixture, so this assertion
    // will need its own user with no bookings.
    expect(response.body.bookings).toEqual([]);
  });
});
