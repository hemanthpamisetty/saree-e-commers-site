const { pool } = require('../config/db');
const { createNotification } = require('./notificationController');

exports.createMessage = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const [result] = await pool.query(
      'INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)',
      [name, email, subject, message]
    );

    res.status(201).json({ success: true, message: 'Message sent successfully', data: { id: result.insertId } });

    // Trigger admin notification
    createNotification('new_message', 'New Contact Message', `${name} sent a message: "${subject}"`, '/admin/messages');
  } catch (error) {
    console.error('Error creating message:', error);
    res.status(500).json({ success: false, message: 'Server error while sending message' });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const [messages] = await pool.query('SELECT * FROM contact_messages ORDER BY created_at DESC');
    res.json({ success: true, data: messages });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ success: false, message: 'Server error while fetching messages' });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('UPDATE contact_messages SET is_read = TRUE WHERE id = ?', [id]);
    res.json({ success: true, message: 'Message marked as read' });
  } catch (error) {
    console.error('Error updating message:', error);
    res.status(500).json({ success: false, message: 'Server error while updating message' });
  }
};

exports.deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM contact_messages WHERE id = ?', [id]);
    res.json({ success: true, message: 'Message deleted successfully' });
  } catch (error) {
    console.error('Error deleting message:', error);
    res.status(500).json({ success: false, message: 'Server error while deleting message' });
  }
};
