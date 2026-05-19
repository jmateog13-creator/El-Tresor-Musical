// codeGen.js — Genera el codi final del cofre (7 dígits) determinístic per ordinador.
// Cada equip té el seu propi machineId persistent en localStorage.

const MACHINE_KEY = 'tresor_musical_machine_id';
const CODE_LEN = 10;

// PRNG determinístic (Mulberry32)
function mulberry32(seed) {
  return function () {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashStr(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function getOrCreateMachineId() {
  let id = localStorage.getItem(MACHINE_KEY);
  if (!id) {
    const fp = [
      navigator.userAgent || '',
      navigator.language || '',
      String(screen.width || 0),
      String(screen.height || 0),
      String(Date.now()),
      String(Math.random())
    ].join('|');
    id = 'TM-' + hashStr(fp).toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
    localStorage.setItem(MACHINE_KEY, id);
  }
  return id;
}

export function getMachineId() {
  return getOrCreateMachineId();
}

export function getTresorCode() {
  const id = getOrCreateMachineId();
  const rand = mulberry32(hashStr(id));
  let code = '';
  for (let i = 0; i < CODE_LEN; i++) {
    code += String(Math.floor(rand() * 10));
  }
  return code;
}

export function getDigit(index) {
  const code = getTresorCode();
  return code[index] || '0';
}

export function resetMachineId() {
  localStorage.removeItem(MACHINE_KEY);
}
