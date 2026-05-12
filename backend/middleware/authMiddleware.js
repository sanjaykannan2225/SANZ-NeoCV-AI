/* ============================================================
   SANZ NeoCV AI — middleware/authMiddleware.js
   Verifies JWT token on protected routes.
   Attaches decoded user to req.user.
   ============================================================ */

const jwt  = require('jsonwebtoken');
const User = require('../models/User');

/**
 * protect — middleware for routes that require authentication
 * Usage: router.get('/route', protect, controller)
 */
const protect = async (req, res, next) => {
  try {
    /* ── 1. Extract token from Authorization header ── */
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
    }

    const token = authHeader.split(' ')[1];

    /* ── 2. Verify the token ── */
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      const msg = err.name === 'TokenExpiredError'
        ? 'Token has expired. Please login again.'
        : 'Invalid token. Please login again.';
      return res.status(401).json({ success: false, message: msg });
    }

    /* ── 3. Find user from decoded ID ── */
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User no longer exists.',
      });
    }

    /* ── 4. Attach user to request ── */
    req.user = user;
    next();

  } catch (error) {
    console.error('Auth Middleware Error:', error);
    res.status(500).json({ success: false, message: 'Server error in authentication.' });
  }
};

/**
 * optionalAuth — attaches user if token present, but does NOT block if missing.
 * Useful for endpoints that work for both guests and logged-in users.
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      req.user = null;
      return next();
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    next();
  } catch {
    req.user = null;
    next();
  }
};

/**
 * adminOnly — restricts route to users with role === 'admin'
 * Must be used AFTER protect middleware
 */
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  res.status(403).json({ success: false, message: 'Admin access required.' });
};

module.exports = { protect, optionalAuth, adminOnly };
