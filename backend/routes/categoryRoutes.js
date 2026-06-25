// =============================================
// Category Routes
// =============================================

const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { uploadCategoryImage, handleUploadError } = require('../middleware/uploadMiddleware');
const { getCategories, getAllCategories, createCategory, updateCategory, deleteCategory } = require('../controllers/categoryController');

router.get('/', getCategories);
router.get('/all', protect, adminOnly, getAllCategories);
router.post('/', protect, adminOnly, uploadCategoryImage, handleUploadError, createCategory);
router.put('/:id', protect, adminOnly, uploadCategoryImage, handleUploadError, updateCategory);
router.delete('/:id', protect, adminOnly, deleteCategory);

module.exports = router;
