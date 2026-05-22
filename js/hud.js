// hud.js — HUD persistent: rellotge + mini-mapa + lloro + inventari.
// S'inicialitza injectant els elements DOM en qualsevol sala.

import { GameState, ITEMS } from './gameState.js?v=3';
import { Audio } from './audio.js?v=3';

let timerInterval = null;
let onGameOverCallback = null;

export function mountHUD({ currentRoom = null, onGameOver = null } = {}) {
  onGameOverCallback = onGameOver;
  // HUD top
  const hud = document.createElement('div');
  hud.className = 'hud-bar';
  hud.innerHTML = `
    <div id="hud-left" style="display:flex; gap:15px; align-items:center;">
      <a href="mapa.html" class="parrot-btn" title="Tornar al Mapa" style="background:var(--wood);text-decoration:none;font-size:1.4rem;">🗺️</a>
      <div class="room-map" id="hud-map"></div>
    </div>
    <div class="hud-right">
      <button class="parrot-btn" id="hud-parrot" title="Pista del Lloro">🦜</button>
      <button class="parrot-btn" id="hud-mute" title="So" style="background:linear-gradient(180deg,#3D2817,#1A0F08);color:var(--paper);font-size:1.4rem;">🔊</button>
    </div>
  `;
  document.body.appendChild(hud);

  // Inventari
  const inv = document.createElement('div');
  inv.className = 'inventory-bar';
  inv.id = 'hud-inventory';
  document.body.appendChild(inv);

  // Rotate warning
  const rot = document.createElement('div');
  rot.className = 'rotate-warning';
  rot.innerHTML = '<svg viewBox="0 0 64 64" width="80"><rect x="14" y="6" width="36" height="52" rx="6" fill="none" stroke="#3D2817" stroke-width="3"/></svg><h2>Gira el dispositiu, mariner!</h2><p>El Galió necessita una pantalla apaïsada.</p>';
  document.body.appendChild(rot);

  // Render initial
  renderMap(currentRoom);
  renderInventory();

  // Wire interactions
  document.getElementById('hud-parrot').addEventListener('click', () => showParrotHint(currentRoom));
  document.getElementById('hud-mute').addEventListener('click', () => {
    const muted = Audio.toggleMute();
    document.getElementById('hud-mute').textContent = muted ? '🔇' : '🔊';
  });
}

function renderMap(currentRoom) {
  const map = document.getElementById('hud-map');
  if (!map) return;
  map.innerHTML = '';
  for (let i = 1; i <= 10; i++) {
    const pin = document.createElement('div');
    pin.className = 'room-map-pin';
    if (GameState.isCompleted('room' + i)) pin.classList.add('completed');
    if (currentRoom === 'room' + i) pin.classList.add('current');
    pin.textContent = i;
    pin.title = ROOM_NAMES[i - 1];
    map.appendChild(pin);
  }
}

const ROOM_NAMES = ['Calabós', 'Coberta', 'Maki del Capità', 'Bodega', 'Calder', 'Balança', 'Rosa dels Sons', 'L\'Àncora', 'El Canó', 'La Brúixola'];

function renderInventory() {
  const inv = document.getElementById('hud-inventory');
  if (!inv) return;
  inv.innerHTML = '';
  const items = GameState.getInventory();
  for (let i = 0; i < 10; i++) {
    const slot = document.createElement('div');
    slot.className = 'inv-slot';
    const it = items[i];
    if (it) {
      slot.classList.add('filled');
      slot.innerHTML = `<span class="item-emoji">${it.emoji}</span>`;
      slot.addEventListener('click', () => showItemDetail(it));
    }
    inv.appendChild(slot);
  }
}

