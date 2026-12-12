"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorizeAdmin = void 0;
const authorizeAdmin = (req, res, next) => {
    if (req.user?.role !== 'ADMIN') {
        return res.status(403).json({
            message: 'Admin access required',
        });
    }
    next();
};
exports.authorizeAdmin = authorizeAdmin;
