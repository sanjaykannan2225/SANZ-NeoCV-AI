/* ============================================================
   SANZ NeoCV AI — result.js
   Renders the full analysis result page from stored data
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Load analysis data ── */
  const raw      = localStorage.getItem('neoLastAnalysis');
  const analysis = raw ? JSON.parse(raw) : null;

  if (!analysis) {
    document.querySelector('.dashboard-main').innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:60vh;gap:1.5rem;text-align:center;">
        <div style="font-size:3rem;">📄</div>
        <h2 style="font-family:var(--font-head);color:var(--text-muted)">No Analysis Found</h2>
        <p style="color:var(--text-dim);font-family:var(--font-mono)">Please upload a resume to see results.</p>
        <a href="upload.html" class="btn-primary">Upload Resume →</a>
      </div>`;
    return;
  }

  /* ── File info ── */
  const fileAnalyzed = document.getElementById('fileAnalyzed');
  if (fileAnalyzed) {
    const date = new Date(analysis.createdAt || Date.now()).toLocaleString();
    fileAnalyzed.textContent = `${analysis.filename || 'resume.pdf'} — Analyzed ${date}`;
  }

  /* ── ATS Score Ring ── */
  const score     = analysis.atsScore || 0;
  const scoreRing = document.getElementById('resultScoreRing');
  const scoreVal  = document.getElementById('resultScore');

  const circumference = 502;
  const offset        = circumference - (score / 100) * circumference;

  setTimeout(() => {
    if (scoreRing) scoreRing.style.strokeDashoffset = offset;
  }, 300);

  if (scoreVal) {
    let cur   = 0;
    const dur = 1500;
    const st  = performance.now();
    function tick(now) {
      const p = Math.min((now - st) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      scoreVal.textContent = Math.round(score * e);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ── Verdict ── */
  const verdictBadge = document.getElementById('verdictBadge');
  const verdictText  = document.getElementById('verdictText');
  const verdicts = {
    excellent: {
      label: '🏆 Excellent',
      text:  'Your resume is highly optimized for ATS systems. You are ready to apply with confidence.',
      cls:   'excellent',
    },
    good: {
      label: '✅ Good',
      text:  'Your resume is in good shape. A few tweaks to missing skills will boost your score further.',
      cls:   'good',
    },
    average: {
      label: '📈 Average',
      text:  'Your resume needs moderate improvements. Focus on adding missing skills and keywords.',
      cls:   'average',
    },
    poor: {
      label: '⚠ Needs Work',
      text:  'Your resume requires significant optimization to pass ATS filters. Follow the AI recommendations below.',
      cls:   'poor',
    },
  };

  const verdict = score >= 90 ? verdicts.excellent
                : score >= 75 ? verdicts.good
                : score >= 60 ? verdicts.average
                : verdicts.poor;

  if (verdictBadge) {
    verdictBadge.textContent = verdict.label;
    verdictBadge.className   = `verdict-badge ${verdict.cls}`;
  }
  if (verdictText) verdictText.textContent = verdict.text;

  /* ── Quick Stats ── */
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('qsSkills',   (analysis.skills || []).length);
  set('qsMissing',  (analysis.missingSkills || []).length);
  set('qsKeywords', Math.round((analysis.atsScore || 0) * 0.2));
  set('qsRole',     (analysis.targetRole || 'General').replace('-', ' ')
    .split(' ').map(w => w[0].toUpperCase() + w.slice(1)).join(' '));

  /* ── Score Breakdown ── */
  const skillPct      = Math.min(40, Math.round((analysis.skills || []).length * 3.5));
  const keywordPct    = Math.round(score * 0.2);
  const experiencePct = score >= 75 ? 20 : score >= 60 ? 15 : 8;
  const educationPct  = score >= 70 ? 18 : score >= 50 ? 12 : 6;

  const breakdown = [
    { id: 'sbSkills',     barId: 'sbSkillsBar',     val: skillPct,      max: 40 },
    { id: 'sbKeywords',   barId: 'sbKeywordsBar',   val: keywordPct,    max: 20 },
    { id: 'sbExperience', barId: 'sbExperienceBar', val: experiencePct, max: 20 },
    { id: 'sbEducation',  barId: 'sbEducationBar',  val: educationPct,  max: 20 },
  ];

  breakdown.forEach(item => {
    const valEl = document.getElementById(item.id);
    const barEl = document.getElementById(item.barId);
    if (valEl) valEl.textContent = `${item.val}/${item.max}`;
    if (barEl) {
      setTimeout(() => {
        barEl.style.width = `${(item.val / item.max) * 100}%`;
      }, 400);
    }
  });

  /* ── Breakdown Donut Chart ── */
  const bCtx = document.getElementById('breakdownChart');
  if (bCtx && window.Chart) {
    new Chart(bCtx, {
      type: 'doughnut',
      data: {
        labels: ['Skills', 'Keywords', 'Experience', 'Education'],
        datasets: [{
          data: [skillPct, keywordPct, experiencePct, educationPct],
          backgroundColor: [
            'rgba(0,255,136,0.8)',
            'rgba(0,204,255,0.7)',
            'rgba(136,255,0,0.6)',
            'rgba(255,204,0,0.6)',
          ],
          borderColor: '#050505',
          borderWidth: 3,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: { position: 'right', labels: { color: '#666', boxWidth: 12, padding: 10, font: { size: 11 } } }
        }
      }
    });
  }

  /* ── Detected Skills ── */
  const skillsGrid  = document.getElementById('resultSkillsGrid');
  const skillCount  = document.getElementById('resultSkillCount');
  const skills      = analysis.skills || [];

  if (skillCount) skillCount.textContent = skills.length;
  if (skillsGrid) {
    skillsGrid.innerHTML = '';
    if (skills.length === 0) {
      skillsGrid.innerHTML = '<div class="empty-state">No skills were detected in this resume.</div>';
    } else {
      skills.forEach((skill, i) => {
        const tag = document.createElement('span');
        tag.className = 'skill-tag';
        tag.textContent = skill;
        tag.style.animationDelay = `${i * 0.04}s`;
        skillsGrid.appendChild(tag);
      });
    }
  }

  /* ── Missing Skills ── */
  const missingEl    = document.getElementById('resultMissingSkills');
  const missingCount = document.getElementById('missingCount');
  const missing      = analysis.missingSkills || [];

  if (missingCount) missingCount.textContent = missing.length;
  if (missingEl) {
    missingEl.innerHTML = '';
    if (missing.length === 0) {
      missingEl.innerHTML = '<div class="empty-state" style="color:var(--neon)">✓ No critical missing skills for your target role!</div>';
    } else {
      missing.forEach((skill, i) => {
        const tag = document.createElement('span');
        tag.className = 'skill-tag missing';
        tag.textContent = '+ ' + skill;
        tag.style.animationDelay = `${i * 0.05}s`;
        missingEl.appendChild(tag);
      });
    }
  }

  /* ── AI Suggestions ── */
  const suggestionsGrid = document.getElementById('resultSuggestions');
  const suggestions     = analysis.suggestions || [];

  if (suggestionsGrid) {
    suggestionsGrid.innerHTML = '';
    if (suggestions.length === 0) {
      suggestionsGrid.innerHTML = '<div class="empty-state">No suggestions generated yet.</div>';
    } else {
      suggestions.forEach((s, i) => {
        const card = document.createElement('div');
        card.className = 'ai-suggestion-card';
        card.style.animationDelay = `${i * 0.08}s`;
        // Split suggestion into title + body
        const words = s.split(' ');
        const title = words.slice(0, 4).join(' ') + '...';
        card.innerHTML = `
          <div class="sg-num">RECOMMENDATION ${String(i + 1).padStart(2, '0')}</div>
          <h4>${title}</h4>
          <p>${s}</p>`;
        suggestionsGrid.appendChild(card);
      });
    }
  }

  /* ── Extracted Text Toggle ── */
  const toggleTextBtn = document.getElementById('toggleText');
  const extractedText = document.getElementById('extractedText');
  const extractedPre  = document.getElementById('extractedPre');

  if (extractedPre && analysis.extractedText) {
    extractedPre.textContent = analysis.extractedText || 'No text extracted.';
  }

  if (toggleTextBtn && extractedText) {
    toggleTextBtn.addEventListener('click', () => {
      const isHidden = extractedText.style.display === 'none';
      extractedText.style.display = isHidden ? 'block' : 'none';
      toggleTextBtn.textContent   = isHidden ? 'Hide' : 'Show / Hide';
    });
  }

  /* ── Download Report ── */
  const downloadBtn = document.getElementById('downloadReport');
  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => generateReport(analysis));
  }

  /* ── Generate plain-text report ── */
  function generateReport(data) {
    const lines = [
      '═══════════════════════════════════════',
      '     SANZ NeoCV AI — Analysis Report   ',
      '═══════════════════════════════════════',
      '',
      `File:        ${data.filename || 'resume.pdf'}`,
      `Date:        ${new Date(data.createdAt).toLocaleString()}`,
      `Target Role: ${data.targetRole || 'General'}`,
      `ATS Score:   ${data.atsScore}%  (${verdict.label})`,
      '',
      '─── DETECTED SKILLS ───',
      (data.skills || []).join(', ') || 'None',
      '',
      '─── MISSING SKILLS ───',
      (data.missingSkills || []).join(', ') || 'None',
      '',
      '─── AI RECOMMENDATIONS ───',
      ...(data.suggestions || []).map((s, i) => `${i + 1}. ${s}`),
      '',
      '─── SCORE BREAKDOWN ───',
      `Skills:     ${skillPct}/40`,
      `Keywords:   ${keywordPct}/20`,
      `Experience: ${experiencePct}/20`,
      `Education:  ${educationPct}/20`,
      '',
      'Generated by SANZ NeoCV AI  |  Analyze. Improve. Get Hired.',
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `SANZ-NeoCV-Report-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }
});
