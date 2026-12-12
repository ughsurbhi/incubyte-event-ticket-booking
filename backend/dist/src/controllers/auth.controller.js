"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = exports.register = void 0;
const auth_service_1 = require("../services/auth.service");
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Name, email and password are required',
            });
        }
        if (typeof email !== 'string' ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                message: 'Invalid email address',
            });
        }
        if (typeof password !== 'string' || password.length < 8) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters long',
            });
        }
        const user = await (0, auth_service_1.registerUser)({ name, email, password });
        return res.status(201).json({
            message: 'User registered successfully',
            user,
        });
    }
    catch (error) {
        if (error instanceof Error && error.message === 'EMAIL_ALREADY_EXISTS') {
            return res.status(409).json({
                message: 'Email already registered',
            });
        }
        return res.status(500).json({
            message: 'Something went wrong',
        });
    }
};
exports.register = register;
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required',
            });
        }
        if (typeof email !== 'string' || typeof password !== 'string') {
            return res.status(400).json({
                message: 'Invalid credentials format',
            });
        }
        const result = await (0, auth_service_1.loginUser)(email, password);
        return res.status(200).json(result);
    }
    catch (error) {
        if (error instanceof Error && error.message === 'INVALID_CREDENTIALS') {
            return res.status(401).json({
                message: 'Invalid email or password',
            });
        }
        return res.status(500).json({
            message: 'Something went wrong',
        });
    }
};
exports.login = login;
