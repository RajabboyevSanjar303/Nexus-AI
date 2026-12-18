
// ── LOADER ─────────────────────────────────────────────────────────────────
const bar = document.getElementById('loader-bar');
const pct = document.getElementById('loader-pct');
let p = 0;
const int = setInterval(() => {
  p = Math.min(p + Math.random() * 3.5 + 0.5, 100);
  bar.style.width = p + '%';
  pct.textContent = Math.floor(p) + '%';
  if (p >= 100) {
    clearInterval(int);
    setTimeout(() => {
      document.getElementById('loader').classList.add('hidden');
      startHeroAnims();
    }, 300);
  }
}, 30);

// ── CURSOR ──────────────────────────────────────────────────────────────────
const dot = document.getElementById('cursor-dot');
const ring = document.getElementById('cursor-ring');
let mx = 0, my = 0, rx = 0, ry = 0;
document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.left = mx + 'px'; dot.style.top = my + 'px'; });
const animCursor = () => { rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12; ring.style.left = rx + 'px'; ring.style.top = ry + 'px'; requestAnimationFrame(animCursor); };
animCursor();
document.querySelectorAll('button,a,.service-card,.team-card,.blog-card,.portfolio-item').forEach(el => {
  el.addEventListener('mouseenter', () => { dot.style.width = '12px'; dot.style.height = '12px'; ring.style.width = '56px'; ring.style.height = '56px'; ring.style.opacity = '0.5'; });
  el.addEventListener('mouseleave', () => { dot.style.width = '8px'; dot.style.height = '8px'; ring.style.width = '40px'; ring.style.height = '40px'; ring.style.opacity = '1'; });
});

// ── PARTICLE BACKGROUND ──────────────────────────────────────────────────────
const pc = document.getElementById('particle-canvas');
const pctx = pc.getContext('2d');
pc.width = window.innerWidth; pc.height = window.innerHeight;
window.addEventListener('resize', () => { pc.width = window.innerWidth; pc.height = window.innerHeight; });
const PARTICLES = Array.from({length: 120}, () => ({
  x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight,
  vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
  size: Math.random() * 1.5 + 0.5, opacity: Math.random() * 0.5 + 0.1,
  hue: Math.random() > 0.7 ? 220 : (Math.random() > 0.5 ? 195 : 250)
}));
const animParticles = () => {
  pctx.clearRect(0, 0, pc.width, pc.height);
  PARTICLES.forEach(p => {
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0) p.x = pc.width; if (p.x > pc.width) p.x = 0;
    if (p.y < 0) p.y = pc.height; if (p.y > pc.height) p.y = 0;
    pctx.beginPath(); pctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    pctx.fillStyle = `hsla(${p.hue}, 80%, 70%, ${p.opacity})`;
    pctx.fill();
  });
  PARTICLES.forEach((a, i) => {
    PARTICLES.slice(i + 1).forEach(b => {
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 120) {
        pctx.beginPath(); pctx.moveTo(a.x, a.y); pctx.lineTo(b.x, b.y);
        pctx.strokeStyle = `rgba(99,102,241,${(1 - d / 120) * 0.12})`; pctx.lineWidth = 0.5; pctx.stroke();
      }
    });
  });
  requestAnimationFrame(animParticles);
};
animParticles();

// ── THREE.JS HERO 3D OBJECT ─────────────────────────────────────────────────
const hCanvas = document.getElementById('hero-canvas');
const renderer = new THREE.WebGLRenderer({ canvas: hCanvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(hCanvas.offsetWidth, hCanvas.offsetHeight);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, hCanvas.offsetWidth / hCanvas.offsetHeight, 0.1, 100);
camera.position.set(0, 0, 5);

// Main icosahedron
const geo = new THREE.IcosahedronGeometry(1.6, 1);
const mat = new THREE.MeshPhongMaterial({
  color: 0x4f46e5, emissive: 0x1a0d4d, wireframe: false,
  shininess: 120, specular: 0x6366f1, transparent: true, opacity: 0.85
});
const mesh = new THREE.Mesh(geo, mat);
scene.add(mesh);

// Wireframe
const wMat = new THREE.MeshBasicMaterial({ color: 0x818cf8, wireframe: true, transparent: true, opacity: 0.25 });
const wMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.62, 1), wMat);
scene.add(wMesh);

