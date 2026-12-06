'use strict';

/**
 * Original Astral Reactor & Personal Constellation Universe Engine (ZERO trees!)
 * - Reactor Cores: Geometric sci-fi/luxury energy cores that evolve in 5 phases during focus
 * - Interactive Constellation Canvas: Every completed session forges a Star on your personal sky map,
 *   dynamically linked into glowing colored constellations grouped by each user's custom Tags!
 * - Ranks, Lumens (⚡), and Mastery Milestones.
 */
(function () {
  const REACTOR_CORES = [
    {
      id: 'prism',
      name: 'Prismă Cinetică',
      icon: '💠',
      cost: 0,
      desc: 'Cristal geometric octogonal care concentrează impulsuri de lumină pură.',
      c1: '#6366f1', c2: '#22d3ee', c3: '#c7d2fe',
      geometry: 'prism'
    },
    {
      id: 'orbital',
      name: 'Inel Giroscopic',
      icon: '🪐',
      cost: 0,
      desc: 'Trei inele magnetice sincronizate în jurul unui nucleu solar.',
      c1: '#06b6d4', c2: '#38bdf8', c3: '#bae6fd',
      geometry: 'orbital'
    },
    {
      id: 'nova',
      name: 'Stea Forjată',
      icon: '✴️',
      cost: 0,
      desc: 'Nucleu stelar cu 8 raze convergente de energie termică.',
      c1: '#f59e0b', c2: '#f43f5e', c3: '#fef08a',
      geometry: 'nova'
    },
    {
      id: 'tesseract',
      name: 'Hipercub Cuantic',
      icon: '🔷',
      cost: 120,
      desc: 'Proiecție 4D de precizie matematică pentru sesiuni intense de logică.',
      c1: '#8b5cf6', c2: '#ec4899', c3: '#f5d0fe',
      geometry: 'tesseract'
    },
    {
      id: 'dyson',
      name: 'Sferă Dyson',
      icon: '🌐',
      cost: 220,
      desc: 'Rețea geodezică avansată ce captează 100% din energia unei stele.',
      c1: '#10b981', c2: '#14b8a6', c3: '#a7f3d0',
      geometry: 'dyson'
    },
    {
      id: 'vortex',
      name: 'Singularitate',
      icon: '🌀',
      cost: 340,
      desc: 'Orizont al evenimentelor cu disc de acreție luminos de înaltă densitate.',
      c1: '#f43f5e', c2: '#a855f7', c3: '#fecdd3',
      geometry: 'vortex'
    },
    {
      id: 'aether',
      name: 'Coroană Aether',
      icon: '👑',
      cost: 480,
      desc: ' Simetrie sacră cu 12 noduri rezonante pentru stare de flux absolut.',
      c1: '#eab308', c2: '#22d3ee', c3: '#fef9c3',
      geometry: 'aether'
    },
    {
      id: 'pulsar',
      name: 'Pulsar Legendar',
      icon: '⚡',
      cost: 650,
      desc: 'Far cosmic ultrarapid — simbolul suprem al disciplinei de studiu.',
      c1: '#ec4899', c2: '#6366f1', c3: '#ffffff',
      geometry: 'pulsar'
    }
  ];

  function getCoreById(id) {
    return REACTOR_CORES.find((c) => c.id === id) || REACTOR_CORES[0];
  }

  /**
   * Renders a crisp geometric SVG energy core at evolution phase 0..4 (or -1 disrupted).
   */
  function renderCoreSvg(coreId, phase = 4, size = 72) {
    const core = getCoreById(coreId);
    const uid = `${core.id}_${phase}_${Math.random().toString(36).slice(2, 6)}`;

    if (phase < 0) {
      return `
        <svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
          <polygon points="50,20 74,38 66,72 34,72 26,38" fill="none" stroke="#64748b" stroke-width="2.5" stroke-dasharray="5 5"/>
          <path d="M38 38 L62 62 M62 38 L38 62" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>
        </svg>
      `;
    }

    const scale = 0.62 + phase * 0.095;
    const outerRings = phase >= 2
      ? `<circle cx="50" cy="50" r="38" fill="none" stroke="${core.c2}" stroke-width="1.2" stroke-opacity="0.45" stroke-dasharray="${phase >= 4 ? 'none' : '6 5'}"/>`
      : '';
    const secondRing = phase >= 3
      ? `<circle cx="50" cy="50" r="44" fill="none" stroke="${core.c1}" stroke-width="1" stroke-opacity="0.32" stroke-dasharray="3 6"/>`
      : '';

    let shape = '';
    if (core.geometry === 'prism') {
      shape = `
        <polygon points="50,16 78,34 78,66 50,84 22,66 22,34" fill="url(#cg_${uid})" fill-opacity="0.28" stroke="${core.c2}" stroke-width="2.4"/>
        <polygon points="50,26 69,50 50,74 31,50" fill="url(#cg_${uid})" stroke="${core.c3}" stroke-width="2"/>
        <circle cx="50" cy="50" r="7" fill="#ffffff"/>
      `;
    } else if (core.geometry === 'orbital') {
      shape = `
        <ellipse cx="50" cy="50" rx="34" ry="13" transform="rotate(-30 50 50)" fill="none" stroke="${core.c1}" stroke-width="2.3"/>
        <ellipse cx="50" cy="50" rx="34" ry="13" transform="rotate(30 50 50)" fill="none" stroke="${core.c2}" stroke-width="2.3"/>
        <ellipse cx="50" cy="50" rx="34" ry="13" transform="rotate(90 50 50)" fill="none" stroke="${core.c3}" stroke-width="1.6" stroke-opacity="0.75"/>
        <circle cx="50" cy="50" r="11" fill="url(#cg_${uid})"/>
        <circle cx="50" cy="50" r="5" fill="#ffffff"/>
      `;
    } else if (core.geometry === 'nova') {
      shape = `
        <polygon points="50,12 58,40 88,50 58,60 50,88 42,60 12,50 42,40" fill="url(#cg_${uid})" stroke="${core.c3}" stroke-width="1.8"/>
        <polygon points="50,24 56,44 76,50 56,56 50,76 44,56 24,50 44,44" fill="${core.c3}" fill-opacity="0.55"/>
        <circle cx="50" cy="50" r="7" fill="#ffffff"/>
      `;
    } else if (core.geometry === 'tesseract') {
      shape = `
        <rect x="24" y="24" width="52" height="52" rx="4" transform="rotate(45 50 50)" fill="none" stroke="${core.c1}" stroke-width="2.2"/>
        <rect x="30" y="30" width="40" height="40" rx="3" fill="url(#cg_${uid})" fill-opacity="0.28" stroke="${core.c2}" stroke-width="2.2"/>
        <rect x="39" y="39" width="22" height="22" transform="rotate(45 50 50)" fill="url(#cg_${uid})" stroke="#ffffff" stroke-width="1.8"/>
      `;
    } else if (core.geometry === 'dyson') {
      shape = `
        <circle cx="50" cy="50" r="30" fill="url(#cg_${uid})" fill-opacity="0.22" stroke="${core.c1}" stroke-width="2.4"/>
        <polygon points="50,20 76,65 24,65" fill="none" stroke="${core.c2}" stroke-width="1.8"/>
        <polygon points="50,80 76,35 24,35" fill="none" stroke="${core.c3}" stroke-width="1.8"/>
        <circle cx="50" cy="50" r="9" fill="#ffffff"/>
      `;
    } else if (core.geometry === 'vortex') {
      shape = `
        <ellipse cx="50" cy="50" rx="36" ry="15" transform="rotate(-18 50 50)" fill="none" stroke="${core.c2}" stroke-width="3.2"/>
        <ellipse cx="50" cy="50" rx="26" ry="10" transform="rotate(-18 50 50)" fill="none" stroke="${core.c3}" stroke-width="2"/>
        <circle cx="50" cy="50" r="13" fill="#05070f" stroke="${core.c1}" stroke-width="2.6"/>
      `;
    } else if (core.geometry === 'aether') {
      shape = `
        <polygon points="50,15 70,25 80,45 75,68 58,82 42,82 25,68 20,45 30,25" fill="url(#cg_${uid})" fill-opacity="0.25" stroke="${core.c2}" stroke-width="2"/>
        <circle cx="50" cy="50" r="18" fill="none" stroke="${core.c1}" stroke-width="2.4"/>
        <circle cx="50" cy="50" r="8" fill="#ffffff"/>
      `;
    } else {
      shape = `
        <line x1="14" y1="14" x2="86" y2="86" stroke="${core.c2}" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="86" y1="14" x2="14" y2="86" stroke="${core.c1}" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="50" cy="50" r="22" fill="url(#cg_${uid})" stroke="#ffffff" stroke-width="2"/>
        <circle cx="50" cy="50" r="7" fill="#ffffff"/>
      `;
    }

    return `
      <svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="cg_${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${core.c1}"/>
            <stop offset="100%" stop-color="${core.c2}"/>
          </linearGradient>
          <radialGradient id="rg_${uid}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${core.c2}" stop-opacity="0.42"/>
            <stop offset="100%" stop-color="${core.c1}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="46" fill="url(#rg_${uid})"/>
        ${outerRings}
        ${secondRing}
        <g transform="translate(${(50 * (1 - scale)).toFixed(1)}, ${(50 * (1 - scale)).toFixed(1)}) scale(${scale.toFixed(2)})">
          ${shape}
        </g>
      </svg>
    `;
  }

  function getRankInfo(totalSeconds) {
    const mins = Math.floor((totalSeconds || 0) / 60);
    let level = 1;
    let req = 60;
    let rem = mins;
    while (rem >= req) {
      rem -= req;
      level++;
      req = Math.round(60 * Math.pow(1.28, level - 1));
    }
    const ranks = [
      'Inițiat de Focus',
      'Căutător de Flux',
      'Arhitect al Timpului',
      'Navigator Astral',
      'Maestru al Disciplinei',
      'Comandant Cognitiv',
      'Forjor de Constelații',
      'Suveran al Focusului'
    ];
    return {
      level,
      title: ranks[Math.min(ranks.length - 1, Math.floor((level - 1) / 2))],
      currentMin: rem,
      neededMin: req,
      pct: Math.min(100, Math.round((rem / req) * 100))
    };
  }

  function computeTrophies(sessions, tags, unlockedCores, bestStreak) {
    const valid = sessions.filter((s) => !s.disrupted);
    const totalH = valid.reduce((a, s) => a + (s.studySeconds || 0), 0) / 3600;
    const maxMin = valid.reduce((m, s) => Math.max(m, (s.studySeconds || 0) / 60), 0);
    return [
      { id: 't1', icon: '⚡', title: 'Prima Scânteie', desc: 'Salvează prima sesiune individuală', unlocked: valid.length >= 1 },
      { id: 't2', icon: '🏷️', title: 'Arhitect Personal', desc: 'Creează cel puțin 3 tag-uri proprii', unlocked: (tags || []).length >= 3 },
      { id: 't3', icon: '✨', title: 'Constelație Vie', desc: 'Forjează 15 stele de focus (15 sesiuni)', unlocked: valid.length >= 15 },
      { id: 't4', icon: '🔥', title: 'Bloc Profund 90m', desc: 'O sesiune continuă de minim 90 minute', unlocked: maxMin >= 90 },
      { id: 't5', icon: '🚀', title: 'Pragul de 25 Ore', desc: 'Acumulează 25 ore de studiu real', unlocked: totalH >= 25 },
      { id: 't6', icon: '🌌', title: 'Serie Imbatabilă', desc: 'Menține o serie de 7 zile consecutive', unlocked: bestStreak >= 7 },
      { id: 't7', icon: '💎', title: 'Inginer de Nuclee', desc: 'Deblochează 5 nuclee energetice', unlocked: (unlockedCores || []).length >= 5 },
      { id: 't8', icon: '👑', title: '100 Ore de Aur', desc: 'Depășește 100 de ore studiate în cont', unlocked: totalH >= 100 }
    ];
  }

  /**
   * Renders the Interactive Personal Constellation Star Map onto a <canvas>
   * Stars are clustered into distinct orbital sectors per user-created Tag, connected by glowing lines!
   */
  function drawConstellationMap(canvas, sessions, tags, onHoverStar) {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(320, rect.width || 800);
    const h = Math.max(320, rect.height || 420);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Deep space background
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
    bg.addColorStop(0, '#0f172f');
    bg.addColorStop(1, '#040711');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle coordinate grid circles
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    [0.18, 0.34, 0.48].forEach((rRatio) => {
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, Math.min(w, h) * rRatio, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Background ambient dust stars
    for (let i = 0; i < 90; i++) {
      const sx = ((i * 173.3) % w);
      const sy = ((i * 293.7) % h);
      ctx.fillStyle = `rgba(226, 232, 240, ${0.12 + (i % 5) * 0.06})`;
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 3) * 0.5 + 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    const valid = sessions.filter((s) => !s.disrupted).slice(-160);
    if (!valid.length) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 14px Inter, Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Cerul tău astral este liber — fiecare sesiune salvată va forja o stea aici.', w / 2, h / 2);
      canvas._starNodes = [];
      return;
    }

    const tagMap = {};
    tags.forEach((t) => { tagMap[t.id] = t; });

    // Group sessions by user's personal tags so each tag forms its own Constellation cluster!
    const groups = {};
    valid.forEach((s) => {
      const tid = (s.tagId && tagMap[s.tagId]) ? s.tagId : '__untagged__';
      if (!groups[tid]) groups[tid] = [];
      groups[tid].push(s);
    });

    const groupKeys = Object.keys(groups);
    const starNodes = [];

    groupKeys.forEach((gk, gIdx) => {
      const list = groups[gk];
      const tag = tagMap[gk] || { name: 'Fără tag', color: '#38bdf8', emoji: '✦' };
      const sectorAngle = (Math.PI * 2 * gIdx) / Math.max(1, groupKeys.length) - Math.PI / 2;
      const clusterRadius = groupKeys.length === 1 ? 0 : Math.min(w, h) * 0.27;
      const cx = w / 2 + Math.cos(sectorAngle) * clusterRadius;
      const cy = h / 2 + Math.sin(sectorAngle) * clusterRadius;

      // Soft nebula glow behind each personal Tag Constellation
      const [r, g, b] = window.SpecialEffectsEngine.hexToRgb(tag.color || '#38bdf8');
      const neb = ctx.createRadialGradient(cx, cy, 4, cx, cy, 110);
      neb.addColorStop(0, `rgba(${r},${g},${b},0.18)`);
      neb.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = neb;
      ctx.beginPath(); ctx.arc(cx, cy, 110, 0, Math.PI * 2); ctx.fill();

      const pts = list.map((sess, i) => {
        // Golden-angle spiral placement within the constellation cluster
        const golden = i * 2.39996;
        const dist = 12 + Math.sqrt(i + 1) * Math.min(22, 95 / Math.sqrt(list.length + 1));
        const px = Math.max(24, Math.min(w - 24, cx + Math.cos(golden + gIdx) * dist));
        const py = Math.max(24, Math.min(h - 24, cy + Math.sin(golden + gIdx) * dist * 0.82));
        const starR = Math.max(3, Math.min(8.5, 2.8 + Math.sqrt((sess.studySeconds || 60) / 600) * 1.8));
        return { x: px, y: py, r: starR, sess, tag, rgb: [r, g, b] };
      });

      // Constellation connecting lines
      if (pts.length > 1) {
        ctx.strokeStyle = `rgba(${r},${g},${b},0.38)`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();
      }

      // Draw glowing stars
      pts.forEach((pt) => {
        const halo = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, pt.r * 3.4);
        halo.addColorStop(0, '#ffffff');
        halo.addColorStop(0.35, `rgba(${r},${g},${b},0.85)`);
        halo.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r * 3.4, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r * 0.65, 0, Math.PI * 2); ctx.fill();
        starNodes.push(pt);
      });

      // Constellation label
      ctx.fillStyle = `rgba(248, 250, 252, 0.86)`;
      ctx.font = '700 11.5px Inter, Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${tag.emoji || '✦'} ${tag.name} (${list.length})`, cx, Math.max(18, cy - 68));
    });

    canvas._starNodes = starNodes;

    if (!canvas._boundHover && typeof onHoverStar === 'function') {
      canvas._boundHover = true;
      canvas.addEventListener('mousemove', (e) => {
        const r = canvas.getBoundingClientRect();
        const mx = e.clientX - r.left;
        const my = e.clientY - r.top;
        const hit = (canvas._starNodes || []).find((n) => Math.hypot(n.x - mx, n.y - my) <= n.r + 7);
        canvas.style.cursor = hit ? 'pointer' : 'default';
        onHoverStar(hit || null, e.clientX, e.clientY);
      });
      canvas.addEventListener('mouseleave', () => onHoverStar(null));
    }
  }

  window.AstralEngine = {
    REACTOR_CORES,
    getCoreById,
    renderCoreSvg,
    getRankInfo,
    computeTrophies,
    drawConstellationMap
  };
})();
