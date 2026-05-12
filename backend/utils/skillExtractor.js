/* ============================================================
   SANZ NeoCV AI — utils/skillExtractor.js
   Scans extracted resume text and returns detected skills.
   Supports 100+ technical and soft skills across categories.
   ============================================================ */

/* ══════════════════════════════════════
   MASTER SKILL DATABASE
   Each entry: { name, aliases, category }
   Aliases allow flexible matching (e.g. "node" → "Node.js")
══════════════════════════════════════ */
const SKILL_DATABASE = [

  /* ── Frontend ── */
  { name: 'HTML',           aliases: ['html5', 'html'],            category: 'Frontend' },
  { name: 'CSS',            aliases: ['css3', 'css'],              category: 'Frontend' },
  { name: 'JavaScript',     aliases: ['javascript', 'js', 'es6', 'es2015', 'ecmascript'], category: 'Frontend' },
  { name: 'TypeScript',     aliases: ['typescript', 'ts'],         category: 'Frontend' },
  { name: 'React',          aliases: ['react', 'reactjs', 'react.js'], category: 'Frontend' },
  { name: 'Vue',            aliases: ['vue', 'vuejs', 'vue.js'],   category: 'Frontend' },
  { name: 'Angular',        aliases: ['angular', 'angularjs'],     category: 'Frontend' },
  { name: 'Svelte',         aliases: ['svelte'],                   category: 'Frontend' },
  { name: 'Next.js',        aliases: ['next.js', 'nextjs'],        category: 'Frontend' },
  { name: 'Nuxt.js',        aliases: ['nuxt.js', 'nuxtjs'],        category: 'Frontend' },
  { name: 'Tailwind',       aliases: ['tailwind', 'tailwindcss'],  category: 'Frontend' },
  { name: 'Bootstrap',      aliases: ['bootstrap'],                category: 'Frontend' },
  { name: 'SASS',           aliases: ['sass', 'scss'],             category: 'Frontend' },
  { name: 'Redux',          aliases: ['redux', 'redux toolkit'],   category: 'Frontend' },
  { name: 'jQuery',         aliases: ['jquery'],                   category: 'Frontend' },
  { name: 'Webpack',        aliases: ['webpack'],                  category: 'Frontend' },
  { name: 'Vite',           aliases: ['vite'],                     category: 'Frontend' },

  /* ── Backend ── */
  { name: 'Node.js',        aliases: ['node.js', 'nodejs', 'node'], category: 'Backend' },
  { name: 'Express',        aliases: ['express', 'expressjs', 'express.js'], category: 'Backend' },
  { name: 'Python',         aliases: ['python'],                   category: 'Backend' },
  { name: 'Django',         aliases: ['django'],                   category: 'Backend' },
  { name: 'Flask',          aliases: ['flask'],                    category: 'Backend' },
  { name: 'FastAPI',        aliases: ['fastapi'],                  category: 'Backend' },
  { name: 'Java',           aliases: ['java'],                     category: 'Backend' },
  { name: 'Spring',         aliases: ['spring', 'spring boot', 'springboot'], category: 'Backend' },
  { name: 'PHP',            aliases: ['php'],                      category: 'Backend' },
  { name: 'Laravel',        aliases: ['laravel'],                  category: 'Backend' },
  { name: 'Ruby',           aliases: ['ruby', 'rails', 'ruby on rails'], category: 'Backend' },
  { name: 'Go',             aliases: ['golang', 'go lang'],        category: 'Backend' },
  { name: 'Rust',           aliases: ['rust'],                     category: 'Backend' },
  { name: 'C++',            aliases: ['c++', 'cpp'],               category: 'Backend' },
  { name: 'C#',             aliases: ['c#', 'csharp', '.net'],     category: 'Backend' },
  { name: 'GraphQL',        aliases: ['graphql'],                  category: 'Backend' },
  { name: 'REST API',       aliases: ['rest api', 'restful', 'rest'],  category: 'Backend' },
  { name: 'WebSocket',      aliases: ['websocket', 'socket.io'],   category: 'Backend' },

  /* ── Database ── */
  { name: 'MongoDB',        aliases: ['mongodb', 'mongo'],         category: 'Database' },
  { name: 'MySQL',          aliases: ['mysql'],                    category: 'Database' },
  { name: 'PostgreSQL',     aliases: ['postgresql', 'postgres'],   category: 'Database' },
  { name: 'SQL',            aliases: ['sql'],                      category: 'Database' },
  { name: 'SQLite',         aliases: ['sqlite'],                   category: 'Database' },
  { name: 'Redis',          aliases: ['redis'],                    category: 'Database' },
  { name: 'Firebase',       aliases: ['firebase', 'firestore'],    category: 'Database' },
  { name: 'Oracle DB',      aliases: ['oracle'],                   category: 'Database' },
  { name: 'Cassandra',      aliases: ['cassandra'],                category: 'Database' },
  { name: 'Elasticsearch',  aliases: ['elasticsearch', 'elastic'], category: 'Database' },

  /* ── DevOps & Cloud ── */
  { name: 'Git',            aliases: ['git'],                      category: 'DevOps' },
  { name: 'GitHub',         aliases: ['github'],                   category: 'DevOps' },
  { name: 'GitLab',         aliases: ['gitlab'],                   category: 'DevOps' },
  { name: 'Docker',         aliases: ['docker'],                   category: 'DevOps' },
  { name: 'Kubernetes',     aliases: ['kubernetes', 'k8s'],        category: 'DevOps' },
  { name: 'AWS',            aliases: ['aws', 'amazon web services'], category: 'DevOps' },
  { name: 'Azure',          aliases: ['azure', 'microsoft azure'], category: 'DevOps' },
  { name: 'GCP',            aliases: ['gcp', 'google cloud'],      category: 'DevOps' },
  { name: 'Linux',          aliases: ['linux', 'ubuntu', 'centos'], category: 'DevOps' },
  { name: 'CI/CD',          aliases: ['ci/cd', 'ci cd', 'continuous integration'], category: 'DevOps' },
  { name: 'Jenkins',        aliases: ['jenkins'],                  category: 'DevOps' },
  { name: 'Nginx',          aliases: ['nginx'],                    category: 'DevOps' },
  { name: 'Terraform',      aliases: ['terraform'],                category: 'DevOps' },

  /* ── Mobile ── */
  { name: 'React Native',   aliases: ['react native'],             category: 'Mobile' },
  { name: 'Flutter',        aliases: ['flutter'],                  category: 'Mobile' },
  { name: 'Swift',          aliases: ['swift'],                    category: 'Mobile' },
  { name: 'Kotlin',         aliases: ['kotlin'],                   category: 'Mobile' },
  { name: 'Android SDK',    aliases: ['android', 'android sdk'],   category: 'Mobile' },
  { name: 'iOS',            aliases: ['ios', 'xcode'],             category: 'Mobile' },

  /* ── Data Science & AI ── */
  { name: 'Machine Learning', aliases: ['machine learning', 'ml'], category: 'AI/ML' },
  { name: 'Deep Learning',  aliases: ['deep learning', 'dl'],      category: 'AI/ML' },
  { name: 'TensorFlow',     aliases: ['tensorflow'],               category: 'AI/ML' },
  { name: 'PyTorch',        aliases: ['pytorch'],                  category: 'AI/ML' },
  { name: 'Scikit-learn',   aliases: ['scikit-learn', 'sklearn'],  category: 'AI/ML' },
  { name: 'Pandas',         aliases: ['pandas'],                   category: 'AI/ML' },
  { name: 'NumPy',          aliases: ['numpy'],                    category: 'AI/ML' },
  { name: 'Matplotlib',     aliases: ['matplotlib'],               category: 'AI/ML' },
  { name: 'OpenCV',         aliases: ['opencv'],                   category: 'AI/ML' },
  { name: 'NLP',            aliases: ['nlp', 'natural language'],  category: 'AI/ML' },
  { name: 'R',              aliases: [' r ', 'r programming'],     category: 'AI/ML' },

  /* ── Tools & Productivity ── */
  { name: 'Figma',          aliases: ['figma'],                    category: 'Tools' },
  { name: 'Adobe XD',       aliases: ['adobe xd'],                 category: 'Tools' },
  { name: 'Photoshop',      aliases: ['photoshop'],                category: 'Tools' },
  { name: 'Jira',           aliases: ['jira'],                     category: 'Tools' },
  { name: 'Trello',         aliases: ['trello'],                   category: 'Tools' },
  { name: 'Postman',        aliases: ['postman'],                  category: 'Tools' },
  { name: 'VS Code',        aliases: ['vs code', 'vscode'],        category: 'Tools' },
  { name: 'Excel',          aliases: ['excel', 'microsoft excel'], category: 'Tools' },
  { name: 'Tableau',        aliases: ['tableau'],                  category: 'Tools' },
  { name: 'Power BI',       aliases: ['power bi', 'powerbi'],      category: 'Tools' },

  /* ── Soft Skills ── */
  { name: 'Agile',          aliases: ['agile'],                    category: 'Soft Skills' },
  { name: 'Scrum',          aliases: ['scrum'],                    category: 'Soft Skills' },
  { name: 'Team Leadership',aliases: ['team leadership', 'leadership'], category: 'Soft Skills' },
  { name: 'Communication',  aliases: ['communication'],            category: 'Soft Skills' },
  { name: 'Problem Solving',aliases: ['problem solving', 'problem-solving'], category: 'Soft Skills' },
];

