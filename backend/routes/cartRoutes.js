// =============================================
// Cart Routes
// =============================================

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
    getCart, addToCart, updateCartItem, removeFromCart,
    clearCart, saveForLater, moveToCart, getCartCount
} = require('../controllers/cartController');

router.use(protect); // All cart routes require authentication

router.get('/', getCart);
router.get('/count', getCartCount);
router.post('/add', addToCart);
router.put('/update/:id', updateCartItem);
router.delete('/remove/:id', removeFromCart);
router.delete('/clear', clearCart);
router.put('/save-for-later/:id', saveForLater);
router.put('/move-to-cart/:id', moveToCart);

module.exports = router;
