const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { getSettings, updateSettings } = require('../controllers/settingController');

// Public route to fetch settings (for About/Contact pages)
router.get('/', getSettings);

// Admin only route to update settings
router.put('/', protect, adminOnly, updateSettings);

module.exports = router;
