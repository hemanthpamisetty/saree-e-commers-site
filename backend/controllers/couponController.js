const { pool } = require('../config/db');

/**
 * GET /api/coupons
 * Get coupons (Admin gets all, Customer gets active)
 */
const getCoupons = async (req, res) => {
    try {
        let query = 'SELECT * FROM coupons';
        if (!req.user || req.user.role !== 'admin') {
            query += ' WHERE is_active = 1 AND expiry_date >= CURDATE()';
        }
        
        const [coupons] = await pool.query(query);
        res.json({ success: true, data: coupons });
    } catch (error) {
        console.error('Get coupons error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

/**
 * POST /api/coupons
 * Create a new coupon (Admin)
 */
const createCoupon = async (req, res) => {
    try {
        const { coupon_code, description, discount_percentage, min_order_amount, expiry_date } = req.body;
        
        if (!coupon_code || !discount_percentage || !expiry_date) {
            return res.status(400).json({ success: false, message: 'Please provide all required fields' });
        }

        await pool.query(
            'INSERT INTO coupons (coupon_code, description, discount_percentage, min_order_amount, expiry_date) VALUES (?, ?, ?, ?, ?)',
            [coupon_code.toUpperCase(), description, discount_percentage, min_order_amount || 0, expiry_date]
        );

        res.status(201).json({ success: true, message: 'Coupon created successfully' });
    } catch (error) {
        console.error('Create coupon error:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ success: false, message: 'Coupon code already exists' });
        }
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

/**
 * PUT /api/coupons/:id
 * Toggle active status (Admin)
 */
const toggleCoupon = async (req, res) => {
    try {
        const { id } = req.params;
        const [coupons] = await pool.query('SELECT is_active FROM coupons WHERE id = ?', [id]);
        
        if (coupons.length === 0) return res.status(404).json({ success: false, message: 'Coupon not found' });
        
        const newStatus = coupons[0].is_active ? 0 : 1;
        await pool.query('UPDATE coupons SET is_active = ? WHERE id = ?', [newStatus, id]);
        
        res.json({ success: true, message: 'Coupon status updated' });
    } catch (error) {
        console.error('Toggle coupon error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

/**
 * DELETE /api/coupons/:id
 * Delete a coupon (Admin)
 */
const deleteCoupon = async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM coupons WHERE id = ?', [id]);
        res.json({ success: true, message: 'Coupon deleted successfully' });
    } catch (error) {
        console.error('Delete coupon error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

/**
 * POST /api/coupons/validate
 * Validate coupon code (Public/Customer)
 */
const validateCoupon = async (req, res) => {
    try {
        const { code, cartTotal } = req.body;
        
        const [coupons] = await pool.query(
            'SELECT * FROM coupons WHERE coupon_code = ? AND is_active = 1 AND expiry_date >= CURDATE()',
            [code.toUpperCase()]
        );

        if (coupons.length === 0) {
            return res.status(400).json({ success: false, message: 'Invalid or expired coupon code' });
        }

        const coupon = coupons[0];

        if (cartTotal < coupon.min_order_amount) {
            return res.status(400).json({ 
                success: false, 
                message: `Minimum order amount of ₹${coupon.min_order_amount} required` 
            });
        }

        // Calculate discount
        const discountAmount = (cartTotal * coupon.discount_percentage) / 100;
        
        res.json({
            success: true,
            data: {
                coupon_code: coupon.coupon_code,
                discount_percentage: coupon.discount_percentage,
                discount_amount: discountAmount
            }
        });

    } catch (error) {
        console.error('Validate coupon error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = {
    getCoupons,
    createCoupon,
    toggleCoupon,
    deleteCoupon,
    validateCoupon
};