// ─── Pista del Lloro ─────────────────────────────────────────────────────
const HINTS = {
  room1: [
    'Cada suma té UNA figura amagada. El dígit que falta és el valor d\'aquesta figura.',
    'Recorda: redona=4, blanca=2, negra=1. Suma tot el que veus i resta-ho del compàs total per trobar la incògnita.'
  ],
  room2: [
    'Vent fusta = instruments de canó de fusta (com el clarinet). Metall = canó de metall (com el trombó).',
    'Flauta i clarinet: FUSTA. Trompeta i trombó: METALL.'
  ],
  room3: [
    'Les notes pugen a mesura que pugen al pentagrama. La línia inferior és MI, l\'espai superior és MI.',
    'Memora aquesta mnemotècnica: les LÍNIES de baix a dalt són E-G-B-D-F. Els ESPAIS són F-A-C-E.'
  ],
  room4: [
    'Suma els valors de cada vàlvula. La de menor total va primer.',
    'Si una vàlvula té només una corxera, val 0.5. Una blanca val 2. Una redona val 4. Una blanca amb puntet val 3.'
  ],
  room5: [
    'Bach = Barroc, Mozart = Classicisme, Beethoven = Pont al Romanticisme.',
    'Bach va escriure peces religioses i fugues. Mozart òperes i simfonies prodigioses. Beethoven 9 simfonies tot i quedar-se sord.'
  ],
  room6: [
    'El plat esquerre està fix. Has de posar figures al dret fins que la balança s\'equilibri.',
    'Suma els valors de l\'esquerra. Després cerca combinacions a la dreta que sumin el mateix.'
  ],
  room7: [
    'Tanca els ulls i escolta si la segona nota és més aguda o més greu.',
    'Aquest exercici només requereix bona oïda. Pren-te el teu temps.'
  ],
  room8: [
    'Dinàmiques d\'intensitat: pp és el més fluix, ff és el més fort.',
    'Ordre: pianissimo, piano, mezzopiano, mezzoforte, forte, fortissimo.'
  ],
  room9: [
    'Aquest és un petit trivial. Llegeix bé abans de respondre.',
    'Si et bloqueges en una pregunta, demana a la teva tripulació o cerca la resposta!'
  ],
  room10: [
    'És un Memory de cartes cap per avall.',
    'Intenta recordar on estava cada símbol per aparellar-lo amb el seu nom.'
  ],
  cofre: [
    'Tots els dígits estan a la teva targeta (Mapa).',
    'Introdueix-los en ordre. 1r dígit del Calabós, 2n de la Coberta...'
  ]
};

function showParrotHint(currentRoom) {
  if (GameState.hintsLeft() <= 0) {
    flashToast('Ja no tens més pistes!');
    return;
  }
  const room = currentRoom || 'general';
  const hintArr = HINTS[room] || ['El Capità Davy diu: "Pensa, mariner, pensa..."'];
  // Tria una pista no usada encara — usem el comptador per anar passant
  const idx = Math.min(5 - GameState.hintsLeft(), hintArr.length - 1);
  const hint = hintArr[Math.floor(idx / 2.5)] || hintArr[0];

  GameState.useHint();
  Audio.parrot();

  // Modal
  const overlay = document.createElement('div');
  overlay.className = 'hint-overlay active';
  overlay.innerHTML = `
    <div class="hint-card">
      <div class="parrot-icon">🦜</div>
      <h3>Pista del Lloro</h3>
      <p class="hint-text">"${hint}"</p>
      <button class="btn-pirate small" id="hint-close">Tancar</button>
    </div>
  `;
  document.body.appendChild(overlay);
  document.getElementById('hint-close').addEventListener('click', () => overlay.remove());
}

// ─── Item detail modal ──────────────────────────────────────────────────
function showItemDetail(item) {
  Audio.click();
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay active';
  overlay.innerHTML = `
    <div class="item-detail-card">
      <div class="emoji">${item.emoji}</div>
      <h3>${item.name}</h3>
      <p>${item.desc}</p>
      <button class="btn-pirate small" style="margin-top:18px;" id="item-close">Tancar</button>
    </div>
  `;
  document.body.appendChild(overlay);
  document.getElementById('item-close').addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
}

// ─── Toast ──────────────────────────────────────────────────────────────
export function flashToast(msg, type = 'info') {
  const t = document.createElement('div');
  t.style.cssText = `position:fixed;top:120px;left:50%;transform:translateX(-50%);background:${type==='error'?'#C8102E':'#3D2817'};color:#F4E4BC;padding:14px 28px;border-radius:10px;font-family:'Bangers',sans-serif;font-size:1.1rem;letter-spacing:1px;z-index:9999;border:3px solid #D4AF37;box-shadow:0 6px 20px rgba(0,0,0,0.4);`;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.style.opacity = '0', 1800);
  setTimeout(() => t.remove(), 2200);
}

