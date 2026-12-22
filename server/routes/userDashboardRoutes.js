const express = require('express');
const router = express.Router();
const {
  getDashboardSummary,
  createUpload,
  createEditRequest,
  markNotificationsRead,
} = require('../controllers/userDashboardController');

// Replace with your existing JWT auth middleware path inside server/middleware/
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/dashboard', getDashboardSummary);
router.post('/uploads', createUpload);
router.post('/requests', createEditRequest);
router.patch('/notifications/read', markNotificationsRead);

module.exports = router;