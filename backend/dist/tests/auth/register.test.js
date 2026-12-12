"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const client_1 = require("@prisma/client");
const app_1 = __importDefault(require("../../src/app"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma = new client_1.PrismaClient();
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
        const response = await (0, supertest_1.default)(app_1.default)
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
        await (0, supertest_1.default)(app_1.default)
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
        expect(user.password).not.toBe('Password123!');
        const isPasswordValid = await bcrypt_1.default.compare('Password123!', user.password);
        expect(isPasswordValid).toBe(true);
    });
    it('should reject duplicate email addresses', async () => {
        const userData = {
            name: 'Surbhi',
            email: 'surbhi@example.com',
            password: 'Password123!'
        };
        await (0, supertest_1.default)(app_1.default).post('/api/auth/register').send(userData);
        const response = await (0, supertest_1.default)(app_1.default)
            .post('/api/auth/register')
            .send(userData);
        expect(response.status).toBe(409);
    });
    it('should reject invalid email addresses', async () => {
        const response = await (0, supertest_1.default)(app_1.default)
            .post('/api/auth/register')
            .send({
            name: 'Surbhi',
            email: 'invalid-email',
            password: 'Password123!'
        });
        expect(response.status).toBe(400);
    });
    it('should reject passwords shorter than 8 characters', async () => {
        const response = await (0, supertest_1.default)(app_1.default)
            .post('/api/auth/register')
            .send({
            name: 'Surbhi',
            email: 'surbhi@example.com',
            password: '12345'
        });
        expect(response.status).toBe(400);
    });
});
