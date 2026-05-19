// figures.js — Catàleg de figures rítmiques (escala negra = 1) + helpers.

export const FIG_SVG = {
  redonda: `<svg viewBox="0 0 80 80"><ellipse cx="40" cy="40" rx="22" ry="17" fill="none" stroke="currentColor" stroke-width="5" transform="rotate(-20 40 40)"/></svg>`,
  blanca:  `<svg viewBox="0 0 80 80"><ellipse cx="28" cy="58" rx="14" ry="10" fill="none" stroke="currentColor" stroke-width="5" transform="rotate(-20 28 58)"/><path d="M42 58 L42 12" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>`,
  negra:   `<svg viewBox="0 0 80 80"><ellipse cx="28" cy="58" rx="14" ry="10" fill="currentColor" transform="rotate(-20 28 58)"/><path d="M42 58 L42 12" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>`,
  corchea: `<svg viewBox="0 0 80 80"><ellipse cx="28" cy="58" rx="14" ry="10" fill="currentColor" transform="rotate(-20 28 58)"/><path d="M42 58 L42 12" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M42 12 Q66 24 62 46" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`,
  semicorchea: `<svg viewBox="0 0 80 80"><ellipse cx="28" cy="58" rx="14" ry="10" fill="currentColor" transform="rotate(-20 28 58)"/><path d="M42 58 L42 12" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M42 12 Q66 20 62 36" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M42 26 Q66 36 62 50" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`,
  redonda_p:  `<svg viewBox="0 0 80 80"><ellipse cx="32" cy="40" rx="18" ry="14" fill="none" stroke="currentColor" stroke-width="5" transform="rotate(-20 32 40)"/><circle cx="62" cy="46" r="6" fill="currentColor"/></svg>`,
  blanca_p:   `<svg viewBox="0 0 80 80"><ellipse cx="22" cy="58" rx="12" ry="9" fill="none" stroke="currentColor" stroke-width="5" transform="rotate(-20 22 58)"/><path d="M34 58 L34 12" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="48" cy="52" r="6" fill="currentColor"/></svg>`,
  negra_p:    `<svg viewBox="0 0 80 80"><ellipse cx="22" cy="58" rx="12" ry="9" fill="currentColor" transform="rotate(-20 22 58)"/><path d="M34 58 L34 12" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="48" cy="52" r="6" fill="currentColor"/></svg>`,
  corchea_p:  `<svg viewBox="0 0 80 80"><ellipse cx="22" cy="58" rx="12" ry="9" fill="currentColor" transform="rotate(-20 22 58)"/><path d="M34 58 L34 12" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M34 12 Q58 24 54 46" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="48" cy="52" r="6" fill="currentColor"/></svg>`,
  // Figures antigues (per Bàscula)
  breve:  `<svg viewBox="0 0 80 80"><rect x="22" y="32" width="36" height="16" fill="none" stroke="currentColor" stroke-width="5"/><line x1="22" y1="22" x2="22" y2="58" stroke="currentColor" stroke-width="5"/><line x1="58" y1="22" x2="58" y2="58" stroke="currentColor" stroke-width="5"/></svg>`,
  longa:  `<svg viewBox="0 0 80 80"><rect x="18" y="38" width="32" height="14" fill="currentColor"/><path d="M50 50 L50 8" stroke="currentColor" stroke-width="5"/></svg>`,
  maxima: `<svg viewBox="0 0 80 80"><rect x="14" y="36" width="40" height="16" fill="currentColor"/><path d="M54 52 L54 6" stroke="currentColor" stroke-width="6"/></svg>`
};

export const FIGURES = [
  { id: 'redonda',     name: 'Rodona',           value: 4,    dotted: false, icon: FIG_SVG.redonda },
  { id: 'blanca',      name: 'Blanca',           value: 2,    dotted: false, icon: FIG_SVG.blanca },
  { id: 'negra',       name: 'Negra',            value: 1,    dotted: false, icon: FIG_SVG.negra },
  { id: 'corchea',     name: 'Corxera',          value: 0.5,  dotted: false, icon: FIG_SVG.corchea },
  { id: 'semicorchea', name: 'Semicorxera',      value: 0.25, dotted: false, icon: FIG_SVG.semicorchea },
  { id: 'redonda_p',   name: 'Rodona puntet',    value: 6,    dotted: true,  icon: FIG_SVG.redonda_p },
  { id: 'blanca_p',    name: 'Blanca puntet',    value: 3,    dotted: true,  icon: FIG_SVG.blanca_p },
  { id: 'negra_p',     name: 'Negra puntet',     value: 1.5,  dotted: true,  icon: FIG_SVG.negra_p },
  { id: 'corchea_p',   name: 'Corxera puntet',   value: 0.75, dotted: true,  icon: FIG_SVG.corchea_p },
  { id: 'breve',       name: 'Breu',             value: 8,    dotted: false, icon: FIG_SVG.breve },
  { id: 'longa',       name: 'Longa',            value: 16,   dotted: false, icon: FIG_SVG.longa },
  { id: 'maxima',      name: 'Maxima',           value: 32,   dotted: false, icon: FIG_SVG.maxima }
];

export const ENTERS = FIGURES.filter(f => Number.isInteger(f.value) && f.value <= 6);  // 1,2,3,4,6
export const STANDARD = FIGURES.filter(f => !['breve','longa','maxima'].includes(f.id));

export function findById(id) { return FIGURES.find(f => f.id === id); }

// Genera un compàs amb UNA figura faltant donat un target i el conjunt de figures disponibles.
const EPS = 0.0001;
export function generateBar(target, available = STANDARD) {
  const candidates = available.filter(f => f.value <= target);
  for (let attempt = 0; attempt < 80; attempt++) {
    const parts = [];
    let sum = 0;
    while (sum < target - EPS) {
      const remaining = target - sum;
      const possible = candidates.filter(f => f.value <= remaining + EPS);
      if (!possible.length) break;
      const pick = possible[Math.floor(Math.random() * possible.length)];
      parts.push({ ...pick });
      sum += pick.value;
    }
    if (Math.abs(sum - target) < EPS && parts.length >= 2) {
      const missingIdx = Math.floor(Math.random() * parts.length);
      const answer = parts[missingIdx].value;
      parts[missingIdx].isMissing = true;
      return { parts, answer };
    }
  }
  // Fallback
  return { parts: [{ ...findById('negra'), isMissing: true }, findById('negra')], answer: 1 };
}

// Renderitza el compàs com a HTML string
export function renderBar(bar) {
  if (!bar) return '';
  return bar.parts.map((p, i) => {
    const item = p.isMissing
      ? `<span class="puzzle-item missing">?</span>`
      : `<span class="figure-icon">${p.icon}</span>`;
    const plus = i < bar.parts.length - 1 ? `<span class="plus-sign">+</span>` : '';
    return item + plus;
  }).join('');
}
