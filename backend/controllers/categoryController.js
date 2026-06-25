// =============================================
// Category Controller - Category CRUD
// =============================================

const { pool } = require('../config/db');
const { processImage } = require('../middleware/uploadMiddleware');

/**
 * GET /api/categories
 * Get all categories
 */
const getCategories = async (req, res) => {
    try {
        const [categories] = await pool.query(
            `SELECT c.*, (SELECT COUNT(*) FROM products WHERE category_id = c.id AND is_active = 1) as product_count
             FROM categories c WHERE c.is_active = 1 ORDER BY c.name`
        );
        res.json({ success: true, data: categories });
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * GET /api/categories/all (Admin - includes inactive)
 */
const getAllCategories = async (req, res) => {
    try {
        const [categories] = await pool.query(
            `SELECT c.*, (SELECT COUNT(*) FROM products WHERE category_id = c.id) as product_count
             FROM categories c ORDER BY c.name`
        );
        res.json({ success: true, data: categories });
    } catch (error) {
        console.error('Get all categories error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * POST /api/categories (Admin)
 */
const createCategory = async (req, res) => {
    try {
        const { name, description } = req.body;
        if (!name) {
            return res.status(400).json({ success: false, message: 'Category name is required.' });
        }

        let imagePath = null;
        if (req.file) {
            const result = await processImage(req.file, 'categories', { width: 400, height: 400 });
            imagePath = result.path;
        }

        const [result] = await pool.query(
            'INSERT INTO categories (name, description, image) VALUES (?, ?, ?)',
            [name, description || null, imagePath]
        );

        res.status(201).json({
            success: true,
            message: 'Category created successfully.',
            data: { id: result.insertId }
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ success: false, message: 'Category name already exists.' });
        }
        console.error('Create category error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * PUT /api/categories/:id (Admin)
 */
const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, is_active } = req.body;

        let imagePath = undefined;
        if (req.file) {
            const result = await processImage(req.file, 'categories', { width: 400, height: 400 });
            imagePath = result.path;
        }

        let query = 'UPDATE categories SET name = COALESCE(?, name), description = COALESCE(?, description), is_active = COALESCE(?, is_active)';
        let params = [name, description, is_active !== undefined ? (is_active ? 1 : 0) : undefined];

        if (imagePath) {
            query += ', image = ?';
            params.push(imagePath);
        }

        query += ' WHERE id = ?';
        params.push(id);

        const [result] = await pool.query(query, params);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Category not found.' });
        }

        res.json({ success: true, message: 'Category updated successfully.' });
    } catch (error) {
        console.error('Update category error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * DELETE /api/categories/:id (Admin)
 */
const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        // Check if category has products
        const [products] = await pool.query('SELECT COUNT(*) as count FROM products WHERE category_id = ?', [id]);
        if (products[0].count > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete category. ${products[0].count} products are assigned to it.`
            });
        }

        const [result] = await pool.query('DELETE FROM categories WHERE id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Category not found.' });
        }

        res.json({ success: true, message: 'Category deleted successfully.' });
    } catch (error) {
        console.error('Delete category error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

module.exports = { getCategories, getAllCategories, createCategory, updateCategory, deleteCategory };
