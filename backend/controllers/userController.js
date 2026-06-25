// =============================================
// User Controller - Admin User Management & Dashboard
// =============================================

const { pool } = require('../config/db');

/**
 * GET /api/users (Admin)
 * Get all customers
 */
const getUsers = async (req, res) => {
    try {
        const { page = 1, limit = 20, search, role } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);

        let where = [];
        let params = [];

        if (role) { where.push('role = ?'); params.push(role); }
        if (search) {
            where.push('(name LIKE ? OR email LIKE ? OR phone LIKE ?)');
            params.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        const whereClause = where.length > 0 ? 'WHERE ' + where.join(' AND ') : '';

        const [count] = await pool.query(`SELECT COUNT(*) as total FROM users ${whereClause}`, params);

        const [users] = await pool.query(
            `SELECT id, name, email, phone, role, is_blocked, avatar, created_at,
                    (SELECT COUNT(*) FROM orders WHERE user_id = users.id) as total_orders,
                    (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE user_id = users.id AND status != 'cancelled') as total_spent
             FROM users ${whereClause} 
             ORDER BY created_at DESC 
             LIMIT ? OFFSET ?`,
            [...params, parseInt(limit), offset]
        );

        res.json({
            success: true,
            data: {
                users,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total: count[0].total,
                    pages: Math.ceil(count[0].total / parseInt(limit))
                }
            }
        });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * PUT /api/users/:id/block (Admin)
 * Block/unblock user
 */
const toggleBlockUser = async (req, res) => {
    try {
        const { id } = req.params;

        // Prevent admin from blocking themselves
        if (parseInt(id) === req.user.id) {
            return res.status(400).json({ success: false, message: 'You cannot block yourself.' });
        }

        const [users] = await pool.query('SELECT is_blocked, name FROM users WHERE id = ?', [id]);
        if (users.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }

        const newStatus = users[0].is_blocked ? 0 : 1;
        await pool.query('UPDATE users SET is_blocked = ? WHERE id = ?', [newStatus, id]);

        res.json({
            success: true,
            message: `User "${users[0].name}" has been ${newStatus ? 'blocked' : 'unblocked'}.`
        });
    } catch (error) {
        console.error('Block user error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * DELETE /api/users/:id (Admin)
 * Delete user
 */
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (parseInt(id) === req.user.id) {
            return res.status(400).json({ success: false, message: 'You cannot delete yourself.' });
        }

        const [result] = await pool.query('DELETE FROM users WHERE id = ? AND role != ?', [id, 'admin']);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'User not found or cannot delete admin.' });
        }

        res.json({ success: true, message: 'User deleted successfully.' });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * GET /api/users/dashboard (Admin)
 * Get dashboard analytics
 */
const getDashboard = async (req, res) => {
    try {
        // Total counts
        const [totalProducts] = await pool.query('SELECT COUNT(*) as count FROM products WHERE is_active = 1');
        const [totalCustomers] = await pool.query('SELECT COUNT(*) as count FROM users WHERE role = "customer"');
        const [totalOrders] = await pool.query('SELECT COUNT(*) as count FROM orders');
        const [totalRevenue] = await pool.query('SELECT COALESCE(SUM(total_amount), 0) as total FROM orders WHERE status != "cancelled"');

        // Recent orders
        const [recentOrders] = await pool.query(
            `SELECT o.id, o.total_amount, o.status, o.created_at, u.name as customer_name
             FROM orders o LEFT JOIN users u ON o.user_id = u.id
             ORDER BY o.created_at DESC LIMIT 10`
        );

        // Orders by status
        const [ordersByStatus] = await pool.query(
            `SELECT status, COUNT(*) as count FROM orders GROUP BY status`
        );

        // Daily sales (last 30 days)
        const [dailySales] = await pool.query(
            `SELECT DATE(created_at) as date, 
                    COUNT(*) as orders, 
                    COALESCE(SUM(total_amount), 0) as revenue
             FROM orders WHERE status != 'cancelled' AND created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
             GROUP BY DATE(created_at) ORDER BY date`
        );

        // Monthly sales (last 12 months)
        const [monthlySales] = await pool.query(
            `SELECT DATE_FORMAT(created_at, '%Y-%m') as month, 
                    COUNT(*) as orders, 
                    COALESCE(SUM(total_amount), 0) as revenue
             FROM orders WHERE status != 'cancelled' AND created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
             GROUP BY DATE_FORMAT(created_at, '%Y-%m') ORDER BY month`
        );

        // Top selling products
        const [topProducts] = await pool.query(
            `SELECT p.id, p.name, p.image, p.price, SUM(oi.quantity) as total_sold, SUM(oi.quantity * oi.price) as total_revenue
             FROM order_items oi
             JOIN products p ON oi.product_id = p.id
             JOIN orders o ON oi.order_id = o.id
             WHERE o.status != 'cancelled'
             GROUP BY p.id ORDER BY total_sold DESC LIMIT 10`
        );

        // Low stock products
        const [lowStock] = await pool.query(
            'SELECT id, name, stock, image FROM products WHERE stock <= 10 AND is_active = 1 ORDER BY stock ASC LIMIT 10'
        );

        // Recent customers
        const [recentCustomers] = await pool.query(
            'SELECT id, name, email, created_at FROM users WHERE role = "customer" ORDER BY created_at DESC LIMIT 5'
        );

        // Today's stats
        const [todayOrders] = await pool.query(
            `SELECT COUNT(*) as count, COALESCE(SUM(total_amount), 0) as revenue 
             FROM orders WHERE DATE(created_at) = CURDATE() AND status != 'cancelled'`
        );

        // Pending orders count
        const [pendingOrders] = await pool.query(
            'SELECT COUNT(*) as count FROM orders WHERE status = "pending"'
        );

        // Unread messages
        const [unreadMessages] = await pool.query(
            'SELECT COUNT(*) as count FROM contact_messages WHERE is_read = 0'
        );

        res.json({
            success: true,
            data: {
                stats: {
                    totalProducts: totalProducts[0].count,
                    totalCustomers: totalCustomers[0].count,
                    totalOrders: totalOrders[0].count,
                    totalRevenue: totalRevenue[0].total,
                    todayOrders: todayOrders[0].count,
                    todayRevenue: todayOrders[0].revenue,
                    pendingOrders: pendingOrders[0].count,
                    unreadMessages: unreadMessages[0].count
                },
                recentOrders,
                ordersByStatus,
                dailySales,
                monthlySales,
                topProducts,
                lowStock,
                recentCustomers
            }
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * POST /api/users/contact
 * Submit contact message (public)
 */
const submitContact = async (req, res) => {
    try {
        const { name, email, phone, subject, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({ success: false, message: 'Name, email and message are required.' });
        }

        await pool.query(
            'INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)',
            [name, email, phone || null, subject || null, message]
        );

        res.status(201).json({ success: true, message: 'Your message has been sent. We will get back to you soon!' });
    } catch (error) {
        console.error('Contact submit error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * GET /api/users/messages (Admin)
 * Get contact messages
 */
const getMessages = async (req, res) => {
    try {
        const [messages] = await pool.query('SELECT * FROM contact_messages ORDER BY created_at DESC');
        res.json({ success: true, data: messages });
    } catch (error) {
        console.error('Get messages error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

/**
 * PUT /api/users/messages/:id/read (Admin)
 */
const markMessageRead = async (req, res) => {
    try {
        await pool.query('UPDATE contact_messages SET is_read = 1 WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Message marked as read.' });
    } catch (error) {
        console.error('Mark read error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

module.exports = {
    getUsers, toggleBlockUser, deleteUser, getDashboard,
    submitContact, getMessages, markMessageRead
};
