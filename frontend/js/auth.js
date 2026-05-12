/* ============================================================
   SANZ NeoCV AI — auth.js
   Handles login and register form logic, JWT storage,
   password strength meter, and API calls
   ============================================================ */

const API_BASE = 'http://localhost:5000/api';

document.addEventListener('DOMContentLoaded', () => {

  /* ── Toggle Password Visibility ── */
  const togglePw = document.getElementById('togglePw');
  const pwInput  = document.getElementById('password');
  if (togglePw && pwInput) {
    togglePw.addEventListener('click', () => {
      const isText = pwInput.type === 'text';
      pwInput.type = isText ? 'password' : 'text';
      togglePw.textContent = isText ? '👁' : '🙈';
    });
  }

  /* ── Password Strength Meter (register only) ── */
  const strengthFill  = document.getElementById('strengthFill');
  const strengthLabel = document.getElementById('strengthLabel');
  if (pwInput && strengthFill) {
    pwInput.addEventListener('input', () => {
      const val = pwInput.value;
      let score = 0;
      if (val.length >= 8)            score++;
      if (/[A-Z]/.test(val))          score++;
      if (/[0-9]/.test(val))          score++;
      if (/[^A-Za-z0-9]/.test(val))   score++;

      const levels = [
        { width: '10%', color: '#ff4444', label: 'Very Weak' },
        { width: '35%', color: '#ff8800', label: 'Weak'      },
        { width: '60%', color: '#ffcc00', label: 'Fair'      },
        { width: '85%', color: '#88ff00', label: 'Strong'    },
        { width: '100%',color: '#00ff88', label: 'Very Strong'},
      ];
      const lvl = levels[Math.min(score, 4)];
      strengthFill.style.width      = lvl.width;
      strengthFill.style.background = lvl.color;
      if (strengthLabel) {
        strengthLabel.textContent = lvl.label;
        strengthLabel.style.color = lvl.color;
      }
    });
  }

  /* ── Show/Hide alerts ── */
  function showError(msg) {
    const el = document.getElementById('authError');
    if (!el) return;
    el.textContent = msg;
    el.style.display = 'block';
    setTimeout(() => { el.style.display = 'none'; }, 4000);
  }
  function showSuccess(msg) {
    const el = document.getElementById('authSuccess');
    if (!el) return;
    el.textContent = msg;
    el.style.display = 'block';
  }

  /* ── Button loading state ── */
  function setLoading(btn, loading) {
    const text   = btn.querySelector('.btn-text');
    const loader = btn.querySelector('.btn-loader');
    if (loading) {
      btn.disabled = true;
      if (text)   text.style.display   = 'none';
      if (loader) loader.style.display = 'inline';
    } else {
      btn.disabled = false;
      if (text)   text.style.display   = 'inline';
      if (loader) loader.style.display = 'none';
    }
  }

  /* ══════════════════════════════════
     LOGIN FORM
  ══════════════════════════════════ */
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn      = document.getElementById('loginBtn');
      const email    = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      if (!email || !password) { showError('Please fill in all fields.'); return; }

      setLoading(btn, true);

      try {
        const res  = await fetch(`${API_BASE}/login`, {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ email, password }),
        });
        const data = await res.json();

        if (res.ok && data.token) {
          // Store token and user info
          localStorage.setItem('neoToken', data.token);
          localStorage.setItem('neoUser',  JSON.stringify(data.user));
          showSuccess('Login successful! Redirecting...');
          setTimeout(() => { window.location.href = 'dashboard.html'; }, 800);
        } else {
          showError(data.message || 'Login failed. Please check your credentials.');
        }
      } catch (err) {
        // If backend not running, simulate a demo login
        console.warn('Backend not reachable, using demo mode:', err.message);
        const demoUser = { name: email.split('@')[0], email };
        localStorage.setItem('neoToken', 'demo-token-' + Date.now());
        localStorage.setItem('neoUser',  JSON.stringify(demoUser));
        showSuccess('Demo login successful! Redirecting...');
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 800);
      } finally {
        setLoading(btn, false);
      }
    });
  }

  /* ══════════════════════════════════
     REGISTER FORM
  ══════════════════════════════════ */
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn             = document.getElementById('registerBtn');
      const name            = document.getElementById('name').value.trim();
      const email           = document.getElementById('email').value.trim();
      const password        = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirmPassword').value;
      const terms           = document.getElementById('terms').checked;

      if (!name || !email || !password || !confirmPassword) {
        showError('Please fill in all fields.'); return;
      }
      if (password !== confirmPassword) {
        showError('Passwords do not match.'); return;
      }
      if (password.length < 8) {
        showError('Password must be at least 8 characters.'); return;
      }
      if (!terms) {
        showError('Please accept the Terms of Service.'); return;
      }

      setLoading(btn, true);

      try {
        const res  = await fetch(`${API_BASE}/register`, {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ name, email, password }),
        });
        const data = await res.json();

        if (res.ok) {
          showSuccess('Account created! Redirecting to login...');
          setTimeout(() => { window.location.href = 'login.html'; }, 1200);
        } else {
          showError(data.message || 'Registration failed. Please try again.');
        }
      } catch (err) {
        // Demo mode
        console.warn('Backend not reachable, demo registration:', err.message);
        showSuccess('Demo account created! Redirecting to login...');
        setTimeout(() => { window.location.href = 'login.html'; }, 1200);
      } finally {
        setLoading(btn, false);
      }
    });
  }

  /* ── Redirect if already logged in ── */
  const token = localStorage.getItem('neoToken');
  if (token && (window.location.pathname.includes('login') || window.location.pathname.includes('register'))) {
    window.location.href = 'dashboard.html';
  }
});
