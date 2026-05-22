// gameState.js — Estat global de la partida persistit en sessionStorage.
// Timer 50min, sales completades, dígits revelats, inventari, pistes usades.

const SESSION_KEY = 'tresor_musical_state_v1';
const TOTAL_SECONDS = 50 * 60;
const MAX_HINTS = 5;

const DEFAULT_STATE = {
  playerName: '',             // Nom de l'equip o jugador
  startedAt: null,            // epoch ms
  pausedAt: null,             // epoch ms quan es pausa (modal)
  elapsedFrozen: 0,           // ms acumulats mentre pausa
  penaltySeconds: 0,          // segons perduts per errors
  hintBonusSeconds: 0,        // segons perduts per pistes
  hintsUsed: 0,
  rooms: {                    // null = no completada, true = completada
    room1: false, room2: false, room3: false, room4: false,
    room5: false, room6: false, room7: false, room8: false,
    room9: false, room10: false
  },
  digits: ['', '', '', '', '', '', '', '', '', ''],
  inventory: [],              // array d'ítems
  errors: 0,
  finished: false,
  victory: false,
  roomLives: {}               // vides persistents per sala (ex: { room10: 3 })
};

function safeLoad() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}
function safeSave(s) { sessionStorage.setItem(SESSION_KEY, JSON.stringify(s)); }

export const GameState = {
  start(playerName = '') {
    const s = JSON.parse(JSON.stringify(DEFAULT_STATE));
    s.startedAt = Date.now();
    s.playerName = (playerName || '').trim();
    safeSave(s);
    return s;
  },

  // load() retorna l'estat actual SENSE crear-ne un de nou si no existeix.
  // Si voleu iniciar partida, useu GameState.start(nom).
  load() {
    const s = safeLoad();
    if (s) return s;
    // Fallback temporal sense desar — evita crear sessions sense nom.
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  },

  hasSession() {
    const s = safeLoad();
    return !!(s && s.startedAt && s.playerName);
  },

  // reset() només esborra la sessió. Cal cridar GameState.start(nom) per crear-ne una de nova.
  reset() {
    sessionStorage.removeItem(SESSION_KEY);
  },

  save(s) { safeSave(s); },

  // ─── Timer ────────────────────────────────────────────────────────────
  getSecondsLeft() {
    const s = GameState.load();
    if (!s.startedAt) return TOTAL_SECONDS;
    const elapsedMs = Date.now() - s.startedAt;
    const totalMs = TOTAL_SECONDS * 1000 - elapsedMs - (s.penaltySeconds * 1000) - (s.hintBonusSeconds * 1000);
    return Math.max(0, Math.floor(totalMs / 1000));
  },

  formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  },

  // ─── Penalty / Hints ──────────────────────────────────────────────────
  applyPenalty(seconds) {
    const s = GameState.load();
    s.penaltySeconds += seconds;
    s.errors += 1;
    safeSave(s);
  },

  useHint() {
    const s = GameState.load();
    if (s.hintsUsed >= MAX_HINTS) return false;
    s.hintsUsed += 1;
    s.hintBonusSeconds += 120;
    safeSave(s);
    return true;
  },

  hintsLeft() {
    const s = GameState.load();
    return MAX_HINTS - s.hintsUsed;
  },

  // ─── Rooms ────────────────────────────────────────────────────────────
  completeRoom(roomKey, digit, item) {
    const s = GameState.load();
    s.rooms[roomKey] = true;
    const idx = parseInt(roomKey.replace('room', ''), 10) - 1;
    s.digits[idx] = digit;
    if (item && !s.inventory.find(i => i.id === item.id)) s.inventory.push(item);
    safeSave(s);
  },

  isCompleted(roomKey) {
    const s = GameState.load();
    return !!s.rooms[roomKey];
  },

  completedCount() {
    const s = GameState.load();
    return Object.values(s.rooms).filter(Boolean).length;
  },

  getDigit(idx) {
    const s = GameState.load();
    return s.digits[idx] || '?';
  },

  getInventory() {
    const s = GameState.load();
    return s.inventory;
  },

  // ─── Vides persistents per sala ──────────────────────────────────────
  // Inicialitza la sala només la primera vegada; després retorna les vides
  // actuals (no es reseteja en reiniciar el tauler dins de la sala).
  getRoomLives(roomKey, initial) {
    const s = GameState.load();
    if (!s.roomLives) s.roomLives = {};
    if (s.roomLives[roomKey] == null) {
      s.roomLives[roomKey] = initial;
      safeSave(s);
    }
    return s.roomLives[roomKey];
  },

  setRoomLives(roomKey, lives) {
    const s = GameState.load();
    if (!s.roomLives) s.roomLives = {};
    s.roomLives[roomKey] = Math.max(0, lives);
    safeSave(s);
    return s.roomLives[roomKey];
  },

  loseRoomLife(roomKey) {
    const s = GameState.load();
    if (!s.roomLives) s.roomLives = {};
    s.roomLives[roomKey] = Math.max(0, (s.roomLives[roomKey] ?? 0) - 1);
    safeSave(s);
    return s.roomLives[roomKey];
  },

  // ─── Final ────────────────────────────────────────────────────────────
  finish(victory) {
    const s = GameState.load();
    s.finished = true;
    s.victory = !!victory;
    safeSave(s);
  },

  getStats() {
    const s = GameState.load();
    const totalElapsed = TOTAL_SECONDS - GameState.getSecondsLeft();
    return {
      timeUsedSec: totalElapsed,
      timeLeftSec: GameState.getSecondsLeft(),
      errors: s.errors,
      hintsUsed: s.hintsUsed,
      victory: s.victory
    };
  },

  // ─── Rating ──────────────────────────────────────────────────────────
  computeRating() {
    const stats = GameState.getStats();
    // Bonus per temps restant; malus per errors i pistes
    const score = stats.timeLeftSec - stats.errors * 30 - stats.hintsUsed * 100;
    if (score >= 1500) return 3;        // ★★★ (excel·lent)
    if (score >= 600)  return 2;        // ★★
    return 1;                           // ★
  }
};

