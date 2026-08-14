// ---------- preloader: JARVIS arc-reactor boot screen ----------
(function () {
  const pl = document.getElementById('preloader');
  if (!pl) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.add('preloading');
  const hide = () => {
    pl.classList.add('done');
    document.body.classList.remove('preloading');
    setTimeout(() => { pl.style.display = 'none'; }, 800);
  };
  setTimeout(hide, reduce ? 500 : 2600);
})();

// ---------- scroll reveal ----------
const revealEls = document.querySelectorAll('.reveal');
const projectCards = document.querySelectorAll('.project-card');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
revealEls.forEach((el) => revealObserver.observe(el));

const cardObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      cardObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });
projectCards.forEach((el) => cardObserver.observe(el));

// ---------- navbar background on scroll ----------
const navbar = document.getElementById('navbar');
const onScroll = () => {
  if (window.scrollY > 40) navbar.classList.add('scrolled');
  else navbar.classList.remove('scrolled');
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---------- mobile menu (slide-in panel + scrim, keyboard/tap accessible) ----------
const burger = document.getElementById('navBurger');
const navLinksList = document.getElementById('navLinks');
const navScrim = document.getElementById('navScrim');

function setMenuOpen(open) {
  navLinksList.classList.add('mobile-menu'); // CSS only activates it under the phone breakpoint
  navLinksList.classList.toggle('open', open);
  navScrim.classList.toggle('open', open);
  burger.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';
}

if (burger) {
  burger.addEventListener('click', () => {
    setMenuOpen(!navLinksList.classList.contains('open'));
  });
  navScrim.addEventListener('click', () => setMenuOpen(false));
  document.querySelectorAll('.nav-link, .btn-nav-mobile').forEach((a) =>
    a.addEventListener('click', () => setMenuOpen(false))
  );
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenuOpen(false);
  });
  // if the viewport is resized past the phone breakpoint while open, reset state
  window.addEventListener('resize', () => {
    if (window.innerWidth > 720) setMenuOpen(false);
  });
}

// ---------- typed role text ----------
const roles = [
  'AI Automation Builder',
  'Pembuat JARVIS — Asisten AI 24/7',
  'Pembuat Friday — AI Trading Bot',
  'Self-Hosted AI Enthusiast',
];
const typedEl = document.getElementById('typedRole');
let roleIdx = 0, charIdx = 0, deleting = false;

function typeLoop() {
  if (!typedEl) return;
  const current = roles[roleIdx];
  if (!deleting) {
    charIdx++;
    typedEl.textContent = current.slice(0, charIdx);
    if (charIdx === current.length) {
      deleting = true;
      setTimeout(typeLoop, 1800);
      return;
    }
  } else {
    charIdx--;
    typedEl.textContent = current.slice(0, charIdx);
    if (charIdx === 0) {
      deleting = false;
      roleIdx = (roleIdx + 1) % roles.length;
    }
  }
  setTimeout(typeLoop, deleting ? 28 : 48);
}
typeLoop();

// ---------- animated stat counters ----------
const statNums = document.querySelectorAll('.stat-num');
const statObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1200;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    statObserver.unobserve(el);
  });
}, { threshold: 0.5 });
statNums.forEach((el) => statObserver.observe(el));

// ---------- cursor glow (desktop only) ----------
const cursorGlow = document.getElementById('cursorGlow');
if (window.matchMedia('(hover: hover)').matches && cursorGlow) {
  window.addEventListener('mousemove', (e) => {
    cursorGlow.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
    cursorGlow.classList.add('active');
  });
  document.addEventListener('mouseleave', () => cursorGlow.classList.remove('active'));
}

// ---------- hero orb canvas (JARVIS-style, lightweight) ----------
const canvas = document.getElementById('orbCanvas');
if (canvas) {
  const ctx = canvas.getContext('2d');
  let w, h, dpr;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  const rings = [
    { r: 0.30, speed: 0.006, dash: [18, 14], width: 1.4, dir: 1 },
    { r: 0.38, speed: -0.004, dash: [3, 10], width: 1.2, dir: -1 },
    { r: 0.46, speed: 0.003, dash: [40, 20], width: 1, dir: 1 },
  ];
  let t = 0;
  let running = true;
  const io = new IntersectionObserver((entries) => {
    running = entries[0].isIntersecting;
  });
  io.observe(canvas);

  function draw() {
    requestAnimationFrame(draw);
    if (!running) return;
    t += 1;
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, base = Math.min(w, h) / 2;

    // soft core glow
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, base * 0.28);
    grad.addColorStop(0, 'rgba(124,232,255,0.55)');
    grad.addColorStop(1, 'rgba(79,216,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(cx, cy, base * 0.28, 0, Math.PI * 2); ctx.fill();

    rings.forEach((ring) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * ring.speed * ring.dir);
      ctx.beginPath();
      ctx.setLineDash(ring.dash);
      ctx.lineDashOffset = -t * 0.5;
      ctx.strokeStyle = 'rgba(79,216,255,0.55)';
      ctx.lineWidth = ring.width;
      ctx.arc(0, 0, base * ring.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });
  }
  draw();
}

