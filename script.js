// ---------- Typing effect ----------
const roles = ['Full Stack Developer', 'AI Enthusiast', 'Problem Solver', 'Hackathon Competitor'];
const typed = document.getElementById('typed');
let r = 0, c = 0, deleting = false;
function type() {
  const word = roles[r];
  typed.textContent = deleting ? word.slice(0, --c) : word.slice(0, ++c);
  let delay = deleting ? 45 : 90;
  if (!deleting && c === word.length) { delay = 1500; deleting = true; }
  else if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; delay = 400; }
  setTimeout(type, delay);
}
type();

// ---------- Navbar, progress, back-to-top ----------
const nav = document.getElementById('nav');
const progress = document.getElementById('progress');
const toTop = document.getElementById('toTop');
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  const h = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = (y / h) * 100 + '%';
  nav.classList.toggle('scrolled', y > 40);
  toTop.classList.toggle('show', y > 500);
});
toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

// ---------- Mobile menu ----------
const burger = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');
burger.addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

// ---------- Active link on scroll ----------
const sections = document.querySelectorAll('section[id]');
const links = document.querySelectorAll('.nav-links a');
const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });
sections.forEach(s => spy.observe(s));

// ---------- Reveal on scroll ----------
const io = new IntersectionObserver((entries, obs) => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) {
      setTimeout(() => e.target.classList.add('visible'), (i % 4) * 90);
      obs.unobserve(e.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// ---------- Counters ----------
const counters = document.querySelectorAll('[data-count]');
const co = new IntersectionObserver((entries, obs) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, target = +el.dataset.count;
    let n = 0;
    const step = Math.max(1, Math.ceil(target / 40));
    const t = setInterval(() => {
      n = Math.min(target, n + step);
      el.textContent = n;
      if (n === target) clearInterval(t);
    }, 40);
    obs.unobserve(el);
  });
}, { threshold: 0.6 });
counters.forEach(el => co.observe(el));

// ---------- 3D tilt on project cards ----------
document.querySelectorAll('.tilt').forEach(card => {
  card.addEventListener('mousemove', e => {
    const b = card.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5;
    const y = (e.clientY - b.top) / b.height - 0.5;
    card.style.transform = `perspective(800px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-6px)`;
  });
  card.addEventListener('mouseleave', () => (card.style.transform = ''));
});

// ---------- Particle network background ----------
const canvas = document.getElementById('bg');
const ctx = canvas.getContext('2d');
let W, H, pts = [];
const mouse = { x: null, y: null };
function resize() {
  W = canvas.width = innerWidth;
  H = canvas.height = innerHeight;
  const count = Math.min(90, Math.floor((W * H) / 18000));
  pts = Array.from({ length: count }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5
  }));
}
addEventListener('resize', resize);
addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
function draw() {
  ctx.clearRect(0, 0, W, H);
  pts.forEach((p, i) => {
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > W) p.vx *= -1;
    if (p.y < 0 || p.y > H) p.vy *= -1;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(158,192,255,.7)';
    ctx.fill();
    for (let j = i + 1; j < pts.length; j++) {
      const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < 130) {
        ctx.strokeStyle = `rgba(79,140,255,${0.18 * (1 - d / 130)})`;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      }
    }
    if (mouse.x !== null) {
      const d = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (d < 160) {
        ctx.strokeStyle = `rgba(212,167,58,${0.35 * (1 - d / 160)})`;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
  });
  requestAnimationFrame(draw);
}
resize();
draw();

// ---------- Contact form (opens email app) ----------
document.getElementById('form').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const msg = document.getElementById('msg').value.trim();
  const subject = encodeURIComponent('Portfolio message from ' + name);
  const body = encodeURIComponent(msg + '\n\nFrom: ' + name + ' (' + email + ')');
  location.href = `mailto:praveensindagi744@gmail.com?subject=${subject}&body=${body}`;
  document.getElementById('note').textContent = 'Opening your email app...';
});

// ---------- Portfolio <-> Biodata switch ----------
const sw = document.getElementById('switch');
const portfolioView = document.getElementById('portfolioView');
const biodataView = document.getElementById('biodataView');
const swButtons = sw.querySelectorAll('button');

function setView(view, { scroll = true } = {}) {
  const isBio = view === 'biodata';
  portfolioView.hidden = isBio;
  biodataView.hidden = !isBio;
  document.body.classList.toggle('biodata-mode', isBio);
  sw.classList.toggle('is-biodata', isBio);
  navLinks.classList.remove('open');
  swButtons.forEach(b => {
    const on = b.dataset.view === view;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', on);
  });
  document.title = isBio
    ? 'Biodata | Praveen Mallesh Sindagi'
    : 'Praveen Mallesh Sindagi | Full Stack Developer';
  try { localStorage.setItem('view', view); } catch (e) {}
  history.replaceState(null, '', isBio ? '#biodata' : location.pathname);
  if (scroll) scrollTo({ top: 0, left: 0, behavior: 'instant' });
  window.dispatchEvent(new Event('scroll'));
}
swButtons.forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
document.getElementById('logo').addEventListener('click', e => {
  if (document.body.classList.contains('biodata-mode')) { e.preventDefault(); setView('portfolio'); }
});
// open the right view on load (#biodata link or last choice)
let startView = 'portfolio';
try { startView = localStorage.getItem('view') || 'portfolio'; } catch (e) {}
if (location.hash === '#biodata') startView = 'biodata';
if (startView === 'biodata') setView('biodata', { scroll: false });

// ---------- Footer year ----------
document.getElementById('year').textContent = new Date().getFullYear();
