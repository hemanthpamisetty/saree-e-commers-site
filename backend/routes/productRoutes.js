// =============================================
// Product Routes
// =============================================

const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { uploadProductImages, handleUploadError } = require('../middleware/uploadMiddleware');
const {
    getProducts, getFilterOptions, getSearchSuggestions,
    getProductById, createProduct, updateProduct, deleteProduct
} = require('../controllers/productController');

router.get('/', getProducts);
router.get('/filters', getFilterOptions);
router.get('/search-suggestions', getSearchSuggestions);
router.get('/:id', getProductById);
router.post('/', protect, adminOnly, uploadProductImages, handleUploadError, createProduct);
router.put('/:id', protect, adminOnly, uploadProductImages, handleUploadError, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

module.exports = router;
