'use strict';

/**
 * Forest-Style Virtual Tree Species, Procedural SVG Renderer (5 growth stages + withered),
 * Coins, Levels, and Achievements Engine.
 */
const TREE_SPECIES = [
  {
    id: 'oak',
    name: 'Stejar Clasic',
    emoji: '🌳',
    cost: 0,
    desc: 'Simbolul rezistenței și al studiului constant.',
    canopy1: '#10b981',
    canopy2: '#059669',
    canopy3: '#34d399',
    trunk: '#78350f',
    glow: 'rgba(16, 185, 129, 0.35)',
    shape: 'round'
  },
  {
    id: 'sakura',
    name: 'Cireș Sakura',
    emoji: '🌸',
    cost: 0,
    desc: 'Petale roz delicate pentru sesiuni calme și inspirate.',
    canopy1: '#f472b6',
    canopy2: '#ec4899',
    canopy3: '#fbcfe8',
    trunk: '#6b3a2e',
    glow: 'rgba(244, 114, 182, 0.38)',
    shape: 'sakura'
  },
  {
    id: 'pine',
    name: 'Pin Nordic',
    emoji: '🌲',
    cost: 0,
    desc: 'Mereu verde, ideal pentru concentrare profundă.',
    canopy1: '#0d9488',
    canopy2: '#115e59',
    canopy3: '#2dd4bf',
    trunk: '#5c3a21',
    glow: 'rgba(20, 184, 166, 0.35)',
    shape: 'pine'
  },
  {
    id: 'bamboo',
    name: 'Bambus Zen',
    emoji: '🎋',
    cost: 80,
    desc: 'Creștere rapidă și echilibru interior perfect.',
    canopy1: '#84cc16',
    canopy2: '#4d7c0f',
    canopy3: '#bef264',
    trunk: '#65a30d',
    glow: 'rgba(132, 204, 22, 0.35)',
    shape: 'bamboo'
  },
  {
    id: 'maple',
    name: 'Arțar de Toamnă',
    emoji: '🍁',
    cost: 150,
    desc: 'Frunze arămii-aurii pentru seri lungi de studiu.',
    canopy1: '#f97316',
    canopy2: '#ea580c',
    canopy3: '#fbbf24',
    trunk: '#6c2e1c',
    glow: 'rgba(249, 115, 22, 0.38)',
    shape: 'round'
  },
  {
    id: 'willow',
    name: 'Salcie Luminoasă',
    emoji: '🌿',
    cost: 220,
    desc: 'Ramuri curgătoare cu strălucire magică de seară.',
    canopy1: '#22d3ee',
    canopy2: '#0284c7',
    canopy3: '#a5f3fc',
    trunk: '#475569',
    glow: 'rgba(34, 211, 238, 0.4)',
    shape: 'willow'
  },
  {
    id: 'cactus',
    name: 'Cactus Cosmic',
    emoji: '🌵',
    cost: 300,
    desc: 'Supraviețuiește celor mai grele sesiuni de examene.',
    canopy1: '#22c55e',
    canopy2: '#15803d',
    canopy3: '#f43f5e',
    trunk: '#166534',
    glow: 'rgba(34, 197, 94, 0.35)',
    shape: 'cactus'
  },
  {
    id: 'crystal',
    name: 'Copac Cristal',
    emoji: '💎',
    cost: 450,
    desc: 'Arbore legendar de ametist și lumină stelară.',
    canopy1: '#a855f7',
    canopy2: '#6366f1',
    canopy3: '#e879f9',
    trunk: '#312e81',
    glow: 'rgba(168, 85, 247, 0.45)',
    shape: 'crystal'
  }
];

function getSpeciesById(id) {
  return TREE_SPECIES.find((s) => s.id === id) || TREE_SPECIES[0];
}

/**
 * Renders a crisp stylized SVG tree at a growth stage (0..4) or withered (-1).
 * stage 0: seed mound, stage 1: sprout, stage 2: sapling, stage 3: young tree, stage 4: full lush tree
 */