// Orbit rings
const makeRing = (r, color, rx = 0, ry = 0) => {
  const g = new THREE.TorusGeometry(r, 0.012, 12, 100);
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5 });
  const t = new THREE.Mesh(g, m);
  t.rotation.x = rx; t.rotation.y = ry;
  scene.add(t); return t;
};
const ring1 = makeRing(2.3, 0x6366f1, 0.5, 0.2);
const ring2 = makeRing(2.8, 0x22d3ee, 1.2, 0.5);
const ring3 = makeRing(3.2, 0xa5b4fc, 0.2, 1.0);

// Floating orbs
const orbs = Array.from({length: 14}, () => {
  const g = new THREE.SphereGeometry(0.06 + Math.random() * 0.08, 8, 8);
  const m = new THREE.MeshBasicMaterial({ color: Math.random() > 0.5 ? 0x818cf8 : 0x22d3ee, transparent: true, opacity: 0.7 });
  const o = new THREE.Mesh(g, m);
  const theta = Math.random() * Math.PI * 2, phi = Math.random() * Math.PI;
  const r = 2.1 + Math.random() * 1.5;
  o.position.set(r * Math.sin(phi) * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta), r * Math.cos(phi));
  o._angle = Math.random() * Math.PI * 2;
  o._speed = 0.003 + Math.random() * 0.008;
  o._radius = 2.1 + Math.random() * 1.5;
  scene.add(o); return o;
});

// Lights
scene.add(Object.assign(new THREE.AmbientLight(0x4338ca, 0.5)));
const l1 = new THREE.PointLight(0x818cf8, 2, 20); l1.position.set(3, 3, 3); scene.add(l1);
const l2 = new THREE.PointLight(0x22d3ee, 1.5, 20); l2.position.set(-3, -2, 2); scene.add(l2);

let mouseX = 0, mouseY = 0;
document.addEventListener('mousemove', e => { mouseX = (e.clientX / window.innerWidth - 0.5) * 2; mouseY = (e.clientY / window.innerHeight - 0.5) * 2; });

let heroT = 0;
const animHero = () => {
  heroT += 0.008;
  mesh.rotation.y += 0.004; mesh.rotation.x += 0.002;
  wMesh.rotation.y = mesh.rotation.y; wMesh.rotation.x = mesh.rotation.x;
  ring1.rotation.y += 0.006; ring1.rotation.z += 0.003;
  ring2.rotation.x += 0.005; ring2.rotation.z += 0.004;
  ring3.rotation.y -= 0.004; ring3.rotation.x += 0.002;
  camera.position.x += (mouseX * 1.2 - camera.position.x) * 0.04;
  camera.position.y += (-mouseY * 0.8 - camera.position.y) * 0.04;
  camera.lookAt(scene.position);
  orbs.forEach(o => {
    o._angle += o._speed;
    o.position.x = o._radius * Math.cos(o._angle);
    o.position.z = o._radius * Math.sin(o._angle) * 0.6;
    o.position.y += Math.sin(heroT * 0.5 + o._angle) * 0.003;
  });
  renderer.render(scene, camera);
  requestAnimationFrame(animHero);
};

window.addEventListener('resize', () => {
  const w = hCanvas.offsetWidth, h = hCanvas.offsetHeight;
  renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
});

