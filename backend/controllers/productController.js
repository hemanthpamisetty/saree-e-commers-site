// =============================================
// Product Controller - CRUD, Search, Filters
// =============================================

const { pool } = require('../config/db');
const { processImage, processMultipleImages } = require('../middleware/uploadMiddleware');

/**
 * GET /api/products
 * Get all products with filters, search, pagination
 */
const getProducts = async (req, res) => {
    try {
        const {
            page = 1, limit = 12, sort = 'created_at', order = 'DESC',
            category, fabric, color, occasion, weave, state_origin, brand,
            min_price, max_price, search, featured, bestseller, new_arrival
        } = req.query;

        const offset = (parseInt(page) - 1) * parseInt(limit);
        let where = ['p.is_active = 1'];
        let params = [];

        if (category) { where.push('p.category_id = ?'); params.push(category); }
        if (fabric) { where.push('p.fabric = ?'); params.push(fabric); }
        if (color) { where.push('p.color LIKE ?'); params.push(`%${color}%`); }
        if (occasion) { where.push('p.occasion = ?'); params.push(occasion); }
        if (weave) { where.push('p.weave = ?'); params.push(weave); }
        if (state_origin) { where.push('p.state_origin = ?'); params.push(state_origin); }
        if (brand) { where.push('p.brand = ?'); params.push(brand); }
        if (min_price) { where.push('p.price >= ?'); params.push(parseFloat(min_price)); }
        if (max_price) { where.push('p.price <= ?'); params.push(parseFloat(max_price)); }
        if (featured === '1') { where.push('p.is_featured = 1'); }
        if (bestseller === '1') { where.push('p.is_bestseller = 1'); }
        if (new_arrival === '1') { where.push('p.is_new_arrival = 1'); }

        if (search) {
            where.push('(p.name LIKE ? OR p.description LIKE ? OR p.fabric LIKE ? OR p.color LIKE ? OR p.occasion LIKE ?)');
            const searchTerm = `%${search}%`;
            params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
        }

        const whereClause = where.length > 0 ? 'WHERE ' + where.join(' AND ') : '';

        // Validate sort column to prevent SQL injection
        const allowedSorts = ['created_at', 'price', 'name', 'avg_rating', 'discount'];
        const sortCol = allowedSorts.includes(sort) ? sort : 'created_at';
        const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

        // Get total count
        const [countResult] = await pool.query(
            `SELECT COUNT(*) as total FROM products p ${whereClause}`, params
        );
        const total = countResult[0].total;

        // Get products
        const [products] = await pool.query(
            `SELECT p.*, c.name as category_name, p.images 
             FROM products p 
             LEFT JOIN categories c ON p.category_id = c.id 
             ${whereClause} 
             ORDER BY p.${sortCol} ${sortOrder} 
             LIMIT ? OFFSET ?`,
            [...params, parseInt(limit), offset]
        );

        res.json({
            success: true,
            data: {
                products,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    pages: Math.ceil(total / parseInt(limit))
                }
            }
        });
    } catch (error) {
        console.error('Get products error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * GET /api/products/filters
 * Get available filter options
 */
const getFilterOptions = async (req, res) => {
    try {
        const [fabrics] = await pool.query('SELECT DISTINCT fabric FROM products WHERE is_active = 1 AND fabric IS NOT NULL ORDER BY fabric');
        const [colors] = await pool.query('SELECT DISTINCT color FROM products WHERE is_active = 1 AND color IS NOT NULL ORDER BY color');
        const [occasions] = await pool.query('SELECT DISTINCT occasion FROM products WHERE is_active = 1 AND occasion IS NOT NULL ORDER BY occasion');
        const [weaves] = await pool.query('SELECT DISTINCT weave FROM products WHERE is_active = 1 AND weave IS NOT NULL ORDER BY weave');
        const [origins] = await pool.query('SELECT DISTINCT state_origin FROM products WHERE is_active = 1 AND state_origin IS NOT NULL ORDER BY state_origin');
        const [priceRange] = await pool.query('SELECT MIN(price) as min_price, MAX(price) as max_price FROM products WHERE is_active = 1');

        res.json({
            success: true,
            data: {
                fabrics: fabrics.map(f => f.fabric),
                colors: colors.map(c => c.color),
                occasions: occasions.map(o => o.occasion),
                weaves: weaves.map(w => w.weave),
                origins: origins.map(o => o.state_origin),
                priceRange: priceRange[0]
            }
        });
    } catch (error) {
        console.error('Get filter options error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * GET /api/products/search-suggestions
 * Get search suggestions
 */
const getSearchSuggestions = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q || q.length < 2) {
            return res.json({ success: true, data: [] });
        }

        const [results] = await pool.query(
            `SELECT id, name, price, image FROM products 
             WHERE is_active = 1 AND (name LIKE ? OR fabric LIKE ? OR color LIKE ?) 
             LIMIT 8`,
            [`%${q}%`, `%${q}%`, `%${q}%`]
        );

        res.json({ success: true, data: results });
    } catch (error) {
        console.error('Search suggestions error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * GET /api/products/:id
 * Get single product by ID
 */
const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        const [products] = await pool.query(
            `SELECT p.*, c.name as category_name 
             FROM products p 
             LEFT JOIN categories c ON p.category_id = c.id 
             WHERE p.id = ?`, [id]
        );

        if (products.length === 0) {
            return res.status(404).json({ success: false, message: 'Product not found.' });
        }

        // Get variants
        const [variants] = await pool.query('SELECT * FROM product_variants WHERE product_id = ?', [id]);

        // Get reviews
        const [reviews] = await pool.query(
            `SELECT r.*, u.name as user_name, u.avatar as user_avatar 
             FROM reviews r 
             JOIN users u ON r.user_id = u.id 
             WHERE r.product_id = ? AND r.is_approved = 1 
             ORDER BY r.created_at DESC`,
            [id]
        );

        // Get related products
        const product = products[0];
        const [related] = await pool.query(
            `SELECT id, name, price, discount, image, avg_rating, total_reviews 
             FROM products 
             WHERE category_id = ? AND id != ? AND is_active = 1 
             ORDER BY RAND() LIMIT 4`,
            [product.category_id, id]
        );

        res.json({
            success: true,
            data: { ...product, variants, reviews, related }
        });
    } catch (error) {
        console.error('Get product error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * POST /api/products (Admin)
 * Create new product
 */
const createProduct = async (req, res) => {
    try {
        const {
            name, description, price, discount, stock, category_id, fabric,
            color, occasion, weave, state_origin, brand, weight, length,
            blouse_piece, care_instructions, is_featured, is_bestseller, is_new_arrival
        } = req.body;

        if (!name || !price) {
            return res.status(400).json({ success: false, message: 'Product name and price are required.' });
        }

        let imagePath = null;
        let imagesJson = null;

        if (req.files && req.files.length > 0) {
            const processed = await processMultipleImages(req.files, 'products');
            imagePath = processed[0].path;
            imagesJson = JSON.stringify(processed.map(p => p.path));
        } else if (req.file) {
            const processed = await processImage(req.file, 'products');
            imagePath = processed.path;
            imagesJson = JSON.stringify([processed.path]);
        }

        const [result] = await pool.query(
            `INSERT INTO products (name, description, price, discount, stock, category_id, fabric, color, occasion, weave, state_origin, brand, weight, length, blouse_piece, care_instructions, image, images, is_featured, is_bestseller, is_new_arrival) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [name, description, parseFloat(price), discount || 0, stock || 0, category_id || null,
             fabric, color, occasion, weave, state_origin, brand || 'Sri Venkateshwara',
             weight, length || '5.5 meters', blouse_piece !== undefined ? blouse_piece : 1,
             care_instructions, imagePath, imagesJson,
             is_featured ? 1 : 0, is_bestseller ? 1 : 0, is_new_arrival ? 1 : 0]
        );

        res.status(201).json({
            success: true,
            message: 'Product created successfully.',
            data: { id: result.insertId }
        });
    } catch (error) {
        console.error('Create product error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * PUT /api/products/:id (Admin)
 * Update product
 */
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            name, description, price, discount, stock, category_id, fabric,
            color, occasion, weave, state_origin, brand, weight, length,
            blouse_piece, care_instructions, is_featured, is_bestseller, is_new_arrival, is_active
        } = req.body;

        // Check product exists
        const [existing] = await pool.query('SELECT id FROM products WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: 'Product not found.' });
        }

        let imagePath = undefined;
        let imagesJson = undefined;

        if (req.files && req.files.length > 0) {
            const processed = await processMultipleImages(req.files, 'products');
            imagePath = processed[0].path;
            imagesJson = JSON.stringify(processed.map(p => p.path));
        } else if (req.file) {
            const processed = await processImage(req.file, 'products');
            imagePath = processed.path;
            imagesJson = JSON.stringify([processed.path]);
        }

        let query = `UPDATE products SET 
            name = COALESCE(?, name), description = COALESCE(?, description),
            price = COALESCE(?, price), discount = COALESCE(?, discount),
            stock = COALESCE(?, stock), category_id = COALESCE(?, category_id),
            fabric = COALESCE(?, fabric), color = COALESCE(?, color),
            occasion = COALESCE(?, occasion), weave = COALESCE(?, weave),
            state_origin = COALESCE(?, state_origin), brand = COALESCE(?, brand),
            weight = COALESCE(?, weight), length = COALESCE(?, length),
            blouse_piece = COALESCE(?, blouse_piece), care_instructions = COALESCE(?, care_instructions),
            is_featured = COALESCE(?, is_featured), is_bestseller = COALESCE(?, is_bestseller),
            is_new_arrival = COALESCE(?, is_new_arrival), is_active = COALESCE(?, is_active)`;

        let params = [
            name, description, price ? parseFloat(price) : undefined, discount !== undefined ? discount : undefined,
            stock !== undefined ? stock : undefined, category_id, fabric, color, occasion, weave,
            state_origin, brand, weight, length, blouse_piece, care_instructions,
            is_featured !== undefined ? (is_featured ? 1 : 0) : undefined,
            is_bestseller !== undefined ? (is_bestseller ? 1 : 0) : undefined,
            is_new_arrival !== undefined ? (is_new_arrival ? 1 : 0) : undefined,
            is_active !== undefined ? (is_active ? 1 : 0) : undefined
        ];

        if (imagePath !== undefined) {
            query += ', image = ?, images = ?';
            params.push(imagePath, imagesJson);
        }

        query += ' WHERE id = ?';
        params.push(id);

        await pool.query(query, params);

        res.json({ success: true, message: 'Product updated successfully.' });
    } catch (error) {
        console.error('Update product error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * DELETE /api/products/:id (Admin)
 * Delete product
 */
const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query('DELETE FROM products WHERE id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Product not found.' });
        }

        res.json({ success: true, message: 'Product deleted successfully.' });
    } catch (error) {
        console.error('Delete product error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

module.exports = {
    getProducts, getFilterOptions, getSearchSuggestions,
    getProductById, createProduct, updateProduct, deleteProduct
};
