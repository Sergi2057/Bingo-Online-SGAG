// ====== Temáticas del bingo ======
// Para añadir una: un bloque aquí, sus colores en temas.css y su nombre en TEMAS de server.js
const TEMAS = {
  navidad: {
    nombre: 'Navidad', icono: '🎄', sub: '✨ ¡A por las uvas! 🍇', subPantalla: '🥂', gente: '🎅',
    carton: 'Navidad', deco: ['❄', '★', '🎄', '✦', '🔔'],
    linea: '🎄✨🎄', bingo: '🎆🥂🎆', particulas: 'nieve', barra: '#0a1a2f',
    luces: ['#ff3b3b', '#ffd23f', '#3bff7c', '#3bc8ff', '#ff7bf2'],
    confeti: ['#f4c430', '#c8102e', '#1c7a4c', '#ffffff', '#ffe08a', '#e63946'],
  },
  verano: {
    nombre: 'Verano', icono: '🏖️', sub: '☀️ ¡Sol, playa y bingo! 🍉', subPantalla: '🍹', gente: '😎',
    carton: 'Verano', deco: ['☀', '🐚', '🌴', '🍉', '⚓'],
    linea: '🌴🌊🌴', bingo: '🏆🍹🏖️', particulas: 'burbujas', barra: '#05405c',
    luces: ['#ffd23f', '#ff7a50', '#5ff0e0', '#ffffff', '#ff8fb8'],
    confeti: ['#ffd23f', '#ff7a50', '#19b5c4', '#ffffff', '#ff8fb8', '#8be36b'],
  },
  chimenea: {
    nombre: 'Chimenea', icono: '🔥', sub: '☕ Bingo al calor del fuego 🪵', subPantalla: '☕', gente: '🧦',
    carton: 'Chimenea', deco: ['🔥', '✦', '☕', '🧦', '★'],
    linea: '🔥✨🔥', bingo: '🏆☕🔥', particulas: 'chispas', barra: '#1c0f0a',
    luces: ['#ffb347', '#ff7a2f', '#ffd98a', '#ff5a2a', '#ffe9c2'],
    confeti: ['#ffb347', '#e2582f', '#a62c1a', '#ffe9c2', '#ffd98a', '#7d4a2b'],
  },
  halloween: {
    nombre: 'Halloween', icono: '🎃', sub: '🕸️ Un bingo de miedo… 👻', subPantalla: '🦇', gente: '👻',
    carton: 'Halloween', deco: ['🦇', '🕸', '👻', '✦', '🎃'],
    linea: '🦇🎃🦇', bingo: '🏆👻🎃', particulas: 'murcielagos', barra: '#120a24',
    luces: ['#ff8a1f', '#a566ff', '#7dff6b', '#ff8a1f', '#c99bff'],
    confeti: ['#ff8a1f', '#7b3fd1', '#7dff6b', '#ffffff', '#ffc56b', '#2b1450'],
  },
};
let temaActual = 'navidad';
try { const g = localStorage.getItem('bingoTema'); if (Object.hasOwn(TEMAS, g)) temaActual = g; } catch (e) {}
document.documentElement.dataset.tema = temaActual;   // antes de pintar, para que no parpadee