// ---------- arc-reactor orb: random smooth drift + zoom + rotate with scroll ----------
// As you scroll, the spinning orb (next to the name) travels DOWN the page on an
// organic "random"-feeling path (built from several sine waves at unrelated
// frequencies, so it wanders instead of a regular zigzag), while zooming in/out
// and rotating. All tied to scroll position, so scrolling up reverses it.
// Amplitudes scale with the viewport, so it adapts to phone / tablet / desktop.
const heroOrbMove = document.getElementById('heroOrbMove');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (heroOrbMove && !reduceMotion) {
  let tX = 0, tY = 0, tS = 1, tR = 0;   // targets
  let cX = 0, cY = 0, cS = 1, cR = 0;   // current (eased)

  function computeOrbTarget() {
    const doc = document.documentElement;
    const max = (doc.scrollHeight - window.innerHeight) || 1;
    const p = Math.min(1, Math.max(0, window.scrollY / max)); // 0 (top) → 1 (bottom)
    const vw = window.innerWidth, vh = window.innerHeight;

    // horizontal: big leftward sweep (from its right anchor all the way toward
    // the left side by the bottom of the page) + organic wander from 3 sines at
    // unrelated frequencies = "random" but perfectly smooth. Scales with width.
    const drift = Math.min(vw * 0.62, 900);
    const amp = Math.min(vw * 0.14, 190);
    tX = -p * drift
       + Math.sin(p * 6.3) * amp * 0.6
       + Math.sin(p * 3.1 + 1.7) * amp * 0.4
       + Math.sin(p * 11.0 + 3.0) * amp * 0.2;

    // vertical: travel from centered (top) down to near the bottom edge (scaled
    // to viewport height so it feels right on phone / tablet / desktop)
    tY = (p * 0.9 - 0.05) * vh * 0.5;

    // zoom in / out — two sines for an irregular "breathing" scale (~0.75–1.25)
    tS = 1 + Math.sin(p * 5.0) * 0.16 + Math.sin(p * 2.1 + 1.0) * 0.08;

    // rotate as you scroll (on top of the canvas's own constant spin)
    tR = p * 210;
  }

  computeOrbTarget();
  cX = tX; cY = tY; cS = tS; cR = tR;

  (function animateOrb() {
    requestAnimationFrame(animateOrb);
    // read the live scroll position every frame (robust — never depends on
    // scroll events firing) then ease toward it so the motion trails smoothly.
    computeOrbTarget();
    cX += (tX - cX) * 0.08;
    cY += (tY - cY) * 0.08;
    cS += (tS - cS) * 0.08;
    cR += (tR - cR) * 0.08;
    heroOrbMove.style.transform =
      `translate(${cX.toFixed(1)}px, ${cY.toFixed(1)}px) scale(${cS.toFixed(3)}) rotate(${cR.toFixed(1)}deg)`;
  })();
}

// ---------- 3D tilt on project cards (desktop pointer only) ----------
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const MAX = 5; // max tilt degrees
  document.querySelectorAll('.project-card').forEach((card) => {
    let raf = null;
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.15s ease-out, border-color 0.4s, box-shadow 0.5s';
    });
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;   // -0.5 .. 0.5
      const py = (e.clientY - r.top) / r.height - 0.5;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        card.style.transform =
          `perspective(1000px) rotateX(${(-py * MAX).toFixed(2)}deg) rotateY(${(px * MAX).toFixed(2)}deg) translateY(-6px)`;
      });
    });
    card.addEventListener('mouseleave', () => {
      if (raf) cancelAnimationFrame(raf);
      card.style.transition = '';   // back to the smooth CSS return
      card.style.transform = '';
    });
  });
})();

// ---------- footer year ----------
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