// ─── Game Over ──────────────────────────────────────────────────────────
function showGameOver() {
  if (document.querySelector('.game-over-overlay.active')) return;
  GameState.finish(false);
  const o = document.createElement('div');
  o.className = 'game-over-overlay active';
  o.innerHTML = `
    <h1>El Galió t'ha engolit!</h1>
    <p style="color:#FFCCCC;font-size:1.4rem;font-family:'IM Fell English',serif;margin:18px 0 30px;font-style:italic;">El temps s'ha esgotat. El tresor segueix sota les onades...</p>
    <div style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center;">
      <button class="btn-pirate gold" id="go-retry">🏴‍☠️ Tornar a salpar</button>
      <a class="btn-pirate ghost" href="index.html">← Menú principal</a>
    </div>
  `;
  document.body.appendChild(o);
  Audio.defeat();
  document.getElementById('go-retry').addEventListener('click', () => {
    GameState.reset();
    location.href = 'room1_calabos.html';
  });
  if (onGameOverCallback) onGameOverCallback();
}

// ─── Feedback Burst (correct / wrong) ────────────────────────────────────
export function feedbackBurst(text, color = 'gold') {
  const el = document.createElement('div');
  el.className = 'feedback-burst show';
  el.textContent = text;
  if (color === 'red') el.style.background = 'linear-gradient(135deg, #C8102E, #8E0A1F)';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1500);
}

// ─── Animació revel·lació de dígit ──────────────────────────────────────
export function revealDigit(container, digit, label = 'Dígit del cofre') {
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'digit-reveal';
  el.innerHTML = `<span class="label">${label}</span><span class="digit">${digit}</span>`;
  container.appendChild(el);
  Audio.digitReveal();
}

// ─── Popup "Dígit conseguit!" (modal centrat amb botó Tornar al Mapa) ──
export function showDigitPopup({ digit, label = 'Dígit del cofre', subtitle = '', itemEmoji = '', onClose = null } = {}) {
  if (document.querySelector('.digit-popup-overlay')) return;
  const overlay = document.createElement('div');
  overlay.className = 'digit-popup-overlay';
  overlay.innerHTML = `
    <div class="digit-popup-card">
      ${itemEmoji ? `<div class="digit-popup-item">${itemEmoji}</div>` : ''}
      <h2 class="digit-popup-title">Dígit conseguit!</h2>
      ${subtitle ? `<p class="digit-popup-subtitle">${subtitle}</p>` : ''}
      <div class="digit-popup-digit-box">
        <span class="digit-popup-label">${label}</span>
        <span class="digit-popup-digit">${digit}</span>
      </div>
      <button class="btn-pirate gold big digit-popup-btn" id="digit-popup-back">🗺️ Tornar al Mapa</button>
    </div>
  `;
  document.body.appendChild(overlay);
  Audio.digitReveal();
  requestAnimationFrame(() => overlay.classList.add('active'));
  document.getElementById('digit-popup-back').addEventListener('click', () => {
    Audio.click();
    if (typeof onClose === 'function') onClose();
    location.href = 'mapa.html';
  });
}

export function freezeScreen(seconds = 10) {
  const overlay = document.createElement('div');
  overlay.style.position = 'fixed';
  overlay.style.top = '0'; overlay.style.left = '0';
  overlay.style.width = '100vw'; overlay.style.height = '100vh';
  overlay.style.backgroundColor = 'rgba(0,0,0,0.85)';
  overlay.style.backdropFilter = 'blur(8px)';
  overlay.style.zIndex = '9999';
  overlay.style.display = 'flex';
  overlay.style.flexDirection = 'column';
  overlay.style.alignItems = 'center';
  overlay.style.justifyContent = 'center';
  overlay.style.color = 'var(--pirate-red)';
  overlay.style.fontFamily = "'Bangers', sans-serif";
  overlay.style.fontSize = '3rem';
  overlay.style.textShadow = '0 4px 10px var(--ink-black)';
  overlay.style.cursor = 'not-allowed';
  
  let timeLeft = seconds;
  overlay.innerHTML = `
    <div style="font-size: 5rem; margin-bottom: 20px;">☠️</div>
    <div>PANTALLA CONGELADA!</div>
    <div style="font-size: 2rem; color: var(--gold); margin-top: 15px;">Espera <span id="freeze-timer">${timeLeft}</span> segons...</div>
  `;
  document.body.appendChild(overlay);

  const int = setInterval(() => {
    timeLeft--;
    const t = document.getElementById('freeze-timer');
    if (t) t.textContent = timeLeft;
    if (timeLeft <= 0) {
      clearInterval(int);
      if (document.body.contains(overlay)) {
        document.body.removeChild(overlay);
      }
    }
  }, 1000);
}
