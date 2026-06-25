// =============================================
// Review Routes
// =============================================

const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { getProductReviews, createReview, updateReview, deleteReview, moderateReview } = require('../controllers/reviewController');

router.get('/product/:productId', getProductReviews);
router.post('/', protect, createReview);
router.put('/:id', protect, updateReview);
router.delete('/:id', protect, deleteReview);
router.put('/:id/approve', protect, adminOnly, moderateReview);

module.exports = router;
