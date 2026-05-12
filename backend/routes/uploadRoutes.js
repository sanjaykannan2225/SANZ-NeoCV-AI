/* ============================================================
   SANZ NeoCV AI — routes/uploadRoutes.js
   Resume upload and deletion routes
   ============================================================ */

const express = require('express');
const router  = express.Router();

const { uploadMiddleware, uploadResume, deleteResume } = require('../controllers/uploadController');
const { optionalAuth } = require('../middleware/authMiddleware');

/* ── POST /api/upload ──
   optionalAuth: logged-in users get their resume saved to account;
   guests can still use the tool without an account               */
router.post(
  '/upload',
  optionalAuth,
  (req, res, next) => {
    /* Run multer middleware and catch its errors gracefully */
    uploadMiddleware(req, res, (err) => {
      if (err) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(413).json({
            success: false,
            message: 'File too large. Maximum size is 5 MB.',
          });
        }
        return res.status(400).json({
          success: false,
          message: err.message || 'File upload error.',
        });
      }
      next();
    });
  },
  uploadResume
);

/* ── DELETE /api/upload/:id  (protected) ── */
router.delete('/upload/:id', deleteResume);

module.exports = router;
