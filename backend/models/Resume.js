/* ============================================================
   SANZ NeoCV AI — models/Resume.js
   Mongoose schema for uploaded and analyzed resumes
   ============================================================ */

const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
  {
    /* ── File Info ── */
    filename: {
      type: String,
      required: true,
      trim: true,
    },

    originalName: {
      type: String,
      trim: true,
    },

    fileSize: {
      type: Number,
      default: 0,
    },

    filePath: {
      type: String,
      trim: true,
    },

    /* ── Parsed Content ── */
    extractedText: {
      type: String,
      default: '',
    },

    /* ── AI Analysis Results ── */
    skills: {
      type: [String],
      default: [],
    },

    missingSkills: {
      type: [String],
      default: [],
    },

    suggestions: {
      type: [String],
      default: [],
    },

    atsScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },

    /* ── Score Breakdown ── */
    scoreBreakdown: {
      skills: { type: Number, default: 0 },
      keywords: { type: Number, default: 0 },
      experience: { type: Number, default: 0 },
      education: { type: Number, default: 0 },
      projects: { type: Number, default: 0 },
    },

    /* ── Target Role ── */
    targetRole: {
      type: String,
      default: 'general',
      trim: true,
    },

    /* ── Status ── */
status: {
  type: String,
  enum: ['pending', 'analyzed', 'failed'],
  default: 'pending'
},
  },
  {
    timestamps: true,
  }
);

/* ── Public Summary ── */
resumeSchema.methods.toSummaryJSON = function () {
  return {
    id: this._id,
    filename: this.filename,
    originalName: this.originalName,
    skills: this.skills,
    missingSkills: this.missingSkills,
    suggestions: this.suggestions,
    atsScore: this.atsScore,
    scoreBreakdown: this.scoreBreakdown,
    targetRole: this.targetRole,
    status: this.status,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('Resume', resumeSchema);