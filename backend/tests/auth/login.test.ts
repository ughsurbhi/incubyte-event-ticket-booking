
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import app from '../../src/app';

const prisma = new PrismaClient();

describe('POST /api/auth/login', () => {
  const password = 'Password123!';

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.user.deleteMany();

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        name: 'Surbhi',
        email: 'surbhi@example.com',
        password: hashedPassword,
      },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should log in successfully with valid credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'surbhi@example.com',
        password,
      });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeDefined();
    expect(response.body.user.email).toBe('surbhi@example.com');
    expect(response.body.user).not.toHaveProperty('password');
  });

  it('should reject an unregistered email', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'unknown@example.com',
        password,
      });

    expect(response.status).toBe(401);
  });

  it('should reject an incorrect password', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'surbhi@example.com',
        password: 'WrongPassword123!',
      });

    expect(response.status).toBe(401);
  });

  it('should reject missing credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'surbhi@example.com',
      });

    expect(response.status).toBe(400);
  });
});
