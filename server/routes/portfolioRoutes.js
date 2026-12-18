const express = require('express');
const router = express.Router();
const {
  getPortfolioItems,
  createPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem,
} = require('../controllers/portfolioController');
const { protect } = require('../middleware/auth');

// Public route to display portfolio items
router.get('/', getPortfolioItems);

// Protected admin routes
router.post('/', protect, createPortfolioItem);
router.put('/:id', protect, updatePortfolioItem);
router.delete('/:id', protect, deletePortfolioItem);

module.exports = router;