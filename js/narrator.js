// narrator.js — Capità Davy Calavera (diàleg type-writer).

import { Audio } from './audio.js?v=3';

const CAPTAIN_SVG = `<svg viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg">
  <!-- Background glow -->
  <circle cx="70" cy="70" r="62" fill="#1A0F08" opacity="0.6"/>
  <!-- Tricorni (hat) -->
  <path d="M22 50 Q70 14 118 50 L114 62 Q105 56 95 60 L85 56 L70 60 L55 56 L45 60 Q35 56 26 62 Z" fill="#1A0F08" stroke="#D4AF37" stroke-width="2"/>
  <path d="M22 50 Q70 14 118 50 L114 60 L26 60 Z" fill="#0E0805"/>
  <!-- Crossbones behind hat -->
  <path d="M64 32 L76 32 L76 22 L74 20 L70 18 L66 20 L64 22 Z" fill="#F4E4BC" stroke="#D4AF37" stroke-width="1.5"/>
  <!-- Skull face -->
  <ellipse cx="70" cy="80" rx="36" ry="38" fill="#F4E4BC"/>
  <ellipse cx="70" cy="92" rx="30" ry="28" fill="#F4E4BC"/>
  <!-- Eye sockets -->
  <ellipse cx="58" cy="78" rx="8" ry="10" fill="#0A0503"/>
  <ellipse cx="82" cy="78" rx="8" ry="10" fill="#0A0503"/>
  <!-- Eye patch on right eye -->
  <path d="M76 65 L98 70 L98 92 L76 90 Z" fill="#1A0F08"/>
  <path d="M76 65 L98 70" stroke="#1A0F08" stroke-width="3"/>
  <!-- Left eye glow -->
  <circle cx="58" cy="78" r="3" fill="#C8102E"/>
  <circle cx="58" cy="78" r="1" fill="#FFFF00"/>
  <!-- Nose -->
  <path d="M68 92 L72 92 L70 102 Z" fill="#0A0503"/>
  <!-- Mouth - skeleton teeth -->
  <rect x="56" y="108" width="28" height="10" fill="#0A0503" rx="2"/>
  <line x1="62" y1="108" x2="62" y2="118" stroke="#F4E4BC" stroke-width="1.5"/>
  <line x1="68" y1="108" x2="68" y2="118" stroke="#F4E4BC" stroke-width="1.5"/>
  <line x1="74" y1="108" x2="74" y2="118" stroke="#F4E4BC" stroke-width="1.5"/>
  <line x1="80" y1="108" x2="80" y2="118" stroke="#F4E4BC" stroke-width="1.5"/>
  <!-- Gold tooth -->
  <rect x="74" y="108" width="6" height="10" fill="#D4AF37"/>
  <!-- Earring -->
  <circle cx="98" cy="92" r="3" fill="#D4AF37"/>
</svg>`;

