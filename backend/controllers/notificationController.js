const { pool } = require('../config/db');

// Helper to create a notification
const createNotification = async (type, title, message, link = null) => {
  try {
    await pool.query(
      'INSERT INTO admin_notifications (type, title, message, link) VALUES (?, ?, ?, ?)',
      [type, title, message, link]
    );
  } catch (err) {
    console.error('Error creating notification:', err);
  }
};

// GET /api/notifications
const getNotifications = async (req, res) => {
  try {
    const [notifications] = await pool.query(
      'SELECT * FROM admin_notifications ORDER BY created_at DESC LIMIT 50'
    );
    const [unreadCount] = await pool.query(
      'SELECT COUNT(*) as count FROM admin_notifications WHERE is_read = FALSE'
    );
    res.json({ success: true, data: { notifications, unreadCount: unreadCount[0].count } });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT /api/notifications/:id/read
const markAsRead = async (req, res) => {
  try {
    await pool.query('UPDATE admin_notifications SET is_read = TRUE WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT /api/notifications/read-all
const markAllAsRead = async (req, res) => {
  try {
    await pool.query('UPDATE admin_notifications SET is_read = TRUE');
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// DELETE /api/notifications/:id
const deleteNotification = async (req, res) => {
  try {
    await pool.query('DELETE FROM admin_notifications WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { createNotification, getNotifications, markAsRead, markAllAsRead, deleteNotification };
