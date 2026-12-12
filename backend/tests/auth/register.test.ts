
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import app from '../../src/app';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

describe('POST /api/auth/register', () => {
  beforeAll(async () => {
    await prisma.$connect();
  });

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should register a new user successfully', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Surbhi',
        email: 'surbhi@example.com',
        password: 'Password123!'
      });

    expect(response.status).toBe(201);
    expect(response.body.user).toHaveProperty('id');
    expect(response.body.user.name).toBe('Surbhi');
    expect(response.body.user.email).toBe('surbhi@example.com');
    expect(response.body.user.role).toBe('USER');
    expect(response.body.user).not.toHaveProperty('password');
  });

  it('should hash the password before storing it', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Surbhi',
        email: 'surbhi@example.com',
        password: 'Password123!'
      });

    const user = await prisma.user.findUnique({
      where: { email: 'surbhi@example.com' }
    });

    expect(user).not.toBeNull();
    expect(user!.password).not.toBe('Password123!');

    const isPasswordValid = await bcrypt.compare(
      'Password123!',
      user!.password
    );

    expect(isPasswordValid).toBe(true);
  });

  it('should reject duplicate email addresses', async () => {
    const userData = {
      name: 'Surbhi',
      email: 'surbhi@example.com',
      password: 'Password123!'
    };

    await request(app).post('/api/auth/register').send(userData);

    const response = await request(app)
      .post('/api/auth/register')
      .send(userData);

    expect(response.status).toBe(409);
  });

  it('should reject invalid email addresses', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Surbhi',
        email: 'invalid-email',
        password: 'Password123!'
      });

    expect(response.status).toBe(400);
  });

  it('should reject passwords shorter than 8 characters', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Surbhi',
        email: 'surbhi@example.com',
        password: '12345'
      });

    expect(response.status).toBe(400);
  });
});
