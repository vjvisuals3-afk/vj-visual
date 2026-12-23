const express = require('express');
const router = express.Router();
const {
  getPortfolioItems,
  createPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem,
} = require('../controllers/portfolioController');
const { protect } = require('../middleware/auth');
const { handlePortfolioUpload } = require('../middleware/uploadMiddleware');

// Public route to display portfolio items
router.get('/', getPortfolioItems);

// Protected admin routes (multipart file uploads)
router.post('/', protect, handlePortfolioUpload, createPortfolioItem);
router.put('/:id', protect, handlePortfolioUpload, updatePortfolioItem);
router.delete('/:id', protect, deletePortfolioItem);

module.exports = router;
