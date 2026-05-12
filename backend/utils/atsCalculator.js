/* ============================================================
   SANZ NeoCV AI — utils/atsCalculator.js
   Calculates ATS score (0–100) from extracted resume text
   and skill analysis data.

   Score Breakdown:
     Skills     → 40 marks
     Experience → 20 marks
     Projects   → 20 marks
     Education  → 10 marks
     Keywords   → 10 marks
   ============================================================ */

/* ══════════════════════════════════════
   KEYWORD SETS for section detection
══════════════════════════════════════ */
const EXPERIENCE_KEYWORDS = [
  'experience', 'work experience', 'employment', 'work history',
  'professional experience', 'internship', 'intern', 'job', 'position',
  'role', 'responsibilities', 'worked at', 'employed', 'full-time',
  'part-time', 'freelance', 'contract',
];

const EDUCATION_KEYWORDS = [
  'education', 'academic', 'degree', 'bachelor', 'master', 'phd',
  'b.tech', 'b.e', 'm.tech', 'mba', 'bsc', 'msc', 'diploma',
  'university', 'college', 'institute', 'school', 'graduated',
  'graduation', 'cgpa', 'gpa', 'grade',
];

const PROJECT_KEYWORDS = [
  'project', 'projects', 'portfolio', 'built', 'developed', 'created',
  'implemented', 'designed', 'launched', 'github', 'deployed', 'application',
  'app', 'website', 'system', 'tool', 'platform',
];

const ATS_POWER_KEYWORDS = [
  'achieved', 'improved', 'increased', 'reduced', 'delivered', 'led',
  'managed', 'collaborated', 'optimized', 'developed', 'designed',
  'implemented', 'deployed', 'automated', 'scaled', 'migrated',
  'built', 'launched', 'integrated', 'maintained', 'monitored',
  'responsible', 'proficient', 'expertise', 'certified', 'award',
  'recognition', 'published', 'open source', 'contribution',
];

/* ── Helper: count keyword hits in text ── */
function countHits(text, keywords) {
  const lower = text.toLowerCase();
  return keywords.filter(kw => lower.includes(kw.toLowerCase())).length;
}

/* ── Helper: check if section exists ── */
function hasSection(text, keywords) {
  return countHits(text, keywords) > 0;
}

/* ══════════════════════════════════════
   SUGGESTIONS DATABASE
   Keyed by issue type, each returns a tip string
══════════════════════════════════════ */
const SUGGESTION_TEMPLATES = {
  noSkills: () =>
    'Add a dedicated Skills section listing all programming languages, frameworks, and tools you know. ATS systems heavily scan for these.',

  fewSkills: (missing) =>
    `Your resume lists only a few technical skills. Consider adding: ${missing.slice(0, 5).join(', ')} to improve your match rate.`,

  missingSkills: (missing, role) =>
    `For a ${formatRole(role)} role, these skills are commonly required but not found: ${missing.slice(0, 4).join(', ')}. Add them if applicable.`,

  noExperience: () =>
    'Add a Work Experience or Internship section with your role title, company, dates, and 2–3 bullet points describing your contributions.',

  noProjects: () =>
    'Include a Projects section with 2–3 projects, describing the tech stack used, your role, and a link to GitHub or a live demo.',

  noEducation: () =>
    'Add an Education section with your degree, institution name, year of graduation, and CGPA or GPA.',

  noQuantification: () =>
    'Quantify your achievements with numbers. e.g., "Improved API response time by 35%", "Handled 10,000+ daily users", "Reduced bug count by 60%".',

  noActionVerbs: () =>
    'Start each bullet point with strong action verbs: Developed, Implemented, Built, Designed, Optimized, Led, Automated, Deployed.',

  lowKeywords: () =>
    'Include industry-specific keywords from the job description. ATS filters often require an exact keyword match.',

  noContact: () =>
    'Ensure your contact information (email, LinkedIn, GitHub, phone) is clearly visible at the top of your resume.',

  noSummary: () =>
    'Add a Professional Summary (2–3 lines) at the top that highlights your key skills, years of experience, and career goal.',

  greatScore: () =>
    'Your resume is well-optimized! Keep it updated with new skills, certifications, and project links to maintain a high ATS score.',

  addCertifications: () =>
    'Add relevant certifications (AWS, Google, Meta, Coursera, etc.) to boost credibility and ATS keyword density.',

  formatTip: () =>
    'Use standard section headings (Skills, Experience, Education, Projects) — ATS parsers rely on these exact headings to categorize content.',
};

function formatRole(role) {
  if (!role || role === 'general') return 'target';
  return role.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
}

