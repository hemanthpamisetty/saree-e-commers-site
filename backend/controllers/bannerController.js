// =============================================
// Banner Controller - Banner Management
// =============================================

const { pool } = require('../config/db');
const { processImage } = require('../middleware/uploadMiddleware');

/**
 * GET /api/banners
 * Get active banners (public)
 */
const getActiveBanners = async (req, res) => {
    try {
        const [banners] = await pool.query(
            'SELECT * FROM banners WHERE is_active = 1 ORDER BY position ASC'
        );
        res.json({ success: true, data: banners });
    } catch (error) {
        console.error('Get banners error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * GET /api/banners/all (Admin)
 */
const getAllBanners = async (req, res) => {
    try {
        const [banners] = await pool.query('SELECT * FROM banners ORDER BY position ASC');
        res.json({ success: true, data: banners });
    } catch (error) {
        console.error('Get all banners error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * POST /api/banners (Admin)
 */
const createBanner = async (req, res) => {
    try {
        const { title, subtitle, link, position } = req.body;

        let imagePath = null;
        if (req.file) {
            const result = await processImage(req.file, 'banners', { width: 1920, height: 700, thumbWidth: 600, thumbHeight: 220 });
            imagePath = result.path;
        }

        if (!imagePath) {
            return res.status(400).json({ success: false, message: 'Banner image is required.' });
        }

        const [result] = await pool.query(
            'INSERT INTO banners (title, subtitle, image, link, position) VALUES (?, ?, ?, ?, ?)',
            [title || null, subtitle || null, imagePath, link || null, position || 0]
        );

        res.status(201).json({ success: true, message: 'Banner created.', data: { id: result.insertId } });
    } catch (error) {
        console.error('Create banner error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * PUT /api/banners/:id (Admin)
 */
const updateBanner = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, subtitle, link, position, is_active } = req.body;

        let imagePath = undefined;
        if (req.file) {
            const result = await processImage(req.file, 'banners', { width: 1920, height: 700 });
            imagePath = result.path;
        }

        let query = `UPDATE banners SET title = COALESCE(?, title), subtitle = COALESCE(?, subtitle),
                      link = COALESCE(?, link), position = COALESCE(?, position), is_active = COALESCE(?, is_active)`;
        let params = [title, subtitle, link, position, is_active !== undefined ? (is_active ? 1 : 0) : undefined];

        if (imagePath) {
            query += ', image = ?';
            params.push(imagePath);
        }

        query += ' WHERE id = ?';
        params.push(id);

        const [result] = await pool.query(query, params);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Banner not found.' });
        }

        res.json({ success: true, message: 'Banner updated.' });
    } catch (error) {
        console.error('Update banner error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * DELETE /api/banners/:id (Admin)
 */
const deleteBanner = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await pool.query('DELETE FROM banners WHERE id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Banner not found.' });
        }
        res.json({ success: true, message: 'Banner deleted.' });
    } catch (error) {
        console.error('Delete banner error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

module.exports = { getActiveBanners, getAllBanners, createBanner, updateBanner, deleteBanner };
