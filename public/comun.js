// ====== Utilidades comunes: nieve, guirnalda, confeti, avisos ======

// --- Nieve ---
(function nieve() {
  const c = document.createElement('canvas');
  c.id = 'nieve';
  document.body.prepend(c);
  const ctx = c.getContext('2d');
  let copos = [];
  function tam() {
    c.width = innerWidth * devicePixelRatio;
    c.height = innerHeight * devicePixelRatio;
    const n = Math.round(Math.min(140, (innerWidth * innerHeight) / 9000));
    copos = Array.from({ length: n }, () => ({
      x: Math.random() * c.width, y: Math.random() * c.height,
      r: (Math.random() * 2.2 + 0.8) * devicePixelRatio,
      v: (Math.random() * 0.6 + 0.3) * devicePixelRatio,
      d: Math.random() * Math.PI * 2,
    }));
  }
  addEventListener('resize', tam);
  tam();
  (function paso() {
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (const p of copos) {
      p.y += p.v; p.d += 0.01; p.x += Math.sin(p.d) * 0.4 * devicePixelRatio;
      if (p.y > c.height) { p.y = -5; p.x = Math.random() * c.width; }
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(paso);
  })();
})();

// --- Guirnalda de luces ---
function pintarGuirnalda(el) {
  const colores = ['#ff3b3b', '#ffd23f', '#3bff7c', '#3bc8ff', '#ff7bf2'];
  const n = Math.ceil(el.clientWidth / 44);
  el.innerHTML = '';
  for (let i = 0; i < n; i++) {
    const b = document.createElement('i');
    const col = colores[i % colores.length];
    b.style.cssText = `left:${i * 44 + 17}px;background:${col};color:${col};animation-delay:${(i % 3) * 0.4}s`;
    el.appendChild(b);
  }
}
document.querySelectorAll('.guirnalda').forEach(pintarGuirnalda);
addEventListener('resize', () => document.querySelectorAll('.guirnalda').forEach(pintarGuirnalda));

// --- Confeti / fuegos ---
function confeti(segundos = 4, intenso = false) {
  let c = document.getElementById('confeti');
  if (!c) { c = document.createElement('canvas'); c.id = 'confeti'; document.body.appendChild(c); }
  const ctx = c.getContext('2d');
  c.width = innerWidth; c.height = innerHeight;
  const colores = ['#f4c430', '#c8102e', '#1c7a4c', '#ffffff', '#ffe08a', '#e63946'];
  const piezas = Array.from({ length: intenso ? 320 : 160 }, () => ({
    x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.5,
    w: 6 + Math.random() * 8, h: 8 + Math.random() * 10,
    vy: 2 + Math.random() * 4, vx: -2 + Math.random() * 4,
    rot: Math.random() * 6, vr: -0.2 + Math.random() * 0.4,
    col: colores[(Math.random() * colores.length) | 0],
  }));
  const fin = performance.now() + segundos * 1000;
  (function paso(t) {
    ctx.clearRect(0, 0, c.width, c.height);
    for (const p of piezas) {
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      if (p.y > c.height + 20 && t < fin) { p.y = -20; p.x = Math.random() * c.width; }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.col; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
    }
    if (t < fin + 3000) requestAnimationFrame(paso); else ctx.clearRect(0, 0, c.width, c.height);
  })(performance.now());
}

// --- Avisos tipo "toast" ---
function aviso(texto, error = false, ms = 3500) {
  let caja = document.querySelector('.toast-caja');
  if (!caja) { caja = document.createElement('div'); caja.className = 'toast-caja'; document.body.appendChild(caja); }
  const t = document.createElement('div');
  t.className = 'toast' + (error ? ' error' : '');
  t.textContent = texto;
  caja.appendChild(t);
  setTimeout(() => t.remove(), ms);
}

// --- Bola de adorno ---
const COLORES_ADORNO = ['', 'verde', 'oro', 'azul'];
function colorBola(n) { return COLORES_ADORNO[Math.floor((n - 1) / 10) % 4]; }
function crearAdorno(n, tam) {
  const a = document.createElement('div');
  a.className = 'adorno ' + (n ? colorBola(n) : 'vacio');
  a.style.setProperty('--t', tam + 'px');
  a.innerHTML = '<div class="esfera"><span></span></div>';
  a.querySelector('span').textContent = n || '?';
  return a;
}