/* ══════════════════════════════════════
   MAIN EXPORT: calculateATS
   @param {string}   text          — extracted resume text
   @param {string[]} detectedSkills — skills found by skillExtractor
   @param {string[]} missingSkills  — skills absent for target role
   @param {string}   targetRole    — e.g. 'frontend', 'backend'
   @returns {Object} { atsScore, scoreBreakdown, suggestions }
══════════════════════════════════════ */
function calculateATS(text, detectedSkills = [], missingSkills = [], targetRole = 'general') {
  if (!text) {
    return {
      atsScore:       0,
      scoreBreakdown: { skills: 0, experience: 0, projects: 0, education: 0, keywords: 0 },
      suggestions:    [SUGGESTION_TEMPLATES.noSkills()],
    };
  }

  const lower = text.toLowerCase();

  /* ── 1. SKILLS SCORE (0–40) ── */
  let skillsScore = 0;
  const totalRequired = Math.max(missingSkills.length + detectedSkills.length, 1);
  const matchRatio    = detectedSkills.length / totalRequired;

  // Base: proportional to how many required skills are detected
  skillsScore = Math.round(matchRatio * 40);
  // Bonus: raw skill count (up to 10 extra, capped at 40 total)
  const rawBonus = Math.min(Math.floor(detectedSkills.length / 3), 10);
  skillsScore    = Math.min(40, skillsScore + rawBonus);

  /* ── 2. EXPERIENCE SCORE (0–20) ── */
  let experienceScore = 0;
  if (hasSection(lower, EXPERIENCE_KEYWORDS)) {
    experienceScore += 12; // Has experience section
    // Bonus for quantified achievements
    if (/\d+\s*%/i.test(text))                  experienceScore += 4; // % figures
    if (/\d+\s*(years?|months?|yrs?)/i.test(text)) experienceScore += 4; // duration
  }
  experienceScore = Math.min(20, experienceScore);

  /* ── 3. PROJECTS SCORE (0–20) ── */
  let projectsScore = 0;
  if (hasSection(lower, PROJECT_KEYWORDS)) {
    projectsScore += 12;
    if (/github\.com|gitlab\.com|bitbucket/i.test(text)) projectsScore += 4; // live links
    if (/deployed|live|production|vercel|netlify/i.test(text)) projectsScore += 4;
  }
  projectsScore = Math.min(20, projectsScore);

  /* ── 4. EDUCATION SCORE (0–10) ── */
  let educationScore = 0;
  if (hasSection(lower, EDUCATION_KEYWORDS)) {
    educationScore += 7;
    if (/cgpa|gpa|\d+\.\d+/i.test(text)) educationScore += 3; // GPA present
  }
  educationScore = Math.min(10, educationScore);

  /* ── 5. KEYWORD SCORE (0–10) ── */
  const keywordHits  = countHits(lower, ATS_POWER_KEYWORDS);
  let keywordScore   = Math.min(10, Math.round((keywordHits / ATS_POWER_KEYWORDS.length) * 40));

  /* ── FINAL SCORE ── */
  const rawScore  = skillsScore + experienceScore + projectsScore + educationScore + keywordScore;
  const atsScore  = Math.min(100, Math.max(0, rawScore));

  /* ══════════════════════════════════
     GENERATE SUGGESTIONS
  ══════════════════════════════════ */
  const suggestions = [];

  // Skills feedback
  if (detectedSkills.length === 0) {
    suggestions.push(SUGGESTION_TEMPLATES.noSkills());
  } else if (detectedSkills.length < 5) {
    suggestions.push(SUGGESTION_TEMPLATES.fewSkills(missingSkills));
  } else if (missingSkills.length > 0) {
    suggestions.push(SUGGESTION_TEMPLATES.missingSkills(missingSkills, targetRole));
  }

  // Section feedback
  if (!hasSection(lower, EXPERIENCE_KEYWORDS)) {
    suggestions.push(SUGGESTION_TEMPLATES.noExperience());
  }
  if (!hasSection(lower, PROJECT_KEYWORDS)) {
    suggestions.push(SUGGESTION_TEMPLATES.noProjects());
  }
  if (!hasSection(lower, EDUCATION_KEYWORDS)) {
    suggestions.push(SUGGESTION_TEMPLATES.noEducation());
  }

  // Writing quality feedback
  if (!/\d+\s*%/i.test(text)) {
    suggestions.push(SUGGESTION_TEMPLATES.noQuantification());
  }
  if (keywordHits < 5) {
    suggestions.push(SUGGESTION_TEMPLATES.noActionVerbs());
  }
  if (keywordScore < 5) {
    suggestions.push(SUGGESTION_TEMPLATES.lowKeywords());
  }

  // Structural feedback
  if (!/email|@|linkedin|github|phone|\+\d/i.test(text)) {
    suggestions.push(SUGGESTION_TEMPLATES.noContact());
  }
  if (!/summary|objective|profile|about/i.test(lower)) {
    suggestions.push(SUGGESTION_TEMPLATES.noSummary());
  }
  if (!/certif|certificate|certification|coursera|udemy|aws certified/i.test(lower)) {
    suggestions.push(SUGGESTION_TEMPLATES.addCertifications());
  }

  // Always add format tip + high-score tip
  suggestions.push(SUGGESTION_TEMPLATES.formatTip());
  if (atsScore >= 80) {
    suggestions.push(SUGGESTION_TEMPLATES.greatScore());
  }

  return {
    atsScore,
    scoreBreakdown: {
      skills:     skillsScore,
      experience: experienceScore,
      projects:   projectsScore,
      education:  educationScore,
      keywords:   keywordScore,
    },
    suggestions: suggestions.slice(0, 8), // Return max 8 suggestions
  };
}

module.exports = calculateATS;