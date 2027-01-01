// ===============================================
//  BINGO ONLINE SGAG  - servidor
//  Ejecuta:  npm install   y luego   npm start
// ===============================================
const express = require('express');
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { Server } = require('socket.io');
const QRCode = require('qrcode');

const PORT = Number(process.env.PORT) || 3000;
const MAX_CARTONES = 3;
const TEMAS = ['navidad', 'verano', 'chimenea', 'halloween'];   // sus dibujos y colores están en public/temas.js y temas.css

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// ---------- IP local para el enlace ----------
function ipsLocales() {
  const out = [];
  for (const lista of Object.values(os.networkInterfaces())) {
    for (const i of lista || []) {
      if (i.family === 'IPv4' && !i.internal) out.push(i.address);
    }
  }
  const peso = (ip) => (ip.startsWith('192.168.') ? 0 : ip.startsWith('10.') ? 1 : ip.startsWith('172.') ? 2 : 3);
  return out.sort((a, b) => peso(a) - peso(b));
}
const IPS = ipsLocales();
// Si usas un túnel (Cloudflare, etc.) puedes poner su URL en ENLACE_PUBLICO
let ENLACE = process.env.ENLACE_PUBLICO || `http://${IPS[0] || 'localhost'}:${PORT}`;
const MODO_INTERNET = process.argv.includes('--internet') || process.env.INTERNET === '1';

// ---------- Páginas ----------
app.use(express.static(path.join(__dirname, 'public'), { index: false }));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'jugar.html')));
app.get('/pantalla', (req, res) => res.sendFile(path.join(__dirname, 'public', 'pantalla.html')));
app.get('/info', (req, res) => res.json({ enlace: ENLACE, internet: MODO_INTERNET }));
app.get('/qr.svg', async (req, res) => {
  const svg = await QRCode.toString(ENLACE, {
    type: 'svg', margin: 1, errorCorrectionLevel: 'M',
    color: { dark: '#0d3b2a', light: '#ffffff' },
  });
  res.type('image/svg+xml').send(svg);
});