// ── PORTFOLIO MINI CANVASES ──────────────────────────────────────────────────
function makePortfolioCanvas(id, drawFn) {
  const c = document.getElementById(id);
  if (!c) return;
  const ctx = c.getContext('2d');
  let t = 0;
  const anim = () => { ctx.clearRect(0, 0, c.width, c.height); drawFn(ctx, c.width, c.height, t); t += 0.02; requestAnimationFrame(anim); };
  anim();
}
makePortfolioCanvas('portfolio-canvas-1', (ctx, w, h, t) => {
  for (let i = 0; i < 60; i++) {
    const x = (Math.cos(i * 0.52 + t * 0.4) * 0.4 + 0.5) * w;
    const y = (Math.sin(i * 0.52 + t * 0.4) * 0.4 + 0.5) * h;
    ctx.beginPath(); ctx.arc(x, y, 1.5 + Math.sin(i + t) * 1, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${100 + i * 2},${100},${255},${0.4 + Math.sin(i + t) * 0.3})`; ctx.fill();
    if (i > 0) {
      const px = (Math.cos((i - 1) * 0.52 + t * 0.4) * 0.4 + 0.5) * w;
      const py = (Math.sin((i - 1) * 0.52 + t * 0.4) * 0.4 + 0.5) * h;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y);
      ctx.strokeStyle = 'rgba(99,102,241,0.2)'; ctx.lineWidth = 0.5; ctx.stroke();
    }
  }
});
makePortfolioCanvas('portfolio-canvas-2', (ctx, w, h, t) => {
  for (let i = 0; i < 40; i++) {
    const x = (i / 40) * w;
    const y = h / 2 + Math.sin(i * 0.4 + t * 2) * 40 + Math.sin(i * 0.2 + t) * 20;
    ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(16,185,129,${0.3 + Math.sin(i + t) * 0.2})`; ctx.fill();
  }
});
makePortfolioCanvas('portfolio-canvas-3', (ctx, w, h, t) => {
  for (let i = 0; i < 80; i++) {
    const x = Math.random() * w, y = Math.random() * h;
    ctx.beginPath(); ctx.arc(x, y, 0.8, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(236,72,153,${Math.random() * 0.3})`; ctx.fill();
  }
  ctx.beginPath();
  for (let i = 0; i < w; i++) {
    const y = h / 2 + Math.sin(i * 0.04 + t * 3) * 30;
    i === 0 ? ctx.moveTo(i, y) : ctx.lineTo(i, y);
  }
  ctx.strokeStyle = 'rgba(236,72,153,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
});

// ── HERO ANIMATIONS ──────────────────────────────────────────────────────────
function startHeroAnims() {
  animHero();
  const els = [
    { el: document.getElementById('hero-badge'), delay: 0 },
    { el: document.getElementById('hero-title'), delay: 200 },
    { el: document.getElementById('hero-sub'), delay: 400 },
    { el: document.getElementById('hero-actions'), delay: 600 },
    { el: document.getElementById('hero-stats'), delay: 800 },
    { el: document.getElementById('hero-canvas-wrap'), delay: 300 },
  ];
  els.forEach(({ el, delay }) => {
    if (!el) return;
    setTimeout(() => { el.style.transition = 'opacity 0.8s cubic-bezier(0.23,1,0.32,1), transform 0.8s cubic-bezier(0.23,1,0.32,1)'; el.style.opacity = '1'; el.style.transform = 'none'; }, delay);
  });
}

// ── SCROLL REVEALS ───────────────────────────────────────────────────────────
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('revealed'); observer.unobserve(e.target); } });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal,.reveal-left,.reveal-right').forEach(el => observer.observe(el));

// ── NAVBAR SCROLL ────────────────────────────────────────────────────────────
const navbar = document.getElementById('navbar');
const backTop = document.getElementById('back-top');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
  backTop.classList.toggle('visible', window.scrollY > 400);
});

// ── SCROLL TO ────────────────────────────────────────────────────────────────
function scrollTo(selector) {
  const el = document.querySelector(selector);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

// ── MOBILE MENU ──────────────────────────────────────────────────────────────
let menuOpen = false;
function toggleMenu() {
  menuOpen = !menuOpen;
  document.getElementById('mobile-menu').classList.toggle('open', menuOpen);
  const spans = document.querySelectorAll('.nav-burger span');
  if (menuOpen) {
    spans[0].style.transform = 'rotate(45deg) translate(5px,5px)';
    spans[1].style.opacity = '0';
    spans[2].style.transform = 'rotate(-45deg) translate(5px,-5px)';
  } else {
    spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  }
}

// ── STATS COUNTER ────────────────────────────────────────────────────────────
const counterObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const el = e.target;
      const target = +el.getAttribute('data-target');
      const suffix = target > 99 ? (target >= 1000 ? '+' : '%') : '+';
      let current = 0;
      const duration = 2000, steps = 80;
      const inc = target / steps;
      const timer = setInterval(() => {
        current = Math.min(current + inc, target);
        el.textContent = (target >= 1000 ? Math.floor(current).toLocaleString() : Math.floor(current)) + suffix;
        if (current >= target) clearInterval(timer);
      }, duration / steps);
      counterObs.unobserve(el);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('[data-target]').forEach(el => counterObs.observe(el));

// ── DARK MODE TOGGLE ──────────────────────────────────────────────────────────
function toggleDarkMode(toggle) {
  const isDark = !document.body.classList.contains('light');
  document.body.classList.toggle('light', isDark);
  document.getElementById('theme-knob').style.transform = isDark ? 'translateX(24px)' : 'translateX(0)';
  toggle.style.background = isDark ? 'rgba(245,158,11,0.2)' : 'rgba(99,102,241,0.15)';
}

// ── 3D CARD TILT ─────────────────────────────────────────────────────────────
document.querySelectorAll('.service-card,.team-card,.blog-card,.pricing-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `translateY(-8px) perspective(600px) rotateX(${-y * 10}deg) rotateY(${x * 10}deg)`;
  });
  card.addEventListener('mouseleave', () => { card.style.transform = ''; });
});