/* ══════════════════════════════════════
   ROLE → REQUIRED SKILL MAPS
   Used to detect missing skills for a target role
══════════════════════════════════════ */
const ROLE_REQUIREMENTS = {
  'frontend':      ['HTML', 'CSS', 'JavaScript', 'React', 'Git', 'Tailwind', 'REST API', 'TypeScript'],
  'backend':       ['Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'REST API', 'Git', 'Docker', 'Python'],
  'fullstack':     ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'MongoDB', 'Git', 'REST API', 'Docker'],
  'data-scientist':['Python', 'Pandas', 'NumPy', 'Machine Learning', 'Scikit-learn', 'TensorFlow', 'SQL', 'Matplotlib'],
  'devops':        ['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Linux', 'Git', 'Jenkins', 'Terraform'],
  'ml-engineer':   ['Python', 'TensorFlow', 'PyTorch', 'Machine Learning', 'Deep Learning', 'NumPy', 'Pandas'],
  'android':       ['Java', 'Kotlin', 'Android SDK', 'Firebase', 'Git', 'REST API'],
  'ios':           ['Swift', 'iOS', 'Firebase', 'Git', 'REST API'],
  'general':       ['HTML', 'CSS', 'JavaScript', 'Git', 'SQL', 'Python', 'REST API', 'Docker'],
};

