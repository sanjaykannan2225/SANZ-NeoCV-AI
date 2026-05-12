/* ============================================================
   SANZ NeoCV AI — particles.js
   Canvas-based particle animation for cyberpunk background
   ============================================================ */

(function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W, H, particles = [], animId;

  // Config
  const CONFIG = {
    count:        60,
    speed:        0.3,
    radius:       { min: 1, max: 2.5 },
    opacity:      { min: 0.05, max: 0.35 },
    color:        '#00ff88',
    lineColor:    'rgba(0,255,136,',
    lineDistance: 130,
    lineOpacity:  0.08,
  };

  /* ── Resize ── */
  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  /* ── Particle Constructor ── */
  class Particle {
    constructor() { this.reset(true); }

    reset(init = false) {
      this.x   = Math.random() * W;
      this.y   = init ? Math.random() * H : (Math.random() < 0.5 ? -5 : H + 5);
      this.vx  = (Math.random() - 0.5) * CONFIG.speed;
      this.vy  = (Math.random() - 0.5) * CONFIG.speed;
      this.r   = CONFIG.radius.min + Math.random() * (CONFIG.radius.max - CONFIG.radius.min);
      this.op  = CONFIG.opacity.min + Math.random() * (CONFIG.opacity.max - CONFIG.opacity.min);
      this.glow = Math.random() > 0.85; // 15% particles glow brighter
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      // Wrap around edges
      if (this.x < -10) this.x = W + 10;
      if (this.x > W + 10) this.x = -10;
      if (this.y < -10) this.y = H + 10;
      if (this.y > H + 10) this.y = -10;
    }

    draw() {
      ctx.save();
      if (this.glow) {
        ctx.shadowBlur  = 8;
        ctx.shadowColor = CONFIG.color;
      }
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = CONFIG.color;
      ctx.globalAlpha = this.op * (this.glow ? 2 : 1);
      ctx.fill();
      ctx.restore();
    }
  }

  /* ── Draw connecting lines ── */
  function drawLines() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONFIG.lineDistance) {
          const alpha = CONFIG.lineOpacity * (1 - dist / CONFIG.lineDistance);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = CONFIG.lineColor + alpha + ')';
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  /* ── Main Loop ── */
  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    drawLines();
    animId = requestAnimationFrame(loop);
  }

  /* ── Init ── */
  function init() {
    resize();
    particles = Array.from({ length: CONFIG.count }, () => new Particle());
    if (animId) cancelAnimationFrame(animId);
    loop();
  }

  /* ── Mouse parallax ── */
  let mouseX = W / 2, mouseY = H / 2;
  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    // Gently push particles away from cursor
    particles.forEach(p => {
      const dx = p.x - mouseX, dy = p.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 80) {
        p.vx += dx / dist * 0.05;
        p.vy += dy / dist * 0.05;
        // Cap speed
        const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (speed > CONFIG.speed * 3) {
          p.vx = (p.vx / speed) * CONFIG.speed * 3;
          p.vy = (p.vy / speed) * CONFIG.speed * 3;
        }
      }
    });
  });

  window.addEventListener('resize', () => {
    resize();
    // Reposition particles that are now out of bounds
    particles.forEach(p => {
      if (p.x > W) p.x = Math.random() * W;
      if (p.y > H) p.y = Math.random() * H;
    });
  });

  // Start
  init();
})();
