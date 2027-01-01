// ====== Utilidades comunes: partículas, guirnalda, confeti, avisos (necesita temas.js) ======

// --- Partículas del fondo: nieve, burbujas, chispas o murciélagos según la temática ---
let nuevasParticulas;
(function particulas() {
  const c = document.createElement('canvas');
  c.id = 'nieve';
  document.body.prepend(c);
  const ctx = c.getContext('2d');
  const az = (a, b) => a + Math.random() * (b - a);
  const px = devicePixelRatio;
  const lleno = (p, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); };
  // cuantas: parte del total · r: tamaño · v: velocidad (negativa = sube) · vx: avance lateral
  const TIPOS = {
    nieve: { cuantas: 1, r: [0.8, 3], v: [0.3, 0.9], pinta: (p) => lleno(p, 'rgba(255,255,255,0.8)') },
    burbujas: { cuantas: 0.25, r: [3, 11], v: [-0.8, -0.3], pinta: (p) => {
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.2 * px;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.stroke();
      lleno({ x: p.x - p.r * 0.35, y: p.y - p.r * 0.35, r: p.r * 0.18 }, 'rgba(255,255,255,0.7)');
    } },
    chispas: { cuantas: 0.5, r: [0.8, 2.4], v: [-1.6, -0.5], pinta: (p) => {
      lleno(p, `rgba(255,${120 + Math.round(p.k * 90)},50,${(0.25 + 0.75 * p.y / c.height) * (0.6 + 0.4 * Math.sin(p.d * 9))})`);
    } },
    murcielagos: { cuantas: 0.09, r: [7, 16], v: [0, 0], vx: [0.5, 1.5], pinta: (p) => {
      const a = Math.sin(p.d * 14) * 0.55, r = p.r;   // aleteo
      ctx.fillStyle = 'rgba(8,3,18,0.9)'; ctx.beginPath(); ctx.moveTo(p.x, p.y - r * 0.25);
      for (const s of [1, -1]) {
        ctx.moveTo(p.x, p.y - r * 0.3);
        ctx.quadraticCurveTo(p.x + s * r * 0.8, p.y - r * (0.5 + a), p.x + s * r * 1.7, p.y - r * a);
        ctx.quadraticCurveTo(p.x + s * r * 1.1, p.y - r * 0.1, p.x + s * r * 0.9, p.y + r * 0.35);
        ctx.quadraticCurveTo(p.x + s * r * 0.5, p.y + r * 0.05, p.x, p.y + r * 0.5);
      }
      ctx.fill();
    } },
  };
  let lista = [], tipo;
  nuevasParticulas = () => {
    tipo = TIPOS[tema().particulas];
    c.width = innerWidth * px;
    c.height = innerHeight * px;
    const n = Math.round(Math.min(140, (innerWidth * innerHeight) / 9000) * tipo.cuantas);
    lista = Array.from({ length: Math.max(4, n) }, () => ({
      x: Math.random() * c.width, y: Math.random() * c.height,
      r: az(...tipo.r) * px, v: az(...tipo.v) * px, vx: tipo.vx ? az(...tipo.vx) * px : 0,
      d: Math.random() * Math.PI * 2, k: Math.random(),
    }));
  };
  addEventListener('resize', nuevasParticulas);
  nuevasParticulas();
  (function paso() {
    ctx.clearRect(0, 0, c.width, c.height);
    for (const p of lista) {
      p.d += 0.01; p.y += p.v; p.x += p.vx + Math.sin(p.d) * 0.4 * px;
      if (p.vx) p.y += Math.cos(p.d * 2) * 0.5 * px;
      const m = p.r * 2;
      if (p.y > c.height + m) { p.y = -m; p.x = Math.random() * c.width; }
      if (p.y < -m) { p.y = c.height + m; p.x = Math.random() * c.width; }
      if (p.x > c.width + m) p.x = -m;
      tipo.pinta(p);
    }
    requestAnimationFrame(paso);
  })();
})();

// --- Guirnalda de luces ---
function pintarGuirnalda(el) {
  const colores = tema().luces;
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
  const colores = tema().confeti;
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

// --- Marcador de la noche (lista ya ordenada por el servidor) ---
function pintarMarcador(caja, lista, miNombre) {
  caja.replaceChildren();
  let puesto = 0;
  lista.forEach((m, i) => {
    const antes = lista[i - 1];
    if (!antes || antes.bingos !== m.bingos || antes.lineas !== m.lineas) puesto = i + 1;   // los empatados comparten puesto
    const fila = document.createElement('tr');
    if (m.nombre === miNombre) fila.className = 'yo';
    for (const t of [['🥇', '🥈', '🥉'][puesto - 1] || puesto, m.nombre, m.bingos, m.lineas]) {
      const c = document.createElement('td'); c.textContent = t; fila.appendChild(c);
    }
    caja.appendChild(fila);
  });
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

ponerTema(temaActual, true);
