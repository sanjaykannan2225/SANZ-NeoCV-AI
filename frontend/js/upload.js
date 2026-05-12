/* ============================================================
   SANZ NeoCV AI — upload.js
   Handles drag-and-drop, file selection, upload animation,
   API call to backend, and stores result in localStorage
   ============================================================ */

const API_BASE = 'http://localhost:5000/api';

document.addEventListener('DOMContentLoaded', () => {

  /* ── Elements ── */
  const uploadZone    = document.getElementById('uploadZone');
  const fileInput     = document.getElementById('fileInput');
  const filePreview   = document.getElementById('filePreview');
  const fileNameEl    = document.getElementById('fileName');
  const fileSizeEl    = document.getElementById('fileSize');
  const removeFile    = document.getElementById('removeFile');
  const uploadProgress= document.getElementById('uploadProgress');
  const progressFill  = document.getElementById('progressFill');
  const progressLabel = document.getElementById('progressLabel');
  const jobRoleSection= document.getElementById('jobRoleSection');
  const uploadActions = document.getElementById('uploadActions');
  const analyzeBtn    = document.getElementById('analyzeBtn');

  let selectedFile    = null;
  let selectedRole    = null;

  /* ══════════════════════════════════
     DRAG AND DROP
  ══════════════════════════════════ */
  if (uploadZone) {
    uploadZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadZone.classList.add('drag-over');
    });
    uploadZone.addEventListener('dragleave', () => {
      uploadZone.classList.remove('drag-over');
    });
    uploadZone.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadZone.classList.remove('drag-over');
      const file = e.dataTransfer.files[0];
      if (file) handleFileSelect(file);
    });
    // Click zone also triggers input
    uploadZone.addEventListener('click', (e) => {
      if (!e.target.closest('.btn-upload-browse')) {
        fileInput.click();
      }
    });
  }

  /* ── File Input Change ── */
  if (fileInput) {
    fileInput.addEventListener('change', () => {
      if (fileInput.files[0]) handleFileSelect(fileInput.files[0]);
    });
  }

  /* ── Handle File Selection ── */
  function handleFileSelect(file) {
    // Validate file type
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      showAlert('Please upload a PDF file only.', 'error');
      return;
    }
    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      showAlert('File size must be under 5MB.', 'error');
      return;
    }

    selectedFile = file;

    // Show preview
    if (fileNameEl) fileNameEl.textContent = file.name;
    if (fileSizeEl) fileSizeEl.textContent = formatBytes(file.size);
    if (filePreview) filePreview.style.display = 'flex';
    if (jobRoleSection) jobRoleSection.style.display = 'block';
    if (uploadActions) uploadActions.style.display = 'block';

    // Animate upload zone
    if (uploadZone) {
      uploadZone.style.borderColor = 'var(--neon)';
      uploadZone.style.background  = 'rgba(0,255,136,0.03)';
    }
  }

  /* ── Remove File ── */
  if (removeFile) {
    removeFile.addEventListener('click', () => {
      selectedFile = null;
      fileInput.value = '';
      if (filePreview)    filePreview.style.display    = 'none';
      if (jobRoleSection) jobRoleSection.style.display = 'none';
      if (uploadActions)  uploadActions.style.display  = 'none';
      if (uploadZone) {
        uploadZone.style.borderColor = '';
        uploadZone.style.background  = '';
      }
    });
  }

  /* ── Job Role Buttons ── */
  document.querySelectorAll('.role-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.role-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedRole = btn.dataset.role;
    });
  });

  /* ══════════════════════════════════
     PROGRESS ANIMATION
  ══════════════════════════════════ */
  function setProgress(pct, message, step) {
    if (progressFill)  progressFill.style.width = pct + '%';
    if (progressLabel) progressLabel.textContent = message;

    // Update step indicators
    document.querySelectorAll('.progress-step').forEach(s => {
      const sNum = parseInt(s.dataset.step);
      s.classList.remove('active', 'done');
      if (sNum < step)  s.classList.add('done');
      if (sNum === step) s.classList.add('active');
    });
  }

  function showProgressUI() {
    if (uploadZone)     uploadZone.style.display    = 'none';
    if (filePreview)    filePreview.style.display   = 'none';
    if (jobRoleSection) jobRoleSection.style.display= 'none';
    if (uploadActions)  uploadActions.style.display = 'none';
    if (uploadProgress) uploadProgress.style.display= 'block';
  }

  /* ══════════════════════════════════
     ANALYZE BUTTON CLICK
  ══════════════════════════════════ */
  if (analyzeBtn) {
    analyzeBtn.addEventListener('click', async () => {
      if (!selectedFile) { showAlert('Please select a PDF file first.', 'error'); return; }

      showProgressUI();

      // Step 1: Uploading
      setProgress(20, 'Uploading your resume...', 1);
      await delay(600);

      // Step 2: Parsing
      setProgress(45, 'Extracting text from PDF...', 2);
      await delay(700);

      // Step 3: Analyzing
      setProgress(70, 'AI analyzing skills and keywords...', 3);
      await delay(800);

      // Step 4: Scoring
      setProgress(90, 'Calculating ATS score...', 4);

      /* ── Try real API first ── */
      let analysisResult;
      try {
        analysisResult = await uploadToAPI(selectedFile, selectedRole);
        console.log(analysisResult);
      } catch (err) {
        console.warn('Backend unavailable, running local analysis:', err.message);
        analysisResult = await localAnalysis(selectedFile, selectedRole);
      }

      setProgress(100, 'Analysis complete! Loading results...', 4);
      await delay(500);

      // Store result in localStorage
      const historyItem = {
        id:           'res_' + Date.now(),
        filename:     selectedFile.name,
        atsScore:     analysisResult.atsScore,
        skills:       analysisResult.skills,
        missingSkills:analysisResult.missingSkills,
        suggestions:  analysisResult.suggestions,
        extractedText:analysisResult.extractedText || '',
        targetRole:   selectedRole || 'general',
        createdAt:    new Date().toISOString(),
      };

      localStorage.setItem('neoLastAnalysis', JSON.stringify(historyItem));

      // Update history
      const history = JSON.parse(localStorage.getItem('neoHistory') || '[]');
      history.push(historyItem);
      localStorage.setItem('neoHistory', JSON.stringify(history));

      // Redirect to result page
      window.location.href = 'result.html';
    });
  }

  /* ══════════════════════════════════
     API UPLOAD
  ══════════════════════════════════ */
