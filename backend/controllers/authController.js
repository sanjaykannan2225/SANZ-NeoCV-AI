/* ============================================================
   SANZ NeoCV AI — controllers/authController.js
   Handles user registration, login, and JWT generation
   ============================================================ */

const jwt  = require('jsonwebtoken');
const User = require('../models/User');

/* ── Helper: generate signed JWT ── */
function generateToken(userId) {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

/* ── Helper: send token response ── */
function sendTokenResponse(user, statusCode, res) {
  const token = generateToken(user._id);
  res.status(statusCode).json({
    success: true,
    token,
    user: user.toPublicJSON(),
  });
}

/* ══════════════════════════════════════
   @route   POST /api/register
   @desc    Register a new user
   @access  Public
══════════════════════════════════════ */
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    /* ── Validate required fields ── */
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password.',
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters.',
      });
    }

    /* ── Check for duplicate email ── */
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    /* ── Create user (password hashed by pre-save hook) ── */
    const user = await User.create({
      name:  name.trim(),
      email: email.toLowerCase().trim(),
      password,
    });

    console.log(`✅ New user registered: ${user.email}`);

    /* ── Return token so user can be auto-logged in ── */
    sendTokenResponse(user, 201, res);

  } catch (error) {
    /* Mongoose validation error */
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    console.error('Register Error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
};

/* ══════════════════════════════════════
   @route   POST /api/login
   @desc    Authenticate user and return JWT
   @access  Public
══════════════════════════════════════ */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    /* ── Validate ── */
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your email and password.',
      });
    }

    /* ── Find user (explicitly select password for comparison) ── */
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    /* ── Compare password ── */
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    console.log(`✅ User logged in: ${user.email}`);
    sendTokenResponse(user, 200, res);

  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
};

/* ══════════════════════════════════════
   @route   GET /api/me
   @desc    Get currently logged-in user profile
   @access  Private (requires JWT)
══════════════════════════════════════ */
const getMe = async (req, res) => {
  try {
    // req.user is populated by authMiddleware
    res.status(200).json({
      success: true,
      user: req.user.toPublicJSON(),
    });
  } catch (error) {
    console.error('GetMe Error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { register, login, getMe };
