/* ============================================================
   SANZ NeoCV AI — routes/authRoutes.js
   Authentication routes: register, login, profile
   ============================================================ */

const express = require('express');
const router  = express.Router();

const { register, login, getMe } = require('../controllers/authController');
const { protect }                = require('../middleware/authMiddleware');

/* ── POST /api/register ── */
router.post('/register', register);

/* ── POST /api/login ── */
router.post('/login', login);

/* ── GET /api/me  (protected) ── */
router.get('/me', protect, getMe);

module.exports = router;
