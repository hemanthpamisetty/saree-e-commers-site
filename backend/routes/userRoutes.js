// =============================================
// User Routes (Admin Management + Contact)
// =============================================

const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const {
    getUsers, toggleBlockUser, deleteUser, getDashboard,
    submitContact, getMessages, markMessageRead
} = require('../controllers/userController');

// Public
router.post('/contact', submitContact);

// Admin routes
router.get('/', protect, adminOnly, getUsers);
router.get('/dashboard', protect, adminOnly, getDashboard);
router.get('/messages', protect, adminOnly, getMessages);
router.put('/messages/:id/read', protect, adminOnly, markMessageRead);
router.put('/:id/block', protect, adminOnly, toggleBlockUser);
router.delete('/:id', protect, adminOnly, deleteUser);

module.exports = router;
