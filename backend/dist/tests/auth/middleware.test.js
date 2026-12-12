"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const auth_middleware_1 = require("../../src/middleware/auth.middleware");
const admin_middleware_1 = require("../../src/middleware/admin.middleware");
describe('Authentication Middleware', () => {
    let req;
    let res;
    let next;
    beforeEach(() => {
        req = { headers: {} };
        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
        };
        next = jest.fn();
    });
    it('should reject requests without a token', () => {
        (0, auth_middleware_1.authenticate)(req, res, next);
        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });
    it('should reject invalid tokens', () => {
        req.headers = { authorization: 'Bearer invalid-token' };
        (0, auth_middleware_1.authenticate)(req, res, next);
        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });
    it('should reject expired tokens', () => {
        const token = jsonwebtoken_1.default.sign({ userId: 'user-1', role: 'USER' }, process.env.JWT_SECRET || 'development-only-secret', { expiresIn: -1 });
        req.headers = { authorization: `Bearer ${token}` };
        (0, auth_middleware_1.authenticate)(req, res, next);
        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });
    it('should allow requests with a valid token', () => {
        const token = jsonwebtoken_1.default.sign({ userId: 'user-1', role: 'USER' }, process.env.JWT_SECRET || 'development-only-secret', { expiresIn: '1h' });
        req.headers = { authorization: `Bearer ${token}` };
        (0, auth_middleware_1.authenticate)(req, res, next);
        expect(next).toHaveBeenCalled();
        expect(req.user).toEqual({
            userId: 'user-1',
            role: 'USER',
            iat: expect.any(Number),
            exp: expect.any(Number),
        });
    });
});
describe('Admin Authorization Middleware', () => {
    let req;
    let res;
    let next;
    beforeEach(() => {
        req = {};
        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
        };
        next = jest.fn();
    });
    it('should reject regular users', () => {
        req.user = { userId: 'user-1', role: 'USER' };
        (0, admin_middleware_1.authorizeAdmin)(req, res, next);
        expect(res.status).toHaveBeenCalledWith(403);
        expect(next).not.toHaveBeenCalled();
    });
    it('should allow admins', () => {
        req.user = { userId: 'admin-1', role: 'ADMIN' };
        (0, admin_middleware_1.authorizeAdmin)(req, res, next);
        expect(next).toHaveBeenCalled();
    });
});
