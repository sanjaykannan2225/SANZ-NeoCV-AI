/* ============================================================
   SANZ NeoCV AI — dashboard.js
   Dashboard: user info, ATS animation, charts, skill tags,
   history table, sidebar toggle, logout
   ============================================================ */

const API_BASE = 'http://localhost:5000/api';

document.addEventListener('DOMContentLoaded', () => {

  /* ══════════════════════════════════
     USER SESSION
  ══════════════════════════════════ */
  const token    = localStorage.getItem('neoToken');
  const userRaw  = localStorage.getItem('neoUser');
  const userData = userRaw ? JSON.parse(userRaw) : null;

  // Protect page — redirect to login if no token
  if (!token && !window.location.pathname.includes('result')) {
    // Allow unauthenticated view in demo mode; comment below to enforce auth
    // window.location.href = 'login.html';
  }

  // Populate user info in sidebar
  if (userData) {
    const nameEl   = document.getElementById('userName');
    const avatarEl = document.getElementById('userAvatar');
    if (nameEl)   nameEl.textContent   = userData.name || 'User';
    if (avatarEl) avatarEl.textContent = (userData.name || 'U')[0].toUpperCase();
  }

  /* ── Date display ── */
  const dashDate = document.getElementById('dashDate');
  if (dashDate) {
    const now = new Date();
    dashDate.textContent = now.toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
  }

  /* ══════════════════════════════════
     SIDEBAR TOGGLE (mobile)
  ══════════════════════════════════ */
  const sidebar       = document.getElementById('sidebar');
  const sidebarToggle = document.getElementById('sidebarToggle');

  if (sidebarToggle && sidebar) {
    // Create overlay
    const overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);

    sidebarToggle.addEventListener('click', () => {
      const isOpen = sidebar.classList.toggle('active');
      overlay.classList.toggle('show', isOpen);
    });
    overlay.addEventListener('click', () => {
sidebar.classList.remove('active');   
   overlay.classList.remove('show');
    });
  }

  /* ── Logout ── */
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem('neoToken');
      localStorage.removeItem('neoUser');
      localStorage.removeItem('neoLastAnalysis');
      window.location.href = 'index.html';
    });
  }

  /* ══════════════════════════════════
     LOAD ANALYSIS DATA
  ══════════════════════════════════ */
  const analysisRaw = localStorage.getItem('neoLastAnalysis');
  const analysis    = analysisRaw ? JSON.parse(analysisRaw) : null;

  /* ── Stat cards ── */
  function setStatCard(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  if (analysis) {
    setStatCard('statATS',      (analysis.atsScore || 0) + '%');
    setStatCard('statSkills',   (analysis.skills || []).length);
    setStatCard('statMissing',  (analysis.missingSkills || []).length);
  } else {
    setStatCard('statATS',     'N/A');
    setStatCard('statSkills',  '0');
    setStatCard('statMissing', '0');
  }

  // Resume count
setStatCard('statResumes', '1');

  /* ══════════════════════════════════
     ATS SCORE RING ANIMATION
  ══════════════════════════════════ */
  const scoreRing = document.getElementById('scoreRing');
  const glowRing  = document.getElementById('glowRing');
  const atsVal    = document.getElementById('atsVal');

  function animateScore(score) {
    const circumference = 502; // 2 * π * r(80)
    const offset = circumference - (score / 100) * circumference;

    // Animate ring after short delay
    setTimeout(() => {
      if (scoreRing) scoreRing.style.strokeDashoffset = offset;
      if (glowRing)  glowRing.style.strokeDashoffset  = offset;
    }, 300);

    // Animate number
    if (atsVal) {
      let current = 0;
      const duration = 1500;
      const start    = performance.now();
      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased    = 1 - Math.pow(1 - progress, 3);
        current        = Math.round(score * eased);
        atsVal.textContent = current;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
  }

  const score = analysis ? (analysis.atsScore || 0) : 0;
  animateScore(score);

  /* ── Score breakdown bars ── */
  setTimeout(() => {
    document.querySelectorAll('.breakdown-fill[data-width]').forEach(bar => {
      bar.style.width = bar.dataset.width;
    });
  }, 400);

  /* ══════════════════════════════════
     SKILLS GRID
  ══════════════════════════════════ */
  function renderSkills(skills, containerId, countId) {
    const container = document.getElementById(containerId);
    const countEl   = document.getElementById(countId);
    if (!container) return;
    container.innerHTML = '';

    if (!skills || skills.length === 0) {
      container.innerHTML = '<div class="empty-state">No skills detected yet. Upload a resume first.</div>';
      return;
    }

    if (countEl) countEl.textContent = `${skills.length} skills`;

    skills.forEach((skill, i) => {
      const tag = document.createElement('span');
      tag.className = 'skill-tag';
      tag.textContent = skill;
      tag.style.animationDelay = `${i * 0.04}s`;
      container.appendChild(tag);
    });
  }

  renderSkills(analysis?.skills, 'skillsGrid', 'skillCount');

  /* ══════════════════════════════════
     AI SUGGESTIONS
  ══════════════════════════════════ */
  function renderSuggestions(suggestions, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    if (!suggestions || suggestions.length === 0) {
      container.innerHTML = '<div class="empty-state">Upload a resume to get AI recommendations.</div>';
      return;
    }

    suggestions.forEach((s, i) => {
      const item = document.createElement('div');
      item.className = 'suggestion-item';
      item.style.animationDelay = `${i * 0.1}s`;
      item.innerHTML = `
        <span class="s-icon">◈</span>
        <div>
          <div class="suggestion-num">SUGGESTION ${String(i + 1).padStart(2, '0')}</div>
          <p>${s}</p>
        </div>`;
      container.appendChild(item);
    });
  }

  renderSuggestions(analysis?.suggestions, 'suggestionsList');

  /* ══════════════════════════════════
     MISSING SKILLS
  ══════════════════════════════════ */
  function renderMissing(missing, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    if (!missing || missing.length === 0) {
      container.innerHTML = '<div class="empty-state">Select a target role to see skill gaps.</div>';
      return;
    }

    missing.forEach((skill, i) => {
      const tag = document.createElement('span');
      tag.className = 'skill-tag missing';
      tag.textContent = '+ ' + skill;
      tag.style.animationDelay = `${i * 0.05}s`;
      container.appendChild(tag);
    });
  }

  renderMissing(analysis?.missingSkills, 'missingList');


  /* ══════════════════════════════════
     CHARTS (Chart.js)
  ══════════════════════════════════ */
  const chartColors = {
    neon:       '#00ff88',
    blue:       '#00ccff',
    gridLine:   'rgba(255,255,255,0.04)',
    textColor:  '#555555',
  };

  Chart.defaults.color           = chartColors.textColor;
  Chart.defaults.font.family     = "'Share Tech Mono', monospace";
  Chart.defaults.font.size       = 11;

  /* Score History Line Chart */
  const scoreCtx = document.getElementById('scoreChart');
  if (scoreCtx) {
    // Generate sample history data (or real if available)
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const scores = [52, 61, 68, 72, 74, 79, score || 82];

    new Chart(scoreCtx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label:           'ATS Score',
          data:            scores,
          borderColor:     chartColors.neon,
          backgroundColor: 'rgba(0,255,136,0.06)',
          pointBackgroundColor: chartColors.neon,
          pointBorderColor:    'transparent',
          pointRadius:         4,
          tension:             0.4,
          fill:                true,
        }]
      },
      options: {
        responsive:          true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: chartColors.gridLine }, ticks: { color: chartColors.textColor } },
          y: {
            min: 0, max: 100,
            grid:   { color: chartColors.gridLine },
            ticks:  { color: chartColors.textColor, callback: v => v + '%' }
          },
        },
      }
    });
  }

  /* Skill Distribution Doughnut Chart */
  const skillCtx = document.getElementById('skillChart');
  if (skillCtx) {
    const skills = analysis?.skills || [];
    // Categorize skills
    const categories = {
      'Frontend': ['HTML','CSS','JavaScript','React','Vue','Angular','Tailwind','Bootstrap'],
      'Backend':  ['Node.js','Express','Python','Java','PHP','Django','Flask','Spring'],
      'Database': ['MongoDB','SQL','MySQL','PostgreSQL','Redis','Firebase'],
      'DevOps':   ['Git','Docker','Kubernetes','AWS','CI/CD','Linux'],
      'Other':    [],
    };

    const counts = {};
    Object.keys(categories).forEach(cat => { counts[cat] = 0; });

    skills.forEach(skill => {
      let categorized = false;
      for (const [cat, list] of Object.entries(categories)) {
        if (cat === 'Other') continue;
        if (list.some(s => s.toLowerCase() === skill.toLowerCase())) {
          counts[cat]++;
          categorized = true;
          break;
        }
      }
      if (!categorized) counts['Other']++;
    });

    const data   = Object.values(counts).filter((v, i) => v > 0 || i === 0);
    const labels = Object.keys(counts).filter((_, i) => Object.values(counts)[i] > 0 || i === 0);

    new Chart(skillCtx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: [
            'rgba(0,255,136,0.7)',
            'rgba(0,204,255,0.7)',
            'rgba(136,255,0,0.7)',
            'rgba(255,204,0,0.6)',
            'rgba(100,100,100,0.5)',
          ],
          borderColor: 'rgba(5,5,5,0.5)',
          borderWidth: 2,
        }]
      },
      options: {
        responsive:          true,
        maintainAspectRatio: false,
        cutout:              '70%',
        plugins: {
          legend: {
            position: 'right',
            labels: { color: '#888', boxWidth: 12, padding: 12 }
          }
        }
      }
    });
  }


});


