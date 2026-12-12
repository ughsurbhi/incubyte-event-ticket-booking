"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const client_1 = require("@prisma/client");
const bcrypt_1 = __importDefault(require("bcrypt"));
const app_1 = __importDefault(require("../../src/app"));
const prisma = new client_1.PrismaClient();
describe('POST /api/auth/login', () => {
    const password = 'Password123!';
    beforeEach(async () => {
        await prisma.booking.deleteMany();
        await prisma.user.deleteMany();
        const hashedPassword = await bcrypt_1.default.hash(password, 10);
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
        const response = await (0, supertest_1.default)(app_1.default)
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
        const response = await (0, supertest_1.default)(app_1.default)
            .post('/api/auth/login')
            .send({
            email: 'unknown@example.com',
            password,
        });
        expect(response.status).toBe(401);
    });
    it('should reject an incorrect password', async () => {
        const response = await (0, supertest_1.default)(app_1.default)
            .post('/api/auth/login')
            .send({
            email: 'surbhi@example.com',
            password: 'WrongPassword123!',
        });
        expect(response.status).toBe(401);
    });
    it('should reject missing credentials', async () => {
        const response = await (0, supertest_1.default)(app_1.default)
            .post('/api/auth/login')
            .send({
            email: 'surbhi@example.com',
        });
        expect(response.status).toBe(400);
    });
});