// Dibujos de fondo (cada pieza se coloca desde temas.css)
const FONDOS = {
  navidad: '',
  verano: `
    <div class="sol"></div>
    <svg class="mar" viewBox="0 0 1200 200" preserveAspectRatio="none"><path d="M0 40Q50 20 100 40T200 40T300 40T400 40T500 40T600 40T700 40T800 40T900 40T1000 40T1100 40T1200 40V200H0Z" fill="#0c8c9f"/></svg>
    <svg class="mar dos" viewBox="0 0 1200 200" preserveAspectRatio="none"><path d="M0 40Q50 20 100 40T200 40T300 40T400 40T500 40T600 40T700 40T800 40T900 40T1000 40T1100 40T1200 40V200H0Z" fill="#0a7488"/></svg>
    <svg class="arena" viewBox="0 0 1200 120" preserveAspectRatio="none"><path d="M0 50Q300 0 650 35T1200 30V120H0Z" fill="#d9b36c"/><path d="M0 75Q400 35 800 65T1200 60V120H0Z" fill="#c79c52"/></svg>
    <svg class="palmera" viewBox="0 0 200 300"><path d="M92 300Q84 190 112 92L122 96Q104 190 114 300Z" fill="#6b4323"/><g fill="#1d7f4e"><path d="M116 94Q70 40 8 72Q66 66 116 94Z"/><path d="M116 94Q60 84 22 138Q72 102 116 94Z"/><path d="M116 94Q84 22 30 14Q86 42 116 94Z"/></g><g fill="#279e62"><path d="M116 94Q160 30 196 58Q156 58 116 94Z"/><path d="M116 94Q172 82 198 134Q160 102 116 94Z"/><path d="M116 94Q120 24 168 6Q132 44 116 94Z"/></g><circle cx="110" cy="99" r="8" fill="#4a2c14"/><circle cx="123" cy="101" r="8" fill="#573519"/></svg>`,
  chimenea: `
    <div class="resplandor"></div>
    <svg class="hogar" viewBox="0 0 600 360">
      <rect x="60" y="62" width="480" height="298" fill="#6e2f20"/>
      <g stroke="#3c170e" stroke-width="4"><path d="M60 100H540M60 138H540M60 176H540M60 214H540M60 252H540M60 290H540M60 328H540"/><path d="M100 62V100M180 62V100M260 62V100M340 62V100M420 62V100M500 62V100M80 138V176M120 100V138M480 100V138M520 138V176M100 176V214M500 176V214M80 214V252M520 214V252M100 252V290M500 252V290M80 290V328M520 290V328"/></g>
      <rect x="30" y="34" width="540" height="30" rx="5" fill="#8a5230"/><rect x="30" y="56" width="540" height="8" fill="#5a3019"/>
      <path d="M140 360V210Q140 130 300 130T460 210V360Z" fill="#140805"/>
      <g class="llamas">
        <path class="ll" d="M190 340Q170 270 220 210Q226 250 250 232Q272 290 262 340Z" fill="#e2401c"/>
        <path class="ll b" d="M330 340Q322 268 366 200Q380 246 398 238Q424 290 408 340Z" fill="#e2401c"/>
        <path class="ll c" d="M232 340Q206 250 292 160Q300 222 332 212Q380 280 356 340Z" fill="#ff7a1f"/>
        <path class="ll b" d="M258 340Q246 276 298 216Q304 256 322 250Q348 300 334 340Z" fill="#ffc244"/>
        <path class="ll" d="M278 340Q272 302 300 268Q326 306 316 340Z" fill="#fff0b8"/>
      </g>
      <g fill="#5b3218"><rect x="180" y="326" width="240" height="24" rx="12"/><rect x="210" y="308" width="180" height="22" rx="11" fill="#70401f"/></g>
      <g><path d="M110 64h34v44q0 8 10 12l10 5q10 14-6 18h-22q-16 0-16-20z" fill="#b5341f"/><rect x="106" y="60" width="42" height="16" rx="5" fill="#fff0dc"/><path d="M452 64h34v44q0 8 10 12l10 5q10 14-6 18h-22q-16 0-16-20z" fill="#3f6b45"/><rect x="448" y="60" width="42" height="16" rx="5" fill="#fff0dc"/></g>
      <g><rect x="78" y="12" width="14" height="24" fill="#fff0dc"/><path class="ll" d="M85 12Q78 4 85-8Q92 4 85 12Z" fill="#ffc244"/><rect x="508" y="12" width="14" height="24" fill="#fff0dc"/><path class="ll b" d="M515 12Q508 4 515-8Q522 4 515 12Z" fill="#ffc244"/></g>
    </svg>`,
  halloween: `
    <div class="luna"></div>
    <svg class="colina" viewBox="0 0 1200 260" preserveAspectRatio="none"><path d="M0 150Q260 60 560 130T1200 90V260H0Z" fill="#1b0d36"/></svg>
    <svg class="casa" viewBox="0 0 260 300"><g fill="#0b0518"><path d="M40 300V150H30L95 90L110 104V60H102L130 14L158 60H150V112L168 96L232 156H220V300Z"/><path d="M12 300L20 210L4 178L24 196L26 158L32 198L50 176L32 214L36 300Z"/></g><g fill="#ffa62b"><path class="vela" d="M122 92V76Q130 64 138 76V92Z"/><rect class="vela" x="66" y="176" width="24" height="30"/><rect class="vela b" x="172" y="176" width="24" height="30"/><path d="M114 300V250Q130 228 146 250V300Z" fill="#7a3a08"/></g><path d="M78 176V206M66 191H90M184 176V206M172 191H196" stroke="#0b0518" stroke-width="3"/></svg>
    <svg class="suelo" viewBox="0 0 1200 120" preserveAspectRatio="none"><path d="M0 50Q300 10 700 50T1200 40V120H0Z" fill="#0b0518"/></svg>
    <svg class="calabaza" viewBox="0 0 160 130"><path d="M76 30Q72 10 90 4L96 12Q86 16 88 32Z" fill="#4c7a2c"/><ellipse cx="40" cy="78" rx="36" ry="44" fill="#c95a06"/><ellipse cx="120" cy="78" rx="36" ry="44" fill="#c95a06"/><ellipse cx="80" cy="78" rx="44" ry="50" fill="#ee7a14"/><g class="vela" fill="#ffe27a"><path d="M44 68L58 48L68 68Z"/><path d="M92 68L102 48L116 68Z"/><path d="M34 84Q80 104 126 84Q112 116 80 116T34 84Z"/></g></svg>`,
};

// Cambia colores, dibujos y textos. Lo llama la pantalla y cada móvil al recibir el estado.
function ponerTema(id, forzar) {
  if (!Object.hasOwn(TEMAS, id)) id = 'navidad';
  if (id === temaActual && !forzar) return false;
  temaActual = id;
  try { localStorage.setItem('bingoTema', id); } catch (e) {}
  const t = TEMAS[id];
  document.documentElement.dataset.tema = id;
  let f = document.getElementById('fondo');
  if (!f) { f = document.createElement('div'); f.id = 'fondo'; f.setAttribute('aria-hidden', 'true'); document.body.prepend(f); }
  f.innerHTML = FONDOS[id];
  document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t[e.dataset.t]; });
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t.barra;
  document.querySelectorAll('.guirnalda').forEach(pintarGuirnalda);
  nuevasParticulas();
  return true;
}
const tema = () => TEMAS[temaActual];
