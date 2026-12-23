const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateUserToken = (id) => {
  return jwt.sign({ id, role: 'user' }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || '',
  role: 'user',
});

// @desc    Register a new customer account
// @route   POST /api/user/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body || {};

    if (!name || !String(name).trim() || !email || !String(email).trim() || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    // Explicitly force role: 'user' to prevent privilege escalation
    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      phone: phone ? String(phone).trim() : '',
      password: String(password),
      role: 'user',
    });

    res.status(201).json({
      token: generateUserToken(user._id),
      user: formatUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }
    next(error);
  }
};

// @desc    Authenticate customer and return JWT
// @route   POST /api/user/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !String(email).trim() || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user || !(await user.matchPassword(String(password)))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      token: generateUserToken(user._id),
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get authenticated customer profile
// @route   GET /api/user/me
// @access  Private (Customer)
const getUserMe = async (req, res) => {
  res.json(formatUser(req.user));
};

module.exports = { registerUser, loginUser, getUserMe };