function renderTreeSvg(speciesId, stage = 4, size = 84) {
  const sp = getSpeciesById(speciesId);
  const uid = `${sp.id}_${stage}_${Math.random().toString(36).slice(2, 6)}`;

  // Ground island
  const ground = `
    <ellipse cx="50" cy="86" rx="28" ry="6.5" fill="rgba(15,23,42,0.45)"/>
    <ellipse cx="50" cy="84" rx="23" ry="5" fill="${stage < 0 ? '#475569' : '#1e3a3a'}" opacity="0.9"/>
  `;

  if (stage < 0) {
    // Withered tree (abandoned strict Pomodoro)
    return `
      <svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
        ${ground}
        <path d="M50 83 L50 42 M50 58 L34 45 M50 52 L66 40 M50 44 L42 30 M50 44 L59 31"
              stroke="#64748b" stroke-width="4" stroke-linecap="round" fill="none"/>
        <circle cx="38" cy="82" r="2.2" fill="#94a3b8" opacity="0.6"/>
        <circle cx="62" cy="83" r="1.8" fill="#94a3b8" opacity="0.5"/>
      </svg>
    `;
  }

  if (stage === 0) {
    // Seed planted
    return `
      <svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
        ${ground}
        <ellipse cx="50" cy="79" rx="7" ry="5" fill="${sp.trunk}"/>
        <circle cx="50" cy="74" r="3" fill="${sp.canopy3}" opacity="0.85"/>
      </svg>
    `;
  }

  if (stage === 1) {
    // Tiny sprout
    return `
      <svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
        ${ground}
        <path d="M50 83 Q50 70 50 62" stroke="${sp.canopy2}" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        <path d="M50 65 Q38 56 36 64 Q42 70 50 66Z" fill="${sp.canopy1}"/>
        <path d="M50 63 Q62 54 64 62 Q58 68 50 65Z" fill="${sp.canopy3}"/>
      </svg>
    `;
  }

  if (stage === 2) {
    // Sapling
    return `
      <svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
        ${ground}
        <path d="M50 83 L50 46" stroke="${sp.trunk}" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="50" cy="43" r="14" fill="${sp.canopy2}"/>
        <circle cx="43" cy="46" r="10" fill="${sp.canopy1}"/>
        <circle cx="56" cy="45" r="9.5" fill="${sp.canopy3}" opacity="0.9"/>
      </svg>
    `;
  }

  // Stage 3 (young, scale 0.84) & Stage 4 (full lush, scale 1.0)
  const sc = stage === 3 ? 0.84 : 1.0;
  const ty = stage === 3 ? 13 : 0;

  let body = '';
  if (sp.shape === 'pine') {
    body = `
      <rect x="46.5" y="64" width="7" height="20" rx="2.5" fill="${sp.trunk}"/>
      <polygon points="50,14 27,48 73,48" fill="${sp.canopy3}"/>
      <polygon points="50,26 23,60 77,60" fill="${sp.canopy1}"/>
      <polygon points="50,40 20,72 80,72" fill="${sp.canopy2}"/>
      ${stage === 4 ? `<circle cx="43" cy="38" r="2.2" fill="#e0f2fe" opacity="0.85"/><circle cx="58" cy="54" r="2.2" fill="#e0f2fe" opacity="0.8"/>` : ''}
    `;
  } else if (sp.shape === 'bamboo') {
    body = `
      <g stroke="${sp.trunk}" stroke-width="5.2" stroke-linecap="round">
        <line x1="42" y1="83" x2="40" y2="26"/>
        <line x1="51" y1="83" x2="52" y2="18"/>
        <line x1="60" y1="83" x2="62" y2="32"/>
      </g>
      <g stroke="#d9f99d" stroke-width="1.6" opacity="0.7">
        <line x1="38" y1="62" x2="44" y2="62"/><line x1="37" y1="44" x2="43" y2="44"/>
        <line x1="48" y1="56" x2="55" y2="56"/><line x1="49" y1="36" x2="55" y2="36"/>
        <line x1="58" y1="58" x2="64" y2="58"/>
      </g>
      <path d="M40 30 Q26 24 25 32 Q34 36 40 31Z" fill="${sp.canopy1}"/>
      <path d="M52 22 Q67 14 68 23 Q58 28 52 24Z" fill="${sp.canopy3}"/>
      <path d="M62 36 Q76 30 76 38 Q67 42 62 37Z" fill="${sp.canopy1}"/>
      <path d="M51 38 Q36 33 34 40 Q44 44 51 40Z" fill="${sp.canopy2}"/>
    `;
  } else if (sp.shape === 'cactus') {
    body = `
      <rect x="43" y="26" width="14" height="58" rx="7" fill="${sp.canopy1}"/>
      <path d="M43 52 H32 Q28 52 28 47 V38" stroke="${sp.canopy2}" stroke-width="8.5" stroke-linecap="round" fill="none"/>
      <path d="M57 58 H68 Q72 58 72 53 V43" stroke="${sp.canopy1}" stroke-width="8.5" stroke-linecap="round" fill="none"/>
      ${stage === 4 ? `<circle cx="50" cy="24" r="5.5" fill="${sp.canopy3}"/><circle cx="50" cy="24" r="2.2" fill="#fde047"/>` : ''}
    `;
  } else if (sp.shape === 'willow') {
    body = `
      <path d="M50 83 Q48 64 50 48 M50 56 L38 46 M50 54 L62 45" stroke="${sp.trunk}" stroke-width="5.5" stroke-linecap="round" fill="none"/>
      <ellipse cx="50" cy="37" rx="26" ry="18" fill="${sp.canopy2}" opacity="0.9"/>
      <ellipse cx="50" cy="32" rx="22" ry="14" fill="${sp.canopy1}"/>
      <g stroke="${sp.canopy3}" stroke-width="2.2" stroke-linecap="round" opacity="0.8">
        <path d="M31 40 Q28 56 30 69" fill="none"/>
        <path d="M39 42 Q37 59 38 72" fill="none"/>
        <path d="M50 44 Q50 61 50 74" fill="none"/>
        <path d="M61 42 Q63 59 62 72" fill="none"/>
        <path d="M69 40 Q72 56 70 69" fill="none"/>
      </g>
    `;
  } else if (sp.shape === 'crystal') {
    body = `
      <path d="M50 83 L50 48 M50 62 L38 50 M50 58 L62 48" stroke="${sp.trunk}" stroke-width="5.5" stroke-linecap="round" fill="none"/>
      <polygon points="50,12 31,42 50,55 69,42" fill="${sp.canopy2}"/>
      <polygon points="50,12 37,38 50,52" fill="${sp.canopy1}"/>
      <polygon points="50,12 63,38 50,52" fill="${sp.canopy3}" opacity="0.88"/>
      <polygon points="31,34 21,50 35,54" fill="${sp.canopy1}" opacity="0.9"/>
      <polygon points="69,34 79,50 65,54" fill="${sp.canopy3}" opacity="0.9"/>
      ${stage === 4 ? `<circle cx="50" cy="14" r="3" fill="#ffffff" opacity="0.95"/>` : ''}
    `;
  } else if (sp.shape === 'sakura') {
    body = `
      <path d="M50 83 Q48 64 50 46 M50 60 L37 48 M50 55 L63 45" stroke="${sp.trunk}" stroke-width="6" stroke-linecap="round" fill="none"/>
      <circle cx="34" cy="44" r="15" fill="${sp.canopy2}"/>
      <circle cx="65" cy="43" r="14.5" fill="${sp.canopy2}"/>
      <circle cx="50" cy="30" r="18" fill="${sp.canopy1}"/>
      <circle cx="42" cy="36" r="13" fill="${sp.canopy3}" opacity="0.88"/>
      <circle cx="58" cy="37" r="12" fill="${sp.canopy3}" opacity="0.85"/>
      ${stage === 4 ? `
        <circle cx="24" cy="64" r="2.2" fill="#fbcfe8" opacity="0.85"/>
        <circle cx="74" cy="60" r="2" fill="#f9a8d4" opacity="0.8"/>
        <circle cx="32" cy="76" r="1.8" fill="#fbcfe8" opacity="0.75"/>
      ` : ''}
    `;
  } else {
    // Classic Oak / Maple round lush canopy
    body = `
      <path d="M50 83 L50 46 M50 62 L38 50 M50 57 L62 47" stroke="${sp.trunk}" stroke-width="6.5" stroke-linecap="round" fill="none"/>
      <circle cx="34" cy="45" r="15" fill="${sp.canopy2}"/>
      <circle cx="66" cy="45" r="15" fill="${sp.canopy2}"/>
      <circle cx="50" cy="31" r="19" fill="${sp.canopy1}"/>
      <circle cx="43" cy="36" r="13" fill="${sp.canopy3}" opacity="0.78"/>
      <circle cx="57" cy="39" r="11" fill="${sp.canopy1}" opacity="0.9"/>
    `;
  }

  return `
    <svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="g_${uid}" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stop-color="${sp.canopy3}" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="${sp.canopy3}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      ${stage === 4 ? `<circle cx="50" cy="44" r="40" fill="url(#g_${uid})"/>` : ''}
      ${ground}
      <g transform="translate(${(50 * (1 - sc)).toFixed(1)}, ${ty}) scale(${sc})">
        ${body}
      </g>
    </svg>
  `;
}

