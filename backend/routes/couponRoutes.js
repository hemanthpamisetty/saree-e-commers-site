const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

const optionalProtect = async (req, res, next) => {
    try {
        let token;
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }
        if (token) {
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'sri_venkateshwara_sarees_jwt_secret_key_2024');
            const [users] = await pool.query('SELECT id, name, email, role FROM users WHERE id = ?', [decoded.id]);
            if (users.length > 0) req.user = users[0];
        }
    } catch (err) {}
    next();
};

const {
    getCoupons,
    createCoupon,
    toggleCoupon,
    deleteCoupon,
    validateCoupon
} = require('../controllers/couponController');

// Public / Customer routes
router.get('/', optionalProtect, getCoupons);
router.post('/validate', validateCoupon);

// Admin routes
router.post('/', protect, adminOnly, createCoupon);
router.put('/:id', protect, adminOnly, toggleCoupon);
router.delete('/:id', protect, adminOnly, deleteCoupon);

module.exports = router;
