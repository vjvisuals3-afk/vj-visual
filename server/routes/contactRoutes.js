const express = require('express');
const router = express.Router();
const {
  submitMessage,
  getMessages,
  markAsRead,
  deleteMessage,
} = require('../controllers/contactController');
const { protect } = require('../middleware/auth');

// Public route for contact form submissions
router.post('/', submitMessage);

// Protected admin routes
router.get('/', protect, getMessages);
router.patch('/:id/read', protect, markAsRead);
router.delete('/:id', protect, deleteMessage);

module.exports = router;