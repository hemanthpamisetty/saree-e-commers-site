const { pool } = require('../config/db');

// GET /api/settings
// Get all store settings
const getSettings = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM store_settings');
        const settings = {};
        
        rows.forEach(row => {
            // Convert boolean strings to actual booleans for frontend convenience
            let val = row.setting_value;
            if (val === 'true') val = true;
            if (val === 'false') val = false;
            settings[row.setting_key] = val;
        });

        res.json({ success: true, data: settings });
    } catch (error) {
        console.error('Get settings error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// PUT /api/settings
// Update multiple settings at once (Admin only)
const updateSettings = async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        
        const settingsToUpdate = req.body;
        
        for (const [key, value] of Object.entries(settingsToUpdate)) {
            // Convert booleans back to strings for DB
            const stringValue = typeof value === 'boolean' ? value.toString() : value;
            
            await connection.query(
                'INSERT INTO store_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = ?',
                [key, stringValue, stringValue]
            );
        }

        await connection.commit();
        res.json({ success: true, message: 'Settings updated successfully' });
    } catch (error) {
        await connection.rollback();
        console.error('Update settings error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    } finally {
        connection.release();
    }
};

module.exports = { getSettings, updateSettings };
