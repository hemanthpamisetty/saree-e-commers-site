// =============================================
// Order Routes
// =============================================

const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const {
    createOrder, getOrderHistory, getOrderById, updateOrderStatus,
    getAllOrders, cancelOrder, getInvoice, requestReturn, requestExchange
} = require('../controllers/orderController');

router.post('/create', protect, createOrder);
router.get('/history', protect, getOrderHistory);
router.get('/all', protect, adminOnly, getAllOrders);
router.get('/:id', protect, getOrderById);
router.get('/:id/invoice', protect, getInvoice);
router.put('/:id/status', protect, adminOnly, updateOrderStatus);
router.put('/:id/cancel', protect, cancelOrder);
router.put('/:id/return', protect, requestReturn);
router.put('/:id/exchange', protect, requestExchange);

module.exports = router;
