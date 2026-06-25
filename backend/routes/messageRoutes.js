const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/', messageController.createMessage);
router.get('/', protect, adminOnly, messageController.getMessages);
router.put('/:id/read', protect, adminOnly, messageController.markAsRead);
router.delete('/:id', protect, adminOnly, messageController.deleteMessage);

module.exports = router;
