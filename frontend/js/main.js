/* ============================================================
   SANZ NeoCV AI — main.js
   Landing page: navbar, counter animation, hamburger menu
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Navbar scroll effect ── */
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    });
  }

  /* ── Hamburger / Mobile Menu ── */
  const hamburger  = document.getElementById('hamburger');
  const mobileNav  = document.getElementById('mobileNav');
  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', open);
    });
    // Close on link click
    mobileNav.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => mobileNav.classList.remove('open'))
    );
  }

  /* ── Animated Counter ── */
  function animateCounter(el, target, duration = 1800) {
    const start    = performance.now();
    const startVal = 0;
    const isLarge  = target > 999;

    function update(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased   = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + (target - startVal) * eased);
      el.textContent = isLarge ? current.toLocaleString() : current;
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  /* Intersection Observer to trigger counters when visible */
  const statNums = document.querySelectorAll('.stat-num[data-target]');
  if (statNums.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el     = entry.target;
          const target = parseInt(el.dataset.target, 10);
          animateCounter(el, target);
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    statNums.forEach(el => observer.observe(el));
  }

  /* ── Scroll-triggered card animations ── */
  const cards = document.querySelectorAll('.feature-card, .step');
  if (cards.length) {
    const cardObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          entry.target.style.animationDelay = `${i * 0.08}s`;
          entry.target.classList.add('animate-in');
          cardObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    // Add base style
    cards.forEach(card => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(20px)';
      card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      cardObserver.observe(card);
    });

    // Animate in class just sets opacity/transform back
    document.head.insertAdjacentHTML('beforeend',
      '<style>.animate-in { opacity:1 !important; transform:translateY(0) !important; }</style>'
    );
  }

  /* ── Smooth scroll for anchor links ── */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ── Check if user is already logged in (redirect to dashboard) ── */
  if (window.location.pathname.includes('index')) {
    const token = localStorage.getItem('neoToken');
    // Optional: uncomment to auto-redirect logged-in users
    // if (token) window.location.href = 'dashboard.html';
  }
});

window.addEventListener("load", () => {

  const loader = document.getElementById("loader");

  // Welcome Voice
  setTimeout(() => {

    const speech = new SpeechSynthesisUtterance(
      "Welcome to SANZ NeoCV AI"
    );

    speech.volume = 1;
    speech.rate = 0.95;
    speech.pitch = 1;

    window.speechSynthesis.speak(speech);

  }, 1000);

  // Hide Loader After 8 Seconds
  setTimeout(() => {

    loader.style.opacity = "0";
    loader.style.transition = "1s";

    setTimeout(() => {
      loader.style.display = "none";
    }, 1000);

  }, 8000);

});