/* ══════════════════════════════════════
   MAIN EXPORT: extractSkills
   @param {string} text   — raw extracted resume text
   @param {string} role   — target job role key
   @returns {Object}      — { detectedSkills, missingSkills, category counts }
══════════════════════════════════════ */
function extractSkills(text, role = 'general') {
  if (!text || typeof text !== 'string') {
    return { detectedSkills: [], missingSkills: [], categories: {} };
  }

  // Normalise text: lowercase and collapse whitespace for matching
  const normalised = text.toLowerCase().replace(/\s+/g, ' ');

  const detectedSkills = [];
  const categoryCounts = {};

  /* ── Scan each skill in the database ── */
  for (const skill of SKILL_DATABASE) {
    const found = skill.aliases.some(alias => {
      // Word-boundary aware match: won't match "java" inside "javascript"
      // unless explicitly listed (they are separate entries)
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const pattern = new RegExp(`(^|[\\s,./;:(\\[{-])${escaped}([\\s,./;:)\\]}-]|$)`, 'i');
      return pattern.test(normalised);
    });

    if (found && !detectedSkills.includes(skill.name)) {
      detectedSkills.push(skill.name);
      // Track by category
      categoryCounts[skill.category] = (categoryCounts[skill.category] || 0) + 1;
    }
  }

  /* ── Determine missing skills for target role ── */
  const requiredSkills = ROLE_REQUIREMENTS[role] || ROLE_REQUIREMENTS['general'];
  const missingSkills  = requiredSkills.filter(
    req => !detectedSkills.some(d => d.toLowerCase() === req.toLowerCase())
  );

  return {
    detectedSkills,
    missingSkills,
    categories:      categoryCounts,
    requiredSkills,
    totalDetected:   detectedSkills.length,
    totalMissing:    missingSkills.length,
  };
}
function calculateATS(skills = []) {

  if (!skills || skills.length === 0) {
    return 35;
  }

  let score = 40 + (skills.length * 5);

  if (score > 95) score = 95;

  return score;
}

module.exports = {
  extractSkills,
  calculateATS
};