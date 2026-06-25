// =============================================
// JWT Authentication Middleware
// =============================================

const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

/**
 * Protect routes - Verify JWT token
 * Attaches user object to request
 */
const protect = async (req, res, next) => {
    try {
        let token;

        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized. Please login to continue.'
            });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'sri_venkateshwara_sarees_jwt_secret_key_2024');

        // Check if user still exists and is not blocked
        const [users] = await pool.query('SELECT id, name, email, role, is_blocked, force_password_change FROM users WHERE id = ?', [decoded.id]);

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'User no longer exists.'
            });
        }

        if (users[0].is_blocked) {
            return res.status(403).json({
                success: false,
                message: 'Your account has been blocked. Please contact support.'
            });
        }

        req.user = users[0];
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Invalid token. Please login again.'
            });
        }
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token expired. Please login again.'
            });
        }
        return res.status(500).json({
            success: false,
            message: 'Authentication error.'
        });
    }
};

/**
 * Admin only middleware
 * Must be used after protect middleware
 */
const adminOnly = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Admin privileges required.'
        });
    }
};

/**
 * Optional auth - attaches user if token is present, but doesn't block
 */
const optionalAuth = async (req, res, next) => {
    try {
        let token;
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (token) {
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'sri_venkateshwara_sarees_jwt_secret_key_2024');
            const [users] = await pool.query('SELECT id, name, email, role FROM users WHERE id = ? AND is_blocked = 0', [decoded.id]);
            if (users.length > 0) {
                req.user = users[0];
            }
        }
        next();
    } catch (error) {
        // Token invalid but we don't block the request
        next();
    }
};

module.exports = { protect, adminOnly, optionalAuth };
