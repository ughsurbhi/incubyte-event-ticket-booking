"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Authentication token required',
        });
    }
    const token = authHeader.split(' ')[1];
    try {
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || 'development-only-secret');
        if (!decoded?.userId || !decoded.role) {
            return res.status(401).json({
                message: 'Invalid authentication token',
            });
        }
        req.user = decoded;
        next();
    }
    catch {
        return res.status(401).json({
            message: 'Invalid or expired token',
        });
    }
};
exports.authenticate = authenticate;
