/* ============================================================
   SANZ NeoCV AI — controllers/analysisController.js
   Runs AI analysis: skill extraction + ATS scoring + suggestions.
   Saves results back to MongoDB Resume document.
   ============================================================ */

const Resume           = require('../models/Resume');
const { extractSkills }  = require('../utils/skillExtractor');
const { calculateATS }   = require('../utils/atsCalculator');

/* ══════════════════════════════════════
   @route   POST /api/analyze
   @desc    Analyze an uploaded resume by ID
   @body    { resumeId, targetRole }
   @access  Public (optionalAuth)
══════════════════════════════════════ */
const analyzeResume = async (req, res) => {
  try {
    const { resumeId, targetRole = 'general' } = req.body;

    if (!resumeId) {
      return res.status(400).json({
        success: false,
        message: 'resumeId is required.',
      });
    }

    /* ── Fetch resume document ── */
    const resume = await Resume.findById(resumeId);
    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found. Please upload again.',
      });
    }

    /* ── Optional: verify ownership ── */
    if (req.user && resume.userId && resume.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to analyze this resume.',
      });
    }

    const text = resume.extractedText || '';

    if (!text || text.trim().length < 20) {
      // Mark as failed and return helpful message
      resume.status = 'failed';
      await resume.save();
      return res.status(422).json({
        success: false,
        message: 'Could not extract readable text from the PDF. Try a text-based (non-scanned) PDF.',
      });
    }

    /* ── Step 1: Extract skills ── */
    const {
      detectedSkills,
      missingSkills,
      categories,
    } = extractSkills(text, targetRole);

    /* ── Step 2: Calculate ATS score ── */
    const {
      atsScore,
      scoreBreakdown,
      suggestions,
    } = calculateATS(text, detectedSkills, missingSkills, targetRole);

    /* ── Step 3: Save results to MongoDB ── */
    resume.skills         = detectedSkills;
    resume.missingSkills  = missingSkills;
    resume.suggestions    = suggestions;
    resume.atsScore       = atsScore;
    resume.scoreBreakdown = scoreBreakdown;
    resume.targetRole     = targetRole;
    resume.status         = 'analyzed';
    await resume.save();

    console.log(`✅ Resume analyzed: ID=${resumeId} | ATS=${atsScore}% | Skills=${detectedSkills.length}`);

    /* ── Respond with full analysis ── */
    res.status(200).json({
      success:       true,
      resumeId:      resume._id,
      filename:      resume.filename,
      originalName:  resume.originalName,
      targetRole,
      atsScore,
      scoreBreakdown,
      skills:        detectedSkills,
      missingSkills,
      suggestions,
      skillCategories: categories,
      extractedText: text.slice(0, 2000), // preview only
      analyzedAt:    new Date().toISOString(),
    });

  } catch (error) {
    console.error('Analysis Controller Error:', error);
    res.status(500).json({ success: false, message: 'Server error during analysis.' });
  }
};

/* ══════════════════════════════════════
   @route   GET /api/history
   @desc    Get all resumes analyzed by the logged-in user
   @access  Private
══════════════════════════════════════ */
const getHistory = async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip  = (page - 1) * limit;

    const [resumes, total] = await Promise.all([
      Resume.find({ userId: req.user._id })
        .sort({ createdAt: -1 })        // newest first
        .skip(skip)
        .limit(limit)
        .select('-extractedText -filePath'), // exclude large fields
      Resume.countDocuments({ userId: req.user._id }),
    ]);

    res.status(200).json({
      success: true,
      total,
      page,
      pages:   Math.ceil(total / limit),
      resumes: resumes.map(r => r.toSummaryJSON()),
    });

  } catch (error) {
    console.error('History Error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching history.' });
  }
};

/* ══════════════════════════════════════
   @route   GET /api/result/:id
   @desc    Get a single resume analysis result by ID
   @access  Private
══════════════════════════════════════ */
const getResult = async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id).select('-filePath');

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found.' });
    }

    // Ownership check
    if (resume.userId && resume.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    res.status(200).json({ success: true, resume: resume.toSummaryJSON() });

  } catch (error) {
    console.error('Get Result Error:', error);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

/* ══════════════════════════════════════
   @route   POST /api/analyze/text
   @desc    Analyze raw resume text directly (no file upload needed)
   @body    { text, targetRole }
   @access  Public
══════════════════════════════════════ */
const analyzeText = async (req, res) => {
  try {
    const { text, targetRole = 'general' } = req.body;

    if (!text || text.trim().length < 20) {
      return res.status(400).json({
        success: false,
        message: 'Please provide resume text with at least 20 characters.',
      });
    }

    const { detectedSkills, missingSkills, categories } = extractSkills(text, targetRole);
    const { atsScore, scoreBreakdown, suggestions }     = calculateATS(text, detectedSkills, missingSkills, targetRole);

    res.status(200).json({
      success: true,
      targetRole,
      atsScore,
      scoreBreakdown,
      skills:         detectedSkills,
      missingSkills,
      suggestions,
      skillCategories:categories,
      analyzedAt:     new Date().toISOString(),
    });

  } catch (error) {
    console.error('Analyze Text Error:', error);
    res.status(500).json({ success: false, message: 'Server error during text analysis.' });
  }
};

module.exports = { analyzeResume, getHistory, getResult, analyzeText };
