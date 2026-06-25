// =============================================
// Auth Routes
// =============================================

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { uploadAvatar, handleUploadError } = require('../middleware/uploadMiddleware');
const { authLimiter, resetLimiter } = require('../middleware/rateLimiter');
const {
    register, login, forgotPassword, changePassword, resetPassword,
    getProfile, updateProfile, addAddress, updateAddress, deleteAddress
} = require('../controllers/authController');

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/forgot-password', resetLimiter, forgotPassword);
router.put('/reset-password', resetLimiter, resetPassword);
router.put('/change-password', protect, changePassword);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, uploadAvatar, handleUploadError, updateProfile);
router.post('/address', protect, addAddress);
router.put('/address/:id', protect, updateAddress);
router.delete('/address/:id', protect, deleteAddress);

module.exports = router;
