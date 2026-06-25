// =============================================
// Review Controller - Product Reviews & Ratings
// =============================================

const { pool } = require('../config/db');

/**
 * GET /api/reviews/product/:productId
 * Get reviews for a product
 */
const getProductReviews = async (req, res) => {
    try {
        const { productId } = req.params;
        const { page = 1, limit = 10 } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);

        const [count] = await pool.query(
            'SELECT COUNT(*) as total FROM reviews WHERE product_id = ? AND is_approved = 1',
            [productId]
        );

        const [reviews] = await pool.query(
            `SELECT r.*, u.name as user_name, u.avatar as user_avatar
             FROM reviews r JOIN users u ON r.user_id = u.id
             WHERE r.product_id = ? AND r.is_approved = 1
             ORDER BY r.created_at DESC LIMIT ? OFFSET ?`,
            [productId, parseInt(limit), offset]
        );

        // Rating breakdown
        const [breakdown] = await pool.query(
            `SELECT rating, COUNT(*) as count FROM reviews 
             WHERE product_id = ? AND is_approved = 1 GROUP BY rating ORDER BY rating DESC`,
            [productId]
        );

        res.json({
            success: true,
            data: {
                reviews,
                breakdown,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: count[0].total,
                    pages: Math.ceil(count[0].total / parseInt(limit))
                }
            }
        });
    } catch (error) {
        console.error('Get reviews error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * POST /api/reviews
 * Create a review
 */
const createReview = async (req, res) => {
    try {
        const { product_id, rating, comment } = req.body;

        if (!product_id || !rating) {
            return res.status(400).json({ success: false, message: 'Product ID and rating are required.' });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5.' });
        }

        // Check if user already reviewed this product
        const [existing] = await pool.query(
            'SELECT id FROM reviews WHERE product_id = ? AND user_id = ?',
            [product_id, req.user.id]
        );

        if (existing.length > 0) {
            return res.status(400).json({ success: false, message: 'You have already reviewed this product.' });
        }

        await pool.query(
            'INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)',
            [product_id, req.user.id, rating, comment || null]
        );

        // Update product average rating
        const [avgResult] = await pool.query(
            'SELECT AVG(rating) as avg_rating, COUNT(*) as total FROM reviews WHERE product_id = ? AND is_approved = 1',
            [product_id]
        );

        await pool.query(
            'UPDATE products SET avg_rating = ?, total_reviews = ? WHERE id = ?',
            [Math.round(avgResult[0].avg_rating * 10) / 10, avgResult[0].total, product_id]
        );

        res.status(201).json({ success: true, message: 'Review submitted successfully!' });
    } catch (error) {
        console.error('Create review error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * PUT /api/reviews/:id
 * Update own review
 */
const updateReview = async (req, res) => {
    try {
        const { id } = req.params;
        const { rating, comment } = req.body;

        const [result] = await pool.query(
            'UPDATE reviews SET rating = COALESCE(?, rating), comment = COALESCE(?, comment) WHERE id = ? AND user_id = ?',
            [rating, comment, id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Review not found.' });
        }

        // Update product average
        const [review] = await pool.query('SELECT product_id FROM reviews WHERE id = ?', [id]);
        if (review.length > 0) {
            const [avgResult] = await pool.query(
                'SELECT AVG(rating) as avg_rating, COUNT(*) as total FROM reviews WHERE product_id = ? AND is_approved = 1',
                [review[0].product_id]
            );
            await pool.query(
                'UPDATE products SET avg_rating = ?, total_reviews = ? WHERE id = ?',
                [Math.round(avgResult[0].avg_rating * 10) / 10, avgResult[0].total, review[0].product_id]
            );
        }

        res.json({ success: true, message: 'Review updated.' });
    } catch (error) {
        console.error('Update review error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * DELETE /api/reviews/:id
 * Delete own review (or admin)
 */
const deleteReview = async (req, res) => {
    try {
        const { id } = req.params;

        let query = 'SELECT product_id FROM reviews WHERE id = ?';
        let params = [id];
        if (req.user.role !== 'admin') {
            query += ' AND user_id = ?';
            params.push(req.user.id);
        }

        const [review] = await pool.query(query, params);
        if (review.length === 0) {
            return res.status(404).json({ success: false, message: 'Review not found.' });
        }

        await pool.query('DELETE FROM reviews WHERE id = ?', [id]);

        // Update product average
        const [avgResult] = await pool.query(
            'SELECT AVG(rating) as avg_rating, COUNT(*) as total FROM reviews WHERE product_id = ? AND is_approved = 1',
            [review[0].product_id]
        );
        await pool.query(
            'UPDATE products SET avg_rating = ?, total_reviews = ? WHERE id = ?',
            [avgResult[0].avg_rating || 0, avgResult[0].total, review[0].product_id]
        );

        res.json({ success: true, message: 'Review deleted.' });
    } catch (error) {
        console.error('Delete review error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * PUT /api/reviews/:id/approve (Admin)
 * Approve/reject review
 */
const moderateReview = async (req, res) => {
    try {
        const { id } = req.params;
        const { is_approved } = req.body;

        const [result] = await pool.query(
            'UPDATE reviews SET is_approved = ? WHERE id = ?',
            [is_approved ? 1 : 0, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Review not found.' });
        }

        res.json({ success: true, message: `Review ${is_approved ? 'approved' : 'rejected'}.` });
    } catch (error) {
        console.error('Moderate review error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

module.exports = { getProductReviews, createReview, updateReview, deleteReview, moderateReview };
