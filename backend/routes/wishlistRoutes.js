// =============================================
// Wishlist Routes
// =============================================

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { pool } = require('../config/db');

// Get wishlist
router.get('/', protect, async (req, res) => {
    try {
        const [items] = await pool.query(
            `SELECT w.id, w.product_id, w.created_at, p.name, p.price, p.discount, p.image, p.stock, p.avg_rating
             FROM wishlist w JOIN products p ON w.product_id = p.id
             WHERE w.user_id = ? ORDER BY w.created_at DESC`,
            [req.user.id]
        );
        res.json({ success: true, data: items });
    } catch (error) {
        console.error('Get wishlist error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
});

// Add to wishlist
router.post('/add', protect, async (req, res) => {
    try {
        const { product_id } = req.body;
        if (!product_id) {
            return res.status(400).json({ success: false, message: 'Product ID is required.' });
        }

        const [existing] = await pool.query(
            'SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?',
            [req.user.id, product_id]
        );

        if (existing.length > 0) {
            return res.json({ success: true, message: 'Already in wishlist.' });
        }

        await pool.query(
            'INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)',
            [req.user.id, product_id]
        );

        res.status(201).json({ success: true, message: 'Added to wishlist!' });
    } catch (error) {
        console.error('Add to wishlist error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
});

// Remove from wishlist
router.delete('/remove/:id', protect, async (req, res) => {
    try {
        const [result] = await pool.query(
            'DELETE FROM wishlist WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Item not found in wishlist.' });
        }

        res.json({ success: true, message: 'Removed from wishlist.' });
    } catch (error) {
        console.error('Remove from wishlist error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
});

// Check if product is in wishlist
router.get('/check/:productId', protect, async (req, res) => {
    try {
        const [result] = await pool.query(
            'SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?',
            [req.user.id, req.params.productId]
        );
        res.json({ success: true, data: { inWishlist: result.length > 0, wishlistId: result[0]?.id } });
    } catch (error) {
        console.error('Check wishlist error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
});

module.exports = router;