// ---------- Cartones (bingo español de 90 bolas) ----------
// 3 filas x 9 columnas, 5 números por fila, 15 en total.
// Columna 1: 1-9, columna 2: 10-19 ... columna 9: 80-90.
function aleatorio(n) { return crypto.randomInt(n); }
function barajar(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = aleatorio(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function generarCarton() {
  let filasCols;
  // Elegir 5 columnas por fila hasta que todas las columnas tengan algún número
  while (true) {
    filasCols = [0, 1, 2].map(() => barajar([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 5));
    const usadas = new Set(filasCols.flat());
    if (usadas.size === 9) break;
  }
  const carton = [0, 1, 2].map(() => Array(9).fill(0));
  for (let c = 0; c < 9; c++) {
    const filas = [0, 1, 2].filter((f) => filasCols[f].includes(c));
    const min = c === 0 ? 1 : c * 10;
    const max = c === 8 ? 90 : c * 10 + 9;
    const rango = [];
    for (let n = min; n <= max; n++) rango.push(n);
    const nums = barajar(rango).slice(0, filas.length).sort((a, b) => a - b);
    filas.forEach((f, k) => { carton[f][c] = nums[k]; });
  }
  return carton;
}

// ---------- Estado de la partida ----------
const estado = {
  partida: 1,
  fase: 'espera',          // espera | linea | bingo | fin
  bolas: [],               // números sacados en orden
  ganadoresLinea: [],
  ganadoresBingo: [],
  auto: false,
  segundos: 8,
  tema: null,              // null hasta que se elige una (se ve navidad)
};
let temporizador = null;
const jugadores = new Map(); // token -> { token, nombre, cartones, numCartones, marcas, conectados }

// Marcador de la noche: suma las partidas. Reconoce a cada uno por su nombre, sin mirar mayúsculas
const marcador = new Map(); // nombre en minúsculas -> { nombre, bingos, lineas }
function apuntar(nombre, que) {
  const clave = nombre.toLocaleLowerCase('es');
  const m = marcador.get(clave) || { bingos: 0, lineas: 0 };
  m.nombre = nombre;
  m[que]++;
  marcador.set(clave, m);
}
function listaMarcador() {
  return [...marcador.values()]
    .sort((a, b) => b.bingos - a.bingos || b.lineas - a.lineas || a.nombre.localeCompare(b.nombre, 'es'));
}

function estadoPublico() {
  return {
    partida: estado.partida,
    fase: estado.fase,
    bolas: estado.bolas,
    ganadoresLinea: estado.ganadoresLinea,
    ganadoresBingo: estado.ganadoresBingo,
    auto: estado.auto,
    segundos: estado.segundos,
    tema: estado.tema || TEMAS[0],
    marcador: estado.fase === 'fin' ? listaMarcador() : [],   // solo al terminar, para no quitarle la gracia
    numJugadores: [...jugadores.values()].filter((j) => j.conectados > 0).length,
    // Nombres que se ven en la sala de espera de los móviles
    // Tras recuperar una partida guardada: quién falta por volver
    porRecuperar: [...jugadores.values()].filter((j) => j.porVolver).map((j) => j.nombre),
    sala: estado.fase === 'espera' ? listaJugadores().filter((j) => j.online).map((j) => j.nombre) : [],
  };
}
function listaJugadores() {
  return [...jugadores.values()]
    .map((j) => ({ nombre: j.nombre, online: j.conectados > 0 }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
}
function emitirEstado() {
  io.emit('estado', estadoPublico());
  io.to('host').emit('jugadores', listaJugadores());
  guardarPronto();
}

// ---------- Partida guardada ----------
// Si el bingo se cierra a media partida, al abrirlo sigue donde estaba. El marcador va en el
// mismo archivo para que un premio y su punto se guarden siempre a la vez.
const ARCHIVO = path.join(__dirname, 'partida.json');
const CADUCA = 12 * 60 * 60 * 1000;   // lo de otro día no se recupera
const enJuego = () => estado.fase === 'linea' || estado.fase === 'bingo';
let guardando = null, puedeGuardar = false;   // no se escribe hasta que el servidor está en marcha
function guardarPronto() {
  if (puedeGuardar && !guardando) guardando = setTimeout(guardar, 100);   // junta los toques seguidos
}
function guardar() {
  clearTimeout(guardando);
  guardando = null;
  if (!puedeGuardar) return;
  try {
    if (!enJuego() && !marcador.size) return fs.rmSync(ARCHIVO, { force: true });
    const { partida, fase, bolas, ganadoresLinea, ganadoresBingo, segundos, tema } = estado;
    const datos = JSON.stringify({
      guardada: Date.now(),
      marcador: listaMarcador(),
      ...(enJuego() && {
        estado: { partida, fase, bolas, ganadoresLinea, ganadoresBingo, segundos, tema },
        jugadores: [...jugadores.values()].map(({ token, nombre, cartones, marcas }) => ({ token, nombre, cartones, marcas: [...marcas] })),
      }),
    });
    // Se escribe aparte y se cambia de golpe: si se apaga a mitad, queda la anterior entera
    fs.writeFileSync(ARCHIVO + '.tmp', datos);
    fs.renameSync(ARCHIVO + '.tmp', ARCHIVO);
  } catch (e) {
    console.log('  ⚠  No se pudo guardar la partida:', e.message);
  }
}
function recuperar() {
  if (!fs.existsSync(ARCHIVO)) return false;
  try {
    const g = JSON.parse(fs.readFileSync(ARCHIVO, 'utf8'));
    if (!(Date.now() - g.guardada < CADUCA)) return false;
    for (const { nombre, bingos, lineas } of g.marcador || []) marcador.set(nombre.toLocaleLowerCase('es'), { nombre, bingos, lineas });
    if (!g.estado || !['linea', 'bingo'].includes(g.estado.fase)) return false;
    const lista = g.jugadores.map((j) => [j.token, {
      token: j.token, nombre: j.nombre, cartones: j.cartones, numCartones: j.cartones.length,
      marcas: new Set(j.marcas), conectados: 0, porVolver: true,
    }]);
    if (!lista.length || !Array.isArray(g.estado.bolas)) return false;
    Object.assign(estado, g.estado);
    for (const [token, j] of lista) jugadores.set(token, j);
    return true;
  } catch (e) {
    console.log('  ⚠  La partida guardada no se puede leer. Se empieza de cero.');
    return false;
  }
}

// ---------- Comprobaciones ----------
// Cuenta lo que el jugador ha tocado; el servidor solo admite números que ya han salido
function tieneLinea(j) {
  return j.cartones.some((c) => c.some((fila) => fila.filter(Boolean).every((n) => j.marcas.has(n))));
}
function tieneBingo(j) {
  return j.cartones.some((c) => c.flat().filter(Boolean).every((n) => j.marcas.has(n)));
}
function marcar(j, n) {
  if (estado.fase !== 'linea' && estado.fase !== 'bingo') return;
  if (!estado.bolas.includes(n) || !j.cartones.some((c) => c.flat().includes(n))) return;
  j.marcas.add(n);
}
// La línea y el bingo saltan solos. Los toques se atienden por orden de llegada,
// así que si dos personas coinciden gana la primera que toca el número.
function comprobarPremios(j) {
  if (estado.fase === 'linea' && tieneLinea(j)) {
    estado.fase = 'bingo';
    estado.ganadoresLinea.push(j.nombre);
    apuntar(j.nombre, 'lineas');
    pararAuto();
    io.emit('anuncio', { tipo: 'linea', nombre: j.nombre });
  }
  if (estado.fase === 'bingo' && tieneBingo(j)) {
    estado.fase = 'fin';
    estado.ganadoresBingo.push(j.nombre);
    apuntar(j.nombre, 'bingos');
    pararAuto();
    io.emit('anuncio', { tipo: 'bingo', nombre: j.nombre });
  }
}

// ---------- Acciones ----------
function sacarBola() {
  if (estado.fase !== 'linea' && estado.fase !== 'bingo') return;
  if (estado.bolas.length >= 90) return pararAuto();
  const quedan = [];
  for (let n = 1; n <= 90; n++) if (!estado.bolas.includes(n)) quedan.push(n);
  const bola = quedan[aleatorio(quedan.length)];
  estado.bolas.push(bola);
  guardar();   // antes de anunciarla: una bola que alguien ha visto nunca se pierde
  io.emit('bola', bola);
  emitirEstado();
}
function pararAuto() {
  estado.auto = false;
  clearInterval(temporizador);
  temporizador = null;
}
function ponerAuto(on, segundos) {
  pararAuto();
  estado.segundos = Math.min(30, Math.max(3, Number(segundos) || 8));
  if (on && (estado.fase === 'linea' || estado.fase === 'bingo')) {
    estado.auto = true;
    temporizador = setInterval(sacarBola, estado.segundos * 1000);
  }
  emitirEstado();
}
// Vacía la sala: todos vuelven a la pantalla de nombre y cartones
function nuevaPartida() {
  pararAuto();
  estado.partida++;
  estado.fase = 'espera';
  estado.bolas = [];
  estado.ganadoresLinea = [];
  estado.ganadoresBingo = [];
  for (const token of [...jugadores.keys()]) sacarDeLaSala(token);
  io.emit('nueva');
  emitirEstado();
}

function sacarDeLaSala(token) {
  jugadores.delete(token);
  io.to('p:' + token).emit('fuera');
  io.in('p:' + token).socketsLeave('p:' + token);
}

// Solo el ordenador donde corre el servidor puede controlar la partida
function esHost(socket) {
  const h = socket.handshake;
  if (h.headers['x-forwarded-for'] || h.headers['cf-connecting-ip']) return false;
  const ip = h.address || '';
  return ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1' || process.env.PERMITIR_HOST_REMOTO === '1';
}

io.on('connection', (socket) => {
  let jugador = null;
  // Un jugador deja de valer cuando se vacía la sala o sale para cambiar sus datos
  const vigente = () => !!jugador && jugadores.get(jugador.token) === jugador;
  const ficha = () => ({
    ok: true, token: jugador.token, nombre: jugador.nombre, partida: estado.partida,
    cartones: jugador.cartones, marcas: [...jugador.marcas],
  });

  const conectar = (cb) => {
    jugador.conectados++;
    jugador.porVolver = false;
    socket.join('p:' + jugador.token);
    cb(ficha());
    comprobarPremios(jugador);
    emitirEstado();
  };

  socket.emit('estado', estadoPublico());

  // ---- Pantalla principal ----
  socket.on('host:entrar', (cb) => {
    if (!esHost(socket)) return cb && cb({ ok: false, error: 'La pantalla solo se puede controlar desde el ordenador del servidor (abre http://localhost:' + PORT + '/pantalla)' });
    socket.join('host');
    cb && cb({ ok: true, enlace: ENLACE, internet: MODO_INTERNET, temaElegido: estado.tema !== null });
    socket.emit('jugadores', listaJugadores());
  });
  const soloHost = (fn) => (...args) => { if (socket.rooms.has('host')) fn(...args); };
  socket.on('host:empezar', soloHost(() => {
    if (estado.fase !== 'espera' || jugadores.size === 0) return;
    estado.fase = 'linea';
    io.emit('anuncio', { tipo: 'inicio' });
    emitirEstado();
  }));
  socket.on('host:sacar', soloHost(() => sacarBola()));
  socket.on('host:auto', soloHost((d) => ponerAuto(d && d.on, d && d.segundos)));
  socket.on('host:tema', soloHost((id) => {
    if (!TEMAS.includes(id)) return;
    estado.tema = id;
    emitirEstado();
  }));
  socket.on('host:marcador-cero', soloHost(() => { marcador.clear(); emitirEstado(); }));
  socket.on('host:nueva', soloHost(() => nuevaPartida()));
  socket.on('host:expulsar', soloHost((nombre) => {
    for (const [t, j] of jugadores) if (j.nombre === nombre && j.conectados === 0) jugadores.delete(t);
    emitirEstado();
  }));

  // ---- Jugadores ----
  socket.on('jugador:entrar', (datos, cb) => {
    if (typeof cb !== 'function') return;
    let nombre = String((datos && datos.nombre) || '').replace(/\s+/g, ' ').trim().slice(0, 20);
    const num = Math.min(MAX_CARTONES, Math.max(1, parseInt(datos && datos.cartones, 10) || 1));
    const token = datos && typeof datos.token === 'string' ? datos.token : null;

    // Doble toque en "Entrar": no crear el jugador dos veces
    if (vigente()) return cb(ficha());
    if (token && !jugadores.has(token)) return cb({ ok: false, caducado: true });

    if (token) {
      jugador = jugadores.get(token);
      if (nombre) jugador.nombre = nombre;
      // Números tocados mientras el móvil estaba sin conexión
      if (Array.isArray(datos.marcas)) datos.marcas.slice(0, 90).forEach((n) => marcar(jugador, n));
    } else {
      if (!nombre) return cb({ ok: false, error: 'Escribe tu nombre' });
      if (jugadores.size >= 150) return cb({ ok: false, error: 'La sala está llena' });
      const usados = new Set([...jugadores.values()].map((j) => j.nombre.toLowerCase()));
      let final = nombre, k = 2;
      while (usados.has(final.toLowerCase())) final = `${nombre} ${k++}`;
      jugador = {
        token: crypto.randomUUID(),
        nombre: final,
        numCartones: num,
        cartones: Array.from({ length: num }, generarCarton),
        marcas: new Set(),
        conectados: 0,
      };
      jugadores.set(jugador.token, jugador);
    }
    conectar(cb);
  });

  // Tras cerrarse el bingo el enlace cambia y el móvil ya no sabe quién era: se recupera por el nombre.
  // Solo sirve para quien aún no ha vuelto, así que nadie puede quitarle el sitio a quien está jugando.
  socket.on('jugador:recuperar', (nombre, cb) => {
    if (typeof cb !== 'function') return;
    if (vigente()) return cb(ficha());
    const j = [...jugadores.values()].find((x) => x.porVolver && x.nombre === nombre);
    if (!j) return cb({ ok: false, error: 'Ese nombre ya ha vuelto a entrar' });
    jugador = j;
    conectar(cb);
  });

  // Volver a elegir nombre y cartones (solo antes de empezar)
  socket.on('jugador:salir', () => {
    if (!vigente() || estado.fase !== 'espera') return;
    sacarDeLaSala(jugador.token);
    jugador = null;
    emitirEstado();
  });

  socket.on('jugador:marcar', (n) => {
    if (!vigente()) return;
    const fase = estado.fase;
    marcar(jugador, n);
    comprobarPremios(jugador);
    if (estado.fase !== fase) emitirEstado(); else guardarPronto();
  });

  socket.on('disconnect', () => {
    if (jugador) { jugador.conectados = Math.max(0, jugador.conectados - 1); emitirEstado(); }
  });
});

// ---------- Túnel gratuito de Cloudflare (modo internet / datos móviles) ----------
let tunelActual = null;
function abrirTunel(intento = 1) {
  let Tunnel;
  try { ({ Tunnel } = require('cloudflared')); } catch (e) {
    console.log('  ⚠  No se encontró el paquete cloudflared. Ejecuta "npm install" con internet.');
    return;
  }
  console.log(`  🌍  Abriendo enlace por internet (Cloudflare)... espera unos segundos${intento > 1 ? ` (intento ${intento})` : ''}`);
  const t = Tunnel.quick(`http://localhost:${PORT}`);
  tunelActual = t;
  let conseguido = false;
  const alTenerEnlace = (url) => {
    // Solo vale un enlace del tipo https://palabras-al-azar.trycloudflare.com (a veces con .z1. u otra zona en medio)
    if (conseguido || !/^https:\/\/([a-z0-9-]+\.)+trycloudflare\.com\/?$/.test(url) || url.includes('://api.')) return;
    conseguido = true;
    ENLACE = url.replace(/\/$/, '');
    console.log(`\n  ✅  ENLACE PARA LA FAMILIA (datos móviles o cualquier WiFi):\n      ${ENLACE}\n`);
    io.to('host').emit('enlace', { enlace: ENLACE, internet: true });
  };
  t.on('url', alTenerEnlace);
  // La librería no reconoce direcciones como https://palabras.z1.trycloudflare.com: se buscan también en el texto
  const buscarEnlace = (texto) => {
    for (const url of String(texto).match(/https:\/\/(?:[a-z0-9-]+\.)+trycloudflare\.com/g) || []) alTenerEnlace(url);
  };
  t.on('stdout', buscarEnlace);
  t.on('stderr', buscarEnlace);
  t.on('error', (e) => console.log('  ⚠  Error del túnel:', e.message));
  t.on('exit', (code) => {
    if (cerrando) return;
    if (!conseguido && intento < 3) {
      console.log('  ⚠  No se pudo abrir el enlace. Reintentando en 5 segundos...');
      setTimeout(() => abrirTunel(intento + 1), 5000);
    } else if (!conseguido) {
      console.log('  ❌  No se pudo abrir el enlace por internet. ¿Tiene internet este ordenador?');
      console.log('     Puedes seguir jugando por WiFi con: ' + `http://${IPS[0] || 'localhost'}:${PORT}`);
    } else {
      console.log('  ⚠  El enlace de internet se ha cortado. Cierra (Ctrl+C) y vuelve a arrancar: saldrá un enlace NUEVO.');
    }
  });
}
let cerrando = false;
function cerrar() { cerrando = true; guardar(); try { tunelActual && tunelActual.stop(); } catch (e) {} process.exit(0); }
process.on('SIGINT', cerrar);
process.on('SIGTERM', cerrar);

const recuperada = recuperar();
server.listen(PORT, '0.0.0.0', () => {
  puedeGuardar = true;
  console.log('\n  🎱  BINGO ONLINE SGAG  🎱\n');
  console.log(`  Pantalla (ábrela en ESTE ordenador):  http://localhost:${PORT}/pantalla`);
  if (recuperada) console.log(`  ♻  Partida recuperada: ${jugadores.size} jugadores, ${estado.bolas.length} bolas. Cada uno tiene que volver a entrar.`);
  if (MODO_INTERNET) {
    abrirTunel();
  } else {
    console.log(`  Enlace para la familia (mismo WiFi):  ${ENLACE}`);
    if (IPS.length > 1) console.log(`  (Otras IPs de este equipo: ${IPS.slice(1).join(', ')})`);
  }
  console.log('\n  Para cerrar el servidor pulsa Ctrl + C\n');
});