export const ITEMS = {
  clauFerro:   { id: 'clauFerro',   emoji: '🗝️', name: 'Clau de Ferro',     desc: 'Una clau rovellada arrancada de la cel·la del calabós.' },
  bruixola:    { id: 'bruixola',    emoji: '🧭', name: 'Brúixola',           desc: 'Apunta sempre cap al nord... excepte quan no.' },
  pluma:       { id: 'pluma',       emoji: '🪶', name: 'Ploma del Capità',   desc: 'Va escriure la maledicció original del galió.' },
  mapa:        { id: 'mapa',        emoji: '🗺️', name: 'Mapa del Tresor',    desc: 'Una X marca el lloc... si entens els compassos.' },
  pergami:     { id: 'pergami',     emoji: '📜', name: 'Pergamí d\'Or',      desc: 'Conté els secrets dels tres mestres compositors.' },
  pesa:        { id: 'pesa',        emoji: '⚖️', name: 'Pesa d\'Argent',     desc: 'Calibrada per equilibrar el ritme universal.' },
  clauCofre:   { id: 'clauCofre',   emoji: '🔑', name: 'Clau del Cofre',     desc: 'L\'última peça. El tresor t\'espera.' },
  clauRosa:    { id: 'clauRosa',    emoji: '🌹', name: 'Clau de la Rosa',     desc: 'Una clau daurada gravada amb la rosa dels vents.' },
  ancora:      { id: 'ancora',      emoji: '⚓', name: 'L\'Àncora',         desc: 'Pesa molt, però sosté el ritme.' },
  polvora:     { id: 'polvora',     emoji: '🧨', name: 'Pólvora Fina',       desc: 'Per fer explotar els coneixements musicals.' },
  diamant:     { id: 'diamant',     emoji: '💎', name: 'Diamant Sonor',      desc: 'Brilla amb la força d\'un acord major.' }
};

export const TOTAL_SECONDS_CONST = TOTAL_SECONDS;
export const MAX_HINTS_CONST = MAX_HINTS;
