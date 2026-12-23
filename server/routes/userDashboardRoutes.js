const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getUserMe,
} = require('../controllers/userAuthController');
const {
  getDashboardSummary,
  createUpload,
  createEditRequest,
  markNotificationsRead,
} = require('../controllers/userDashboardController');
const authMiddleware = require('../middleware/authMiddleware');

// Public customer auth routes
router.post('/register', registerUser);
router.post('/login', loginUser);

// All routes below require a valid customer JWT (role: 'user')
router.use(authMiddleware);

router.get('/me', getUserMe);
router.get('/dashboard', getDashboardSummary);
router.post('/uploads', createUpload);
router.post('/requests', createEditRequest);
router.patch('/notifications/read', markNotificationsRead);

module.exports = router;