// Diàlegs per moment narratiu
export const NARRATIVES = {
  intro: [
    'Yarrrr, mariner! Has trobat el meu galió...',
    'Sóc el Capità Davy Calavera, ànima maleïda d\'aquest vaixell enfonsat fa 300 anys.',
    'El Tresor Musical encara descansa aquí dins. Però per arribar-hi... hauràs de demostrar que entens el llenguatge de la música.',
    'Tens 50 minuts. Deu sales. Deu dígits. Si fracasses, la teva ànima serà meva. Yarrrr!'
  ],
  room1_in: [
    'Aquesta era la cel·la dels mariners rebels. La porta té un pany de quatre xifres...',
    'Si saps llegir els compassos musicals, podràs deduir els dígits que falten. Bona sort, jove!'
  ],
  room1_out: [
    'Ja eh! Has obert el pany. La meva clau de ferro és teva.',
    'Recorda el dígit. El necessitaràs pel cofre final.'
  ],
  room2_in: [
    'La coberta. Aquí els meus músics tocaven mentre saquejàvem...',
    'Posa cada instrument al seu lloc: fusta a una banda, metall a l\'altra.'
  ],
  room2_out: [
    'Bé fet! La brúixola és teva. Apunta cap on no esperes...'
  ],
  room3_in: [
    'Els meus tresors flueixen per la cinta del galió. Cada cofre té una nota en pentagrama.',
    'Identifica\'n cinc abans que caiguin al mar! Tens un temps limitat per cada un.'
  ],
  room3_out: [
    'Tens bona oïda i bons ulls. La ploma del Capità... agafa-la abans que es mogui.'
  ],
  room4_in: [
    'La bodega. Aigua per tot arreu. Les vàlvules estan tancades per sumes musicals...',
    'Obre-les en ordre: de la més curta a la més llarga.'
  ],
  room4_out: [
    'Excel·lent! El mapa del tresor... ara saps cap on anem.'
  ],
  room5_in: [
    'El meu calder. Aquí evocava els tres mestres compositors que vaig admirar abans de morir...',
    'Bach. Mozart. Beethoven. Combina els tres elements correctes per cada un.'
  ],
  room5_out: [
    'Has parlat amb els tres mestres! El pergamí d\'or és teu.'
  ],
  room6_in: [
    'La balança del quartermaster. Mai et fiïs d\'un pirata amb una balança trucada...',
    'Equilibra cada suma fent servir les figures que tens. Quan els platillos estiguin igualats, has guanyat.'
  ],
  room6_out: [
    'La pesa d\'argent és per a tu. Una pesa que mai menteix.'
  ],
  room7_in: [
    'La Rosa dels Sons del Timó. Has d\'afinar les cordes que controlen el vaixell.',
    'Escolta el VENT, i decideix: la corda puja, baixa, o ja està igual.'
  ],
  room7_out: [
    'Has navegat la Rosa amb perfecció! Has aconseguit la Clau de la Rosa.',
    'Recorda el dígit! Encara et queden sales per explorar.'
  ],
  room8_in: [
    'La sala de les àncores. Les dinàmiques de la música regulen la força de la nostra empenta.',
    'Ordena les dinàmiques de més fluix a més fort per hissar l\'àncora!'
  ],
  room8_out: [
    'Molt bé! Has mogut les cadenes i l\'Àncora de Plata és teva.',
    'Apunta el dígit secret i continuem el camí!'
  ],
  room9_in: [
    'El polvorí de popa. La música també té la seva ciència i la seva pròpia teoria musical.',
    'Respon correctament les 10 preguntes per disparar el Canó d\'Or.'
  ],
  room9_out: [
    'Quin impacte! Has demostrat que saps de música i has guanyat la Pólvora Fina.',
    'Ja gairebé ho tenim, apunta aquest dígit!'
  ],
  room10_in: [
    'L\'últim repte abans del gran cofre: La Brúixola d\'Or.',
    'Troba les parelles de símbols i noms musicals al tauler de memòria per calibrar-la correctament.'
  ],
  room10_out: [
    'Brúixola calibrada! El Diamant Sonor brilla a les teves mans.',
    'Amb aquest últim dígit, ja tens els 10 codis! Corre cap al cofre final!'
  ],
  victory: [
    'NO! Aquesta no pot ser la fi del Capità Davy!',
    'Has resolt el Tresor Musical. La meva ànima... per fi descansa.',
    'Yarrrr... ha estat un honor, mariner. Endur-te el tresor. T\'ho has guanyat.'
  ]
};

export function showNarrative(lines, onDone) {
  const overlay = document.createElement('div');
  overlay.className = 'narrator-overlay active';
  overlay.innerHTML = `
    <div class="narrator-box">
      <div class="narrator-avatar">${CAPTAIN_SVG}</div>
      <div class="narrator-content">
        <div class="narrator-name">Capità Davy Calavera</div>
        <div class="narrator-text" id="narr-text"></div>
        <div class="narrator-continue">▶ Clica per continuar</div>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  let idx = 0;
  let typing = false;
  let currentTimeout = null;
  const target = overlay.querySelector('#narr-text');

  function typeOne(text) {
    typing = true;
    target.textContent = '';
    let i = 0;
    const tick = () => {
      if (i < text.length) {
        target.textContent += text[i++];
        currentTimeout = setTimeout(tick, 25);
      } else {
        typing = false;
      }
    };
    tick();
  }

  function next() {
    if (typing) {
      // Skip animation → mostra text complet
      clearTimeout(currentTimeout);
      target.textContent = lines[idx];
      typing = false;
      return;
    }
    idx++;
    if (idx >= lines.length) {
      overlay.remove();
      if (onDone) onDone();
      return;
    }
    typeOne(lines[idx]);
  }

  overlay.addEventListener('click', () => {
    Audio.click();
    next();
  });
  typeOne(lines[0]);
}

export const CAPTAIN_AVATAR_SVG = CAPTAIN_SVG;
