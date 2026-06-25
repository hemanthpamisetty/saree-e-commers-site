// =============================================
// Banner Routes
// =============================================

const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { uploadBannerImage, handleUploadError } = require('../middleware/uploadMiddleware');
const { getActiveBanners, getAllBanners, createBanner, updateBanner, deleteBanner } = require('../controllers/bannerController');

router.get('/', getActiveBanners);
router.get('/all', protect, adminOnly, getAllBanners);
router.post('/', protect, adminOnly, uploadBannerImage, handleUploadError, createBanner);
router.put('/:id', protect, adminOnly, uploadBannerImage, handleUploadError, updateBanner);
router.delete('/:id', protect, adminOnly, deleteBanner);

module.exports = router;