function getStudyLevelInfo(totalSeconds) {
  const totalMinutes = Math.floor((totalSeconds || 0) / 60);
  // Level scales smoothly: Lv1 = 0m, Lv2 = 60m, Lv3 = 180m, Lv4 = 360m, ...
  let level = 1;
  let needed = 60;
  let remaining = totalMinutes;
  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = Math.round(60 * Math.pow(1.32, level - 1));
  }
  const titles = [
    'Începător Curios',
    'Explorator Focus',
    'Ucenic al Pădurii',
    'Gardian al Timpului',
    'Maestru Concentrat',
    'Arhitect al Fluxului',
    'Savant al Pădurii',
    'Legendă a Studiului'
  ];
  const title = titles[Math.min(titles.length - 1, Math.floor((level - 1) / 2))];
  return {
    level,
    title,
    currentMin: remaining,
    neededMin: needed,
    pct: Math.min(100, Math.round((remaining / needed) * 100))
  };
}

function computeAchievements(allSessions, unlockedSpecies, streak) {
  const valid = allSessions.filter((s) => !s.withered);
  const totalSec = valid.reduce((a, s) => a + (s.studySeconds || 0), 0);
  const totalH = totalSec / 3600;
  const longestMin = valid.reduce((m, s) => Math.max(m, (s.studySeconds || 0) / 60), 0);

  return [
    { id: 'first', icon: '🌱', title: 'Primul Copac', desc: 'Finalizează prima sesiune de studiu', unlocked: valid.length >= 1 },
    { id: 'ten', icon: '🌳', title: 'Mica Pădure', desc: 'Plantează 10 copaci (10 sesiuni)', unlocked: valid.length >= 10 },
    { id: 'hour', icon: '⏱️', title: 'Maraton 1 Oră', desc: 'O sesiune continuă de minim 60 min', unlocked: longestMin >= 60 },
    { id: 'ten_hours', icon: '🔥', title: '10 Ore Studiate', desc: 'Acumulează 10 ore în total', unlocked: totalH >= 10 },
    { id: 'streak7', icon: '⚡', title: 'Serie 7 Zile', desc: 'Învață 7 zile consecutive', unlocked: streak >= 7 },
    { id: 'collector', icon: '💎', title: 'Colecționar', desc: 'Deblochează cel puțin 5 specii', unlocked: (unlockedSpecies || []).length >= 5 }
  ];
}

window.ForestTrees = {
  TREE_SPECIES,
  getSpeciesById,
  renderTreeSvg,
  getStudyLevelInfo,
  computeAchievements
};
