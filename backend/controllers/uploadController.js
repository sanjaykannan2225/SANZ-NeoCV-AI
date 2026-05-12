/* ============================================================
   SANZ NeoCV AI — controllers/uploadController.js
   Handles PDF resume upload via multer and text extraction
   via pdf-parse. Saves initial Resume document to MongoDB.
   ============================================================ */

const path    = require('path');
const fs      = require('fs');
const multer  = require('multer');
const pdfParse = require('pdf-parse');
const Resume  = require('../models/Resume');
const {
  extractSkills
} = require('../utils/skillExtractor');

const calculateATS = require('../utils/atsCalculator');

/* ══════════════════════════════════════
   MULTER CONFIGURATION
   - Stores files in /backend/uploads/
   - Accepts PDF only
   - Max size: 5 MB
══════════════════════════════════════ */

/* ── Ensure uploads folder exists ── */
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

/* ── Storage engine: disk ── */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    // Unique filename: userId-timestamp-originalname
    const userId  = req.user ? req.user._id : 'guest';
    const stamp   = Date.now();
    const safeName = file.originalname.replace(/[^a-z0-9.\-_]/gi, '_').toLowerCase();
    cb(null, `${userId}-${stamp}-${safeName}`);
  },
});

/* ── File filter: PDF only ── */
const fileFilter = (req, file, cb) => {
  if (
    file.mimetype === 'application/pdf' ||
    path.extname(file.originalname).toLowerCase() === '.pdf'
  ) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are accepted.'), false);
  }
};

/* ── Multer instance ── */
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

/* ── Export middleware for route to use ── */
const uploadMiddleware = upload.single('resume'); // field name must be 'resume'

/* ══════════════════════════════════════
   @route   POST /api/upload
   @desc    Upload PDF resume, extract text, save to DB
   @access  Public (optionalAuth used in route)
══════════════════════════════════════ */
const uploadResume = async (req, res) => {
  /* ── Multer runs before this; req.file is available ── */
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'No file uploaded. Please attach a PDF file with field name "resume".',
    });
  }

  try {
    /* ── Extract text from PDF ── */
    const filePath = req.file.path;
    let extractedText = '';

    try {
      const dataBuffer = fs.readFileSync(filePath);
      const pdfData    = await pdfParse(dataBuffer);
      extractedText    = pdfData.text || '';
    } catch (parseError) {
      console.warn('PDF parse warning (continuing):', parseError.message);
      extractedText = ''; // Continue even if PDF has issues
    }

    /* ── Extract skills ── */
const skillData = extractSkills(extractedText);

const skills = skillData.detectedSkills;

/* ── Calculate ATS ── */
const atsResult = calculateATS(
  extractedText,
  skills,
  [],
  req.body.targetRole || 'general'
);

const resumeDoc = await Resume.create({
  filename: req.file.filename,

  originalName: req.file.originalname,

  fileSize: req.file.size,

  filePath: req.file.path,

  extractedText: extractedText.slice(0, 50000),

  targetRole: req.body.targetRole || 'general',

  skills: skills,

  missingSkills: atsResult.missingSkills || [],

  suggestions: atsResult.suggestions || [],

  atsScore: atsResult.atsScore || 0,

  scoreBreakdown: atsResult.scoreBreakdown || {},

  status: 'analyzed',
});

    console.log(`📄 Resume uploaded: ${req.file.filename} (${req.file.size} bytes)`);

    res.status(200).json({
      success:      true,
      message:      'Resume uploaded and parsed successfully.',
      resumeId:     resumeDoc._id,
      filename:     req.file.filename,
      originalName: req.file.originalname,
      fileSize:     req.file.size,
      textLength:   extractedText.length,
      skills,
atsScore: atsResult.atsScore,
suggestions: atsResult.suggestions,
      // Return first 500 chars as preview
      textPreview:  extractedText.slice(0, 500),
    });

  } catch (error) {
    console.error('Upload Controller Error:', error);
    // Clean up uploaded file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ success: false, message: 'Server error during file upload.' });
  }
};

/* ══════════════════════════════════════
   @route   DELETE /api/upload/:id
   @desc    Delete an uploaded resume file and DB record
   @access  Private
══════════════════════════════════════ */
const deleteResume = async (req, res) => {
  try {
const resumeId = req.params.id;

if (!resumeId) {
  return res.status(400).json({
    success: false,
    message: 'Resume ID missing.',
  });
}

const resume = await Resume.findOne({ _id: resumeId });
    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found.',
      });
    }

    // Remove file from disk
    if (resume.filePath && fs.existsSync(resume.filePath)) {
      fs.unlinkSync(resume.filePath);
    }

    // Delete from MongoDB
await Resume.findOneAndDelete({ _id: resumeId });

    res.status(200).json({
      success: true,
      message: 'Resume deleted successfully.',
    });

  } catch (error) {
    console.error('Delete Resume Error:', error);

    res.status(500).json({
      success: false,
      message: 'Server error during deletion.',
    });
  }
};

module.exports = { uploadMiddleware, uploadResume, deleteResume };