async function uploadToAPI(file, role) {

  const formData = new FormData();

  formData.append('resume', file);

  if (role) {
    formData.append('targetRole', role);
  }

  const uploadRes = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!uploadRes.ok) {
const errData = await uploadRes.json();

console.log(errData);

throw new Error(errData.message || 'Upload failed');
  }

  const uploadData = await uploadRes.json();

  return uploadData;
}


  /* ══════════════════════════════════
     LOCAL ANALYSIS (demo / offline)
     Reads the PDF text via FileReader and
     runs skill detection + ATS scoring client-side
  ══════════════════════════════════ */
  async function localAnalysis(file, role) {
    // Read file as text (basic extraction for demo — real PDF parse on backend)
    const text = await readFileAsText(file);

    const allSkills = [
      'HTML','CSS','JavaScript','TypeScript','React','Vue','Angular','Svelte',
      'Node.js','Express','Python','Java','PHP','Ruby','Go','Rust','C++','C#',
      'MongoDB','MySQL','PostgreSQL','Redis','Firebase','SQLite','Oracle',
      'Git','GitHub','Docker','Kubernetes','AWS','Azure','GCP','Linux',
      'REST API','GraphQL','WebSocket','Tailwind','Bootstrap','SASS','LESS',
      'Django','Flask','FastAPI','Spring','Laravel','Next.js','Nuxt.js',
      'Redux','MobX','Jest','Mocha','Selenium','Cypress','Figma','Adobe XD',
      'Machine Learning','Deep Learning','TensorFlow','PyTorch','Scikit-learn',
      'Pandas','NumPy','Matplotlib','Tableau','Power BI','Excel','R',
      'Agile','Scrum','Jira','Trello','Slack','CI/CD','Jenkins','Travis CI',
    ];

    // Detect which skills appear in resume text
    const detectedSkills = allSkills.filter(skill =>
      new RegExp(`\\b${escapeRegex(skill)}\\b`, 'i').test(text)
    );

    // Role-specific required skills
    const roleSkillMap = {
      'frontend':     ['HTML','CSS','JavaScript','React','Git','Tailwind','REST API'],
      'backend':      ['Node.js','Express','Python','MongoDB','PostgreSQL','Docker','REST API','Git'],
      'fullstack':    ['HTML','CSS','JavaScript','React','Node.js','MongoDB','Git','REST API','Docker'],
      'data-scientist':['Python','Pandas','NumPy','Machine Learning','Scikit-learn','TensorFlow','SQL','Matplotlib'],
      'devops':       ['Docker','Kubernetes','AWS','CI/CD','Linux','Git','Jenkins','Python'],
      'ml-engineer':  ['Python','TensorFlow','PyTorch','Machine Learning','Deep Learning','NumPy','Pandas'],
      'android':      ['Java','Kotlin','Android SDK','Firebase','Git','REST API'],
      'ios':          ['Swift','Xcode','iOS SDK','Firebase','Git','REST API'],
    };

    const requiredSkills   = roleSkillMap[role] || allSkills.slice(0, 12);
    const missingSkills    = requiredSkills.filter(s =>
      !detectedSkills.some(d => d.toLowerCase() === s.toLowerCase())
    );

    // ATS Score calculation
    const hasExperience = /experience|work|job|intern|employment/i.test(text);
    const hasEducation  = /education|degree|university|college|bachelor|master|phd/i.test(text);
    const hasProjects   = /project|github|portfolio|built|developed|created/i.test(text);
    const hasKeywords   = /skills|technologies|tools|proficient|expertise/i.test(text);

    const skillScore      = Math.min(40, Math.round((detectedSkills.length / Math.max(requiredSkills.length, 1)) * 40));
    const experienceScore = hasExperience ? 20 : 8;
    const educationScore  = hasEducation ? 15 : 5;
    const projectScore    = hasProjects ? 15 : 5;
    const keywordScore    = hasKeywords ? 10 : 4;

    const atsScore = Math.min(100, skillScore + experienceScore + educationScore + projectScore + keywordScore);

    // Generate suggestions
    const suggestions = generateSuggestions(detectedSkills, missingSkills, hasExperience, hasEducation, hasProjects);

    return { atsScore, skills: detectedSkills, missingSkills, suggestions, extractedText: text.slice(0, 2000) };
  }

  function generateSuggestions(skills, missing, hasExp, hasEdu, hasProj) {
    const tips = [];
    if (missing.length > 0) {
      tips.push(`Add missing skills to your Skills section: ${missing.slice(0, 4).join(', ')}. These are commonly scanned by ATS systems.`);
    }
    if (!hasExp) {
      tips.push('Add a dedicated Work Experience section with job titles, company names, dates, and 2–3 bullet points per role.');
    }
    if (!hasEdu) {
      tips.push('Include an Education section with your degree, institution name, and graduation year.');
    }
    if (!hasProj) {
      tips.push('Add a Projects section highlighting 2–3 key projects with technologies used and links to GitHub or live demos.');
    }
    if (skills.length < 5) {
      tips.push('Your resume mentions very few technical skills. Create a dedicated Skills section and list all relevant technologies.');
    }
    tips.push('Use action verbs like "Developed", "Built", "Implemented", "Optimized" at the start of each bullet point.');
    tips.push('Quantify your achievements where possible (e.g., "Improved load time by 40%" or "Served 10,000+ users").');
    tips.push('Ensure your contact information (email, LinkedIn, GitHub) is clearly visible at the top of the resume.');
    return tips;
  }

  function readFileAsText(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = e => resolve(e.target.result || '');
      reader.onerror = () => resolve('');
      // Note: FileReader reads raw PDF bytes as text (rough extraction for demo)
      reader.readAsText(file);
    });
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\./g, '\\.');
  }

  function formatBytes(bytes) {
    if (bytes < 1024)       return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

  function showAlert(msg, type = 'error') {
    const existing = document.querySelector('.upload-alert');
    if (existing) existing.remove();
    const div = document.createElement('div');
    div.className = 'upload-alert';
    div.style.cssText = `
      padding: 0.75rem 1rem;
      border-radius: 8px;
      margin-top: 1rem;
      font-family: var(--font-mono);
      font-size: 0.82rem;
      ${type === 'error'
        ? 'background: rgba(255,68,68,0.1); border: 1px solid rgba(255,68,68,0.3); color: #ff4444;'
        : 'background: rgba(0,255,136,0.08); border: 1px solid rgba(0,255,136,0.3); color: #00ff88;'}
    `;
    div.textContent = msg;
    uploadZone?.parentElement?.appendChild(div);
    setTimeout(() => div.remove(), 3000);
  }
});
