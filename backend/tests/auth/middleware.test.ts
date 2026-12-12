
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { authenticate, AuthRequest } from '../../src/middleware/auth.middleware';
import { authorizeAdmin } from '../../src/middleware/admin.middleware';

describe('Authentication Middleware', () => {
  let req: Partial<AuthRequest>;
  let res: Partial<Response>;
  let next: jest.Mock;

  beforeEach(() => {
    req = { headers: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
  });

  it('should reject requests without a token', () => {
    authenticate(req as AuthRequest, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('should reject invalid tokens', () => {
    req.headers = { authorization: 'Bearer invalid-token' };

    authenticate(req as AuthRequest, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('should reject expired tokens', () => {
    const token = jwt.sign(
      { userId: 'user-1', role: 'USER' },
      process.env.JWT_SECRET || 'development-only-secret',
      { expiresIn: -1 }
    );

    req.headers = { authorization: `Bearer ${token}` };

    authenticate(req as AuthRequest, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('should allow requests with a valid token', () => {
    const token = jwt.sign(
      { userId: 'user-1', role: 'USER' },
      process.env.JWT_SECRET || 'development-only-secret',
      { expiresIn: '1h' }
    );

    req.headers = { authorization: `Bearer ${token}` };

    authenticate(req as AuthRequest, res as Response, next);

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
  let req: Partial<AuthRequest>;
  let res: Partial<Response>;
  let next: jest.Mock;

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

    authorizeAdmin(req as AuthRequest, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('should allow admins', () => {
    req.user = { userId: 'admin-1', role: 'ADMIN' };

    authorizeAdmin(req as AuthRequest, res as Response, next);

    expect(next).toHaveBeenCalled();
  });
});
