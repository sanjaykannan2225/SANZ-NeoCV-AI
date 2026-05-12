/* ============================================================
   SANZ NeoCV AI — routes/analysisRoutes.js
   Resume analysis, result retrieval, and history routes
   ============================================================ */

const express = require('express');
const router  = express.Router();

const {
  analyzeResume,
  getHistory,
  getResult,
  analyzeText,
} = require('../controllers/analysisController');

const { protect, optionalAuth } = require('../middleware/authMiddleware');

/* ── POST /api/analyze
   Analyze an uploaded resume by its MongoDB ID
   Works for guests (optionalAuth) and logged-in users ── */
router.post('/analyze', optionalAuth, analyzeResume);

/* ── POST /api/analyze/text
   Directly analyze pasted resume text (no file needed) ── */
router.post('/analyze/text', optionalAuth, analyzeText);

/* ── GET /api/history
   Get the logged-in user's resume history (protected) ── */
router.get('/history', protect, getHistory);

/* ── GET /api/result/:id
   Get a single analysis result by resume ID (protected) ── */
router.get('/result/:id', protect, getResult);

module.exports = router;
