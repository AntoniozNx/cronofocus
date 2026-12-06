'use strict';

(function () {
  const RO_DAYS = ['Duminică', 'Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă'];
  const RO_MONTHS = [
    'Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie',
    'Iulie', 'August', 'Septembrie', 'Octombrie', 'Noiembrie', 'Decembrie'
  ];

  const RING_CIRC = 2 * Math.PI * 124;

  const CHANNELS_META = [
    { id: 'rain', emoji: '🌧️', name: 'Ploaie', sub: 'Ploaie relaxantă pe geam' },
    { id: 'thunder', emoji: '⛈️', name: 'Furtună', sub: 'Tunete ușoare în depărtare' },
    { id: 'focus', emoji: '🧠', name: 'Concentrare', sub: 'Unde binaurale de focus' },
    { id: 'ambient', emoji: '✨', name: 'Ambient Flow', sub: 'Acorduri calme de studiu' },
    { id: 'fireplace', emoji: '🔥', name: 'Șemineu', sub: 'Lemne calde trosnind' },
    { id: 'brown', emoji: '🟤', name: 'Zgomot Maro', sub: 'Focus profund anti-distragere' },
    { id: 'forest', emoji: '🌲', name: 'Pădure & Vânt', sub: 'Adiere lină prin frunze' },
    { id: 'ocean', emoji: '🌊', name: 'Valuri Ocean', sub: 'Valuri ritmice relaxante' }
  ];

  const SOUND_PRESETS = {
    'rain-focus': { rain: 0.65, focus: 0.35, brown: 0.20 },
    'storm-night': { rain: 0.55, thunder: 0.65, fireplace: 0.40 },
    'deep-focus': { focus: 0.45, brown: 0.50, ambient: 0.28 },
    'cozy-cabin': { fireplace: 0.72, rain: 0.35, ambient: 0.25 },
    'ocean-flow': { ocean: 0.65, forest: 0.25, ambient: 0.22 },
    'silence': {}
  };

  const COLOR_PALETTES = [
    { id: 'nebula', name: 'Nebulă', a1: '#6366f1', a2: '#06b6d4', a3: '#a855f7' },
    { id: 'emerald', name: 'Pădure', a1: '#10b981', a2: '#14b8a6', a3: '#38bdf8' },
    { id: 'sunset', name: 'Amurg', a1: '#f43f5e', a2: '#f97316', a3: '#eab308' },
    { id: 'amethyst', name: 'Ametist', a1: '#a855f7', a2: '#ec4899', a3: '#6366f1' },
    { id: 'sakura', name: 'Sakura', a1: '#f472b6', a2: '#fb7185', a3: '#c084fc' },
    { id: 'ocean', name: 'Ocean', a1: '#0284c7', a2: '#22d3ee', a3: '#3b82f6' }
  ];

  const BUILTIN_WALLPAPERS = [
    { id: 'midnight', name: 'Obsidian', css: 'radial-gradient(circle at 20% 15%, #111936 0%, #070a15 58%, #04060d 100%)' },
    { id: 'aurora-hills', name: 'Auroră', css: 'radial-gradient(ellipse at 25% 15%, #1e1b4b 0%, transparent 55%), radial-gradient(ellipse at 80% 20%, #0f766e 0%, transparent 50%), linear-gradient(180deg, #060918 0%, #0f172a 65%, #020617 100%)' },
    { id: 'tokyo-rain', name: 'Tokyo Neon', css: 'radial-gradient(circle at 75% 20%, rgba(236,72,153,0.42), transparent 45%), radial-gradient(circle at 20% 80%, rgba(6,182,212,0.38), transparent 50%), linear-gradient(160deg, #09061a 0%, #1a1033 50%, #071224 100%)' },
    { id: 'forest-mist', name: 'Pădure Ceață', css: 'radial-gradient(circle at 50% 15%, rgba(16,185,129,0.34), transparent 52%), linear-gradient(180deg, #051614 0%, #0c2924 55%, #040d0c 100%)' },
    { id: 'cozy-amber', name: 'Bibliotecă', css: 'radial-gradient(circle at 30% 25%, rgba(245,158,11,0.3), transparent 50%), radial-gradient(circle at 75% 75%, rgba(180,83,9,0.28), transparent 55%), linear-gradient(155deg, #160e09 0%, #24160d 55%, #0c0805 100%)' },
    { id: 'sakura-dusk', name: 'Sakura', css: 'radial-gradient(circle at 70% 18%, rgba(244,114,182,0.36), transparent 50%), radial-gradient(circle at 22% 75%, rgba(139,92,246,0.32), transparent 55%), linear-gradient(170deg, #160c1f 0%, #251332 55%, #0a0814 100%)' },
    { id: 'deep-cosmos', name: 'Cosmos', css: 'radial-gradient(circle at 50% 40%, rgba(99,102,241,0.32), transparent 55%), radial-gradient(circle at 15% 20%, rgba(168,85,247,0.28), transparent 40%), linear-gradient(180deg, #03040c 0%, #090c1f 100%)' },
    { id: 'ocean-sunset', name: 'Apus Marin', css: 'radial-gradient(circle at 50% 25%, rgba(249,115,22,0.35), transparent 48%), radial-gradient(circle at 50% 85%, rgba(14,116,144,0.45), transparent 55%), linear-gradient(180deg, #1a0f1f 0%, #101b33 65%, #050c17 100%)' }
  ];

  const DEFAULT_SPOTIFY_PLAYLISTS = [
    { name: '🎧 Lo-Fi Beats', uri: 'playlist/37i9dQZF1DWWQRwui0ExPn' },
    { name: '🧠 Deep Focus', uri: 'playlist/37i9dQZF1DWZeKCadgRdKQ' },
    { name: '🎹 Peaceful Piano', uri: 'playlist/37i9dQZF1DX4sWSpwq3LiO' },
    { name: '🌧️ Rainy Study', uri: 'playlist/37i9dQZF1DX8Uebhn9wzrS' },
    { name: '🎻 Classical Study', uri: 'playlist/37i9dQZF1DX8NTLI2TtZa6' }
  ];

  const FOCUS_QUOTES = [
    '„Consistența mică zilnică bate orice efort haotic de o singură zi.”',
    '„Nu trebuie să fii perfect — trebuie doar să pornești cronometrul.”',
    '„Fiecare minut de concentrare plantează o sămânță pentru viitorul tău.”',
    '„Fluxul profund apare după primele 10 minute. Rămâi prezent.”',
    '„Progresul tăcut de azi devine rezultatul vizibil de mâine.”',
    '„Un singur pas concentrat acum valorează cât o mie de planuri amânate.”'
  ];

  const DEFAULT_TAGS = [
    { id: 'tag-study', name: 'Studiu general', emoji: '📚', color: '#6366f1' },
    { id: 'tag-code', name: 'Programare', emoji: '💻', color: '#06b6d4' },
    { id: 'tag-exam', name: 'Examene', emoji: '📝', color: '#f43f5e' },
    { id: 'tag-read', name: 'Lectură', emoji: '📖', color: '#10b981' },
    { id: 'tag-project', name: 'Proiecte', emoji: '🚀', color: '#f59e0b' }
  ];

  const DEFAULT_SETTINGS = {
    mode: 'flow', // 'flow' | 'pomodoro'
    pomoFocusMin: 25,
    pomoShortMin: 5,
    pomoLongMin: 15,
    pomoCycles: 4,
    pomoAutoBreak: false,
    strictMode: false,

    activeTagId: 'none',
    activeSpeciesId: 'oak',

    dailyGoalMin: 120,
    wallpaperId: 'aurora-hills',
    customWallpaperUrl: '',
    wpBlur: 0,
    wpDim: 42,
    glassOpacity: 60,

    paletteId: 'nebula',
    accent1: '#6366f1',
    accent2: '#06b6d4',
    accent3: '#a855f7',
    fontStyle: 'modern',
    ringStyle: 'neon',
    showTreeInTimer: true,
    showQuotes: true,

    fxMode: 'aurora',
    fxRainOverlay: false,
    fxIntensity: 'medium',
    fxCelebrations: true,

    masterVolume: 0.75,
    binauralMode: 'gamma',
    audioDuckOnPause: true,
    sfxEnabled: true,
    channels: {},

    spotifyCurrentUri: 'playlist/37i9dQZF1DWWQRwui0ExPn',
    spotifySaved: [],
    spotifyClientId: ''
  };

  // =========================================================================
  // HELPERS
  // =========================================================================
  function pad2(n) { return String(n).padStart(2, '0'); }
  function toDateKey(d = new Date()) {
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }
  function parseDateKey(k) {
    const [y, m, d] = String(k).split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  }
  function shiftDateKey(k, delta) {
    const dt = parseDateKey(k);
    dt.setDate(dt.getDate() + delta);
    return toDateKey(dt);
  }
  function formatShortRoDate(k) {
    const today = toDateKey();
    const yest = shiftDateKey(today, -1);
    const dt = parseDateKey(k);
    const s = `${dt.getDate()} ${RO_MONTHS[dt.getMonth()]}`;
    if (k === today) return `Azi, ${s}`;
    if (k === yest) return `Ieri, ${s}`;
    return `${RO_DAYS[dt.getDay()]}, ${s}`;
  }
  function formatHMS(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${pad2(Math.floor(s / 3600))}:${pad2(Math.floor((s % 3600) / 60))}:${pad2(s % 60)}`;
  }
  function formatMS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    if (h > 0) return `${h}:${pad2(m)}:${pad2(s % 60)}`;
    return `${pad2(m)}:${pad2(s % 60)}`;
  }
  function formatHuman(sec) {
    const s = Math.max(0, Math.round(sec || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    if (h > 0) return `${h}h ${pad2(m)}m`;
    if (m > 0) return r > 0 ? `${m}m ${pad2(r)}s` : `${m}m`;
    return `${r}s`;
  }
  function formatClock(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '--:--';
    return d.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit', hour12: false });
  }
  function esc(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function shiftHexHue(hex, deg) {
    // Simple complementary/shifted color generator for custom accent color picker
    const [r, g, b] = window.SpecialEffectsEngine.hexToRgb(hex);
    const rr = r / 255, gg = g / 255, bb = b / 255;
    const max = Math.max(rr, gg, bb), min = Math.min(rr, gg, bb);
    let h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === rr) h = ((gg - bb) / d + (gg < bb ? 6 : 0)) / 6;
      else if (max === gg) h = ((bb - rr) / d + 2) / 6;
      else h = ((rr - gg) / d + 4) / 6;
    }
    h = (h + deg / 360 + 1) % 1;
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const nr = Math.round(hue2rgb(p, q, h + 1 / 3) * 255);
    const ng = Math.round(hue2rgb(p, q, h) * 255);
    const nb = Math.round(hue2rgb(p, q, h - 1 / 3) * 255);
    return `#${nr.toString(16).padStart(2, '0')}${ng.toString(16).padStart(2, '0')}${nb.toString(16).padStart(2, '0')}`;
  }

  function parseSpotifyUri(input) {
    const str = String(input || '').trim();
    if (!str) return null;
    // Matches https://open.spotify.com/playlist/ID?... or album/ID or track/ID or episode/ID or spotify:playlist:ID
    const urlMatch = str.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(playlist|album|track|episode|show)\/([a-zA-Z0-9]+)/i);
    if (urlMatch) return `${urlMatch[1].toLowerCase()}/${urlMatch[2]}`;
    const uriMatch = str.match(/spotify:(playlist|album|track|episode|show):([a-zA-Z0-9]+)/i);
    if (uriMatch) return `${uriMatch[1].toLowerCase()}/${uriMatch[2]}`;
    const rawMatch = str.match(/^(playlist|album|track|episode|show)\/([a-zA-Z0-9]+)$/i);
    if (rawMatch) return `${rawMatch[1].toLowerCase()}/${rawMatch[2]}`;
    return null;
  }

  // =========================================================================
  // STATE
  // =========================================================================
  const state = {
    todayKey: toDateKey(),
    selectedDateKey: toDateKey(),
    activeView: 'study',
    forestRange: 'day',
    transcriptPeriod: 'day',

    sessions: [],
    tags: [...DEFAULT_TAGS],
    tasks: [],
    coins: 0,
    unlockedSpecies: ['oak', 'sakura', 'pine'],
    settings: { ...DEFAULT_SETTINGS },
    customWallpaperBlob: null,

    // Auth
    user: null,
    isRegisterMode: false,

    // Timer Engine
    timerStatus: 'idle', // 'idle' | 'running' | 'paused'
    pomoPhase: 'focus', // 'focus' | 'short' | 'long'
    pomoCycle: 1,
    sessionDateKey: null,
    sessionStartIso: null,
    accumulatedStudyMs: 0,
    runSegmentStartMs: null,
    accumulatedPauseMs: 0,
    pauseSegmentStartMs: null,
    pauseCount: 0,
    lastMilestoneBlock: 0,
    lastTreeStageRendered: -99,

    zenMode: false
  };

  let audio = null;
  let fx = null;
  let metaSaveDebounce = null;

  // =========================================================================
  // LOCAL + CLOUD PERSISTENCE
  // =========================================================================
  function loadLocalData() {
    try {
      const s = JSON.parse(localStorage.getItem('cf_sessions') || '[]');
      if (Array.isArray(s)) state.sessions = s;
    } catch (_) {}

    try {
      const meta = JSON.parse(localStorage.getItem('cf_meta') || 'null');
      if (meta && typeof meta === 'object') {
        if (Array.isArray(meta.tags)) state.tags = meta.tags;
        if (Array.isArray(meta.tasks)) state.tasks = meta.tasks;
        if (typeof meta.coins === 'number') state.coins = meta.coins;
        if (Array.isArray(meta.unlockedSpecies)) state.unlockedSpecies = meta.unlockedSpecies;
        if (meta.settings) {
          state.settings = {
            ...DEFAULT_SETTINGS,
            ...meta.settings,
            channels: { ...(meta.settings.channels || {}) }
          };
        }
      }
    } catch (_) {}
  }

  function saveLocalSessions() {
    try { localStorage.setItem('cf_sessions', JSON.stringify(state.sessions)); } catch (_) {}
  }

  function buildMetaSnapshot() {
    return {
      tags: state.tags,
      tasks: state.tasks,
      coins: state.coins,
      unlockedSpecies: state.unlockedSpecies,
      settings: state.settings,
      updatedAt: Date.now()
    };
  }

  function saveMeta() {
    const meta = buildMetaSnapshot();
    try { localStorage.setItem('cf_meta', JSON.stringify(meta)); } catch (_) {}
    clearTimeout(metaSaveDebounce);
    metaSaveDebounce = setTimeout(() => {
      if (window.CloudSync && window.CloudSync.user) {
        window.CloudSync.saveMeta(meta).catch(() => {});
      }
    }, 350);
  }

  // =========================================================================
  // TOASTS
  // =========================================================================
  function showToast(msg, type = 'info', duration = 3800) {
    const container = document.getElementById('toast-container');
    const div = document.createElement('div');
    div.className = `toast ${type}`;
    div.textContent = msg;
    container.appendChild(div);
    setTimeout(() => {
      div.style.opacity = '0';
      div.style.transform = 'translateY(8px)';
      div.style.transition = 'all 0.22s ease';
      setTimeout(() => div.remove(), 240);
    }, duration);
  }

  // =========================================================================
  // STATS & STREAKS COMPUTATION
  // =========================================================================
  function computeStreaks() {
    const activeDates = new Set(state.sessions.filter((s) => !s.withered && (s.studySeconds || 0) > 0).map((s) => s.date));
    if (!activeDates.size) return { current: 0, best: 0 };

    // Current streak (includes today or yesterday)
    let current = 0;
    let cursor = state.todayKey;
    if (!activeDates.has(cursor)) cursor = shiftDateKey(cursor, -1);
    while (activeDates.has(cursor)) {
      current++;
      cursor = shiftDateKey(cursor, -1);
    }

    // Best streak
    const sorted = Array.from(activeDates).sort();
    let best = 1, run = 1;
    for (let i = 1; i < sorted.length; i++) {
      if (shiftDateKey(sorted[i - 1], 1) === sorted[i]) {
        run++;
        if (run > best) best = run;
      } else {
        run = 1;
      }
    }
    return { current, best: Math.max(best, current) };
  }

  function getTagById(id) {
    return state.tags.find((t) => t.id === id) || null;
  }

  // =========================================================================
  // TIMER ENGINE (DUAL: ANTI-POMODORO FLOW + POMODORO)
  // =========================================================================
  function getPomoTargetMs() {
    if (state.pomoPhase === 'short') return (state.settings.pomoShortMin || 5) * 60000;
    if (state.pomoPhase === 'long') return (state.settings.pomoLongMin || 15) * 60000;
    return (state.settings.pomoFocusMin || 25) * 60000;
  }

  function getCurrentElapsedMs() {
    if (state.timerStatus === 'running' && state.runSegmentStartMs != null) {
      return state.accumulatedStudyMs + (Date.now() - state.runSegmentStartMs);
    }
    return state.accumulatedStudyMs;
  }

  function getCurrentPauseMs() {
    if (state.timerStatus === 'paused' && state.pauseSegmentStartMs != null) {
      return Date.now() - state.pauseSegmentStartMs;
    }
    return 0;
  }

  function getTotalSessionPauseMs() {
    return state.accumulatedPauseMs + getCurrentPauseMs();
  }

  function getRingCenter() {
    const r = document.querySelector('.ring-wrap').getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function startTimer() {
    if (state.timerStatus !== 'idle') return;
    state.todayKey = toDateKey();
    state.selectedDateKey = state.todayKey;
    state.timerStatus = 'running';
    state.sessionDateKey = state.todayKey;
    state.sessionStartIso = new Date().toISOString();
    state.accumulatedStudyMs = 0;
    state.runSegmentStartMs = Date.now();
    state.accumulatedPauseMs = 0;
    state.pauseSegmentStartMs = null;
    state.pauseCount = 0;
    state.lastMilestoneBlock = 0;
    state.lastTreeStageRendered = -99;

    const isBreak = state.settings.mode === 'pomodoro' && state.pomoPhase !== 'focus';
    if (audio) { audio.setDucked(false); audio.playSfx('start'); }
    if (fx) {
      fx.setConfig({ timerState: isBreak ? 'break' : 'running' });
      const c = getRingCenter();
      fx.triggerShockwave(c.x, c.y);
    }
    renderStudyUi();
  }

  function pauseTimer() {
    if (state.timerStatus !== 'running') return;
    const now = Date.now();
    state.accumulatedStudyMs += now - state.runSegmentStartMs;
    state.runSegmentStartMs = null;
    state.timerStatus = 'paused';
    state.pauseSegmentStartMs = now;
    state.pauseCount += 1;

    if (audio) {
      if (state.settings.audioDuckOnPause) audio.setDucked(true);
      audio.playSfx('pause');
    }
    if (fx) fx.setConfig({ timerState: 'paused' });
    renderStudyUi();
  }

  function resumeTimer() {
    if (state.timerStatus !== 'paused') return;
    const now = Date.now();
    if (state.pauseSegmentStartMs != null) state.accumulatedPauseMs += now - state.pauseSegmentStartMs;
    state.pauseSegmentStartMs = null;
    state.runSegmentStartMs = now;
    state.timerStatus = 'running';

    const isBreak = state.settings.mode === 'pomodoro' && state.pomoPhase !== 'focus';
    if (audio) { audio.setDucked(false); audio.playSfx('start'); }
    if (fx) {
      fx.setConfig({ timerState: isBreak ? 'break' : 'running' });
      const c = getRingCenter();
      fx.triggerShockwave(c.x, c.y);
    }
    renderStudyUi();
  }

  async function completeSession({ withered = false, fromPomoAuto = false } = {}) {
    if (state.timerStatus === 'idle') return;

    const isPomo = state.settings.mode === 'pomodoro';
    const isBreak = isPomo && state.pomoPhase !== 'focus';

    if (isBreak) {
      resetTimerState();
      state.pomoPhase = 'focus';
      if (audio) audio.playSfx('break-done');
      showToast('Pauza s-a terminat! Pregătit pentru următorul Focus.', 'success');
      renderStudyUi();
      return;
    }

    const studyMs = getCurrentElapsedMs();
    const pauseMs = getTotalSessionPauseMs();
    const studySeconds = Math.max(1, Math.round(studyMs / 1000));
    const pauseSeconds = Math.round(pauseMs / 1000);

    const session = {
      id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: state.sessionDateKey || toDateKey(),
      startTime: state.sessionStartIso || new Date(Date.now() - studyMs).toISOString(),
      endTime: new Date().toISOString(),
      studySeconds,
      pauseSeconds,
      pauseCount: state.pauseCount,
      mode: isPomo ? 'pomodoro' : 'flow',
      tagId: state.settings.activeTagId || 'none',
      speciesId: state.settings.activeSpeciesId || 'oak',
      withered: Boolean(withered)
    };

    resetTimerState();

    // Award coins & save
    let earnedCoins = 0;
    if (!withered) {
      const mins = Math.max(1, Math.floor(studySeconds / 60));
      earnedCoins = mins * 2 + (mins >= 25 ? 10 : 0) + (mins >= 60 ? 25 : 0);
      state.coins += earnedCoins;
    }

    state.sessions.push(session);
    saveLocalSessions();
    saveMeta();
    if (window.CloudSync && window.CloudSync.user) {
      window.CloudSync.saveSession(session).catch(() => {});
    }

    if (withered) {
      if (audio) audio.playSfx('wither');
      showToast('🥀 Ai abandonat în Mod Strict — copacul s-a ofilit.', 'error');
    } else {
      if (audio) { audio.setDucked(false); audio.playSfx(fromPomoAuto ? 'pomodoro-done' : 'complete'); }
      if (fx) {
        const c = getRingCenter();
        fx.triggerBurst(c.x, c.y, 75);
      }
      const sp = window.ForestTrees.getSpeciesById(session.speciesId);
      showToast(`${sp.emoji} Sesiune salvată (${formatHuman(studySeconds)}) · +${earnedCoins} 🪙!`, 'success', 4500);
    }

    // Advance Pomodoro cycle if finished cleanly
    if (isPomo && !withered && fromPomoAuto) {
      if (state.pomoCycle >= (state.settings.pomoCycles || 4)) {
        state.pomoPhase = 'long';
        state.pomoCycle = 1;
      } else {
        state.pomoPhase = 'short';
        state.pomoCycle += 1;
      }
      if (state.settings.pomoAutoBreak) {
        setTimeout(() => startTimer(), 900);
      }
    }

    renderAll();
  }

  function discardCurrentSession() {
    if (state.timerStatus === 'idle') return;
    const isPomoFocus = state.settings.mode === 'pomodoro' && state.pomoPhase === 'focus';
    if (isPomoFocus && state.settings.strictMode && getCurrentElapsedMs() >= 10000) {
      completeSession({ withered: true });
      return;
    }
    resetTimerState();
    if (audio) audio.setDucked(false);
    showToast('Sesiunea a fost anulată.', 'info');
    renderStudyUi();
  }

  function resetTimerState() {
    state.timerStatus = 'idle';
    state.sessionDateKey = null;
    state.sessionStartIso = null;
    state.accumulatedStudyMs = 0;
    state.runSegmentStartMs = null;
    state.accumulatedPauseMs = 0;
    state.pauseSegmentStartMs = null;
    state.pauseCount = 0;
    state.lastMilestoneBlock = 0;
    state.lastTreeStageRendered = -99;
    if (fx) fx.setConfig({ timerState: 'idle' });
  }

  // =========================================================================
  // LIVE TICK (200ms)
  // =========================================================================
  function tickTimer() {
    const nowKey = toDateKey();
    if (nowKey !== state.todayKey) {
      const wasToday = state.selectedDateKey === state.todayKey;
      state.todayKey = nowKey;
      if (wasToday) state.selectedDateKey = nowKey;
      renderSessionsList();
    }

    const isPomo = state.settings.mode === 'pomodoro';
    const isBreak = isPomo && state.pomoPhase !== 'focus';
    const elapsedMs = getCurrentElapsedMs();
    const elapsedSec = elapsedMs / 1000;

    let displaySec = elapsedSec;
    let ringFrac = 0;
    let treeStage = 0;

    if (isPomo) {
      const targetMs = getPomoTargetMs();
      const remMs = Math.max(0, targetMs - elapsedMs);
      displaySec = state.timerStatus === 'idle' ? targetMs / 1000 : Math.ceil(remMs / 1000);
      ringFrac = state.timerStatus === 'idle' ? 0 : Math.min(1, elapsedMs / targetMs);
      treeStage = state.timerStatus === 'idle' ? 4 : Math.min(4, Math.floor(ringFrac * 4.2));

      if (state.timerStatus === 'running' && remMs <= 0) {
        completeSession({ withered: false, fromPomoAuto: true });
        return;
      }
    } else {
      displaySec = elapsedSec;
      ringFrac = state.timerStatus === 'idle' ? 0 : (elapsedSec % 60) / 60;
      if (state.timerStatus === 'idle') treeStage = 4;
      else if (elapsedSec < 120) treeStage = 0;
      else if (elapsedSec < 480) treeStage = 1;
      else if (elapsedSec < 1200) treeStage = 2;
      else if (elapsedSec < 2400) treeStage = 3;
      else treeStage = 4;

      if (state.timerStatus === 'running') {
        const block = Math.floor(elapsedSec / 1800);
        if (block > state.lastMilestoneBlock && block >= 1) {
          state.lastMilestoneBlock = block;
          if (audio) audio.playSfx('milestone');
          if (fx) { const c = getRingCenter(); fx.triggerBurst(c.x, c.y, 48); }
          showToast(`🔥 Super! Ai atins ${block * 30} minute în această sesiune!`, 'success', 4500);
        }
      }
    }

    document.getElementById('timer-display').textContent = isPomo ? formatMS(displaySec) : formatHMS(displaySec);
    document.getElementById('ring-progress').style.strokeDashoffset = (RING_CIRC * (1 - ringFrac)).toFixed(2);

    if (state.timerStatus === 'paused') {
      document.getElementById('pause-live-time').textContent = formatMS(getCurrentPauseMs() / 1000);
    }

    // Update live growing tree only when stage changes
    const renderStageKey = `${state.settings.activeSpeciesId}_${treeStage}`;
    if (renderStageKey !== state.lastTreeStageRendered) {
      state.lastTreeStageRendered = renderStageKey;
      const box = document.getElementById('live-tree-box');
      box.innerHTML = window.ForestTrees.renderTreeSvg(state.settings.activeSpeciesId || 'oak', treeStage, 74);
    }

    // Live Today Total & Goal Bar
    const savedTodaySec = state.sessions
      .filter((s) => !s.withered && s.date === state.todayKey)
      .reduce((a, s) => a + (s.studySeconds || 0), 0);
    const liveAdd = (!isBreak && state.timerStatus !== 'idle' && state.sessionDateKey === state.todayKey)
      ? Math.floor(elapsedSec) : 0;
    const totalToday = savedTodaySec + liveAdd;
    const hms = formatHMS(totalToday);
    document.getElementById('kpi-today-total').textContent = hms;
    document.getElementById('zen-total-label').textContent = `Azi: ${hms}`;

    const goalSec = (state.settings.dailyGoalMin || 120) * 60;
    const pct = Math.min(100, Math.round((totalToday / goalSec) * 100));
    document.getElementById('goal-fill').style.width = `${pct}%`;

    if (state.timerStatus === 'running') {
      document.title = `${isPomo ? formatMS(displaySec) : formatHMS(displaySec)} · CronoFocus`;
    } else {
      document.title = 'CronoFocus — Studiu, Pădure, Spotify & Transcript';
    }
  }

  // =========================================================================
  // RENDERING ALL VIEWS
  // =========================================================================
  function renderHeaderGamify() {
    const valid = state.sessions.filter((s) => !s.withered);
    const totalSec = valid.reduce((a, s) => a + (s.studySeconds || 0), 0);
    const lvl = window.ForestTrees.getStudyLevelInfo(totalSec);
    const streaks = computeStreaks();

    document.getElementById('hdr-coins').textContent = String(state.coins);
    document.getElementById('hdr-streak').textContent = String(streaks.current);
    document.getElementById('hdr-level').textContent = String(lvl.level);
  }

  function renderStudyUi() {
    const isPomo = state.settings.mode === 'pomodoro';
    const isBreak = isPomo && state.pomoPhase !== 'focus';

    document.querySelectorAll('.mode-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === state.settings.mode));
    document.getElementById('pomo-bar').classList.toggle('hidden', !isPomo);
    document.getElementById('strict-wrap').classList.toggle('hidden', !isPomo);

    document.getElementById('pomo-lbl-focus').textContent = state.settings.pomoFocusMin;
    document.getElementById('pomo-lbl-short').textContent = state.settings.pomoShortMin;
    document.getElementById('pomo-lbl-long').textContent = state.settings.pomoLongMin;
    document.getElementById('pomo-cycle-badge').textContent = `Ciclu ${state.pomoCycle}/${state.settings.pomoCycles}`;
    document.querySelectorAll('.pomo-phase-btn').forEach((b) => b.classList.toggle('active', b.dataset.pomoPhase === state.pomoPhase));
    document.getElementById('chk-strict-mode').checked = Boolean(state.settings.strictMode);

    // Active Tag & Tree Pickers
    const activeTag = getTagById(state.settings.activeTagId);
    document.getElementById('active-tag-dot').style.background = activeTag ? activeTag.color : '#64748b';
    const tagTxt = activeTag ? `${activeTag.emoji} ${activeTag.name}` : '📌 Fără tag';
    document.getElementById('active-tag-label').textContent = tagTxt;
    document.getElementById('zen-tag-label').textContent = tagTxt;

    const sp = window.ForestTrees.getSpeciesById(state.settings.activeSpeciesId);
    document.getElementById('active-tree-emoji').textContent = sp.emoji;
    document.getElementById('active-tree-label').textContent = sp.name;

    // Timer stage & buttons
    const stage = document.getElementById('timer-stage');
    stage.dataset.state = (state.timerStatus === 'running' && isBreak) ? 'break' : state.timerStatus;

    document.getElementById('btn-start').classList.toggle('hidden', state.timerStatus !== 'idle');
    document.getElementById('btn-pause').classList.toggle('hidden', state.timerStatus !== 'running');
    document.getElementById('btn-resume').classList.toggle('hidden', state.timerStatus !== 'paused');
    document.getElementById('btn-finish').classList.toggle('hidden', state.timerStatus === 'idle');
    document.getElementById('btn-discard').classList.toggle('hidden', state.timerStatus === 'idle');
    document.getElementById('pause-pill').classList.toggle('hidden', state.timerStatus !== 'paused');

    document.getElementById('btn-start-txt').textContent = isBreak ? 'Începe pauza' : (isPomo ? 'Începe Pomodoro' : 'Începe sesiunea');
    document.getElementById('btn-finish-txt').textContent = isBreak ? 'Sari pauza' : 'Finalizează';

    const statusText = document.getElementById('status-text');
    const subText = document.getElementById('timer-sub');
    if (state.timerStatus === 'idle') {
      statusText.textContent = isBreak ? 'PAUZĂ POMODORO' : 'PREGĂTIT';
      subText.textContent = isPomo ? `Interval ${isBreak ? 'pauză' : 'focus'} · ${Math.round(getPomoTargetMs() / 60000)} min` : 'Cronometru progresiv · fără limită';
    } else if (state.timerStatus === 'running') {
      statusText.textContent = isBreak ? 'RELAXARE' : 'ÎNVĂȚAT ACTIV';
      subText.textContent = isBreak ? 'Ia o gură de aer și odihnește-ți ochii' : `Început la ${formatClock(state.sessionStartIso)} · ${sp.name}`;
    } else {
      statusText.textContent = 'ÎN PAUZĂ';
      subText.textContent = 'Timpul de studiu este înghețat';
    }

    document.getElementById('live-tree-box').classList.toggle('hidden-tree', !state.settings.showTreeInTimer);
    document.getElementById('focus-quote').classList.toggle('hidden', !state.settings.showQuotes);

    tickTimer();
  }

  function renderSessionsList() {
    const key = state.selectedDateKey;
    const daySessions = state.sessions
      .filter((s) => s.date === key)
      .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));

    document.getElementById('selected-date-label').textContent = formatShortRoDate(key);
    document.getElementById('selected-date-iso').textContent = key;
    document.getElementById('btn-next-day').disabled = key >= state.todayKey;
    document.getElementById('btn-jump-today').classList.toggle('hidden', key === state.todayKey);
    document.getElementById('tab-sessions-count').textContent = String(daySessions.filter((s) => !s.withered).length);

    const listEl = document.getElementById('sessions-list');
    listEl.innerHTML = '';

    if (!daySessions.length) {
      listEl.innerHTML = `
        <div class="empty-state">
          <div class="es-ic">🌱</div>
          <h3>Nicio sesiune în această zi</h3>
          <p>Pornește cronometrul sau un Pomodoro pentru a planta primul tău copac de azi!</p>
        </div>
      `;
    } else {
      daySessions.forEach((s) => {
        const tag = getTagById(s.tagId);
        const item = document.createElement('div');
        item.className = 'session-item';
        const tagHtml = tag
          ? `<span class="sess-tag-chip" style="background:${tag.color}24; border-color:${tag.color}66;">${esc(tag.emoji)} ${esc(tag.name)}</span>`
          : '';
        const modeTxt = s.mode === 'pomodoro' ? '🍅' : '∞';
        const pauseTxt = (s.pauseSeconds || 0) > 0 ? ` · pauze ${formatHuman(s.pauseSeconds)}` : '';
        item.innerHTML = `
          <div class="sess-tree-mini">${window.ForestTrees.renderTreeSvg(s.speciesId || 'oak', s.withered ? -1 : 4, 34)}</div>
          <div class="sess-info">
            <div class="sess-top-line">
              <span class="sess-dur">${s.withered ? 'Ofilit' : formatHuman(s.studySeconds)}</span>
              ${tagHtml}
            </div>
            <div class="sess-meta">${modeTxt} ${formatClock(s.startTime)} – ${formatClock(s.endTime)}${pauseTxt}</div>
          </div>
          <button class="sess-del" title="Șterge sesiunea">✕</button>
        `;
        item.querySelector('.sess-del').addEventListener('click', () => {
          state.sessions = state.sessions.filter((x) => x.id !== s.id);
          saveLocalSessions();
          if (window.CloudSync && window.CloudSync.user) {
            window.CloudSync.deleteSession(s.id).catch(() => {});
          }
          showToast('Sesiunea a fost ștearsă.', 'info');
          renderAll();
        });
        listEl.appendChild(item);
      });
    }

    const valid = daySessions.filter((s) => !s.withered);
    const total = valid.reduce((a, s) => a + (s.studySeconds || 0), 0);
    const pause = valid.reduce((a, s) => a + (s.pauseSeconds || 0), 0);
    document.getElementById('day-sum-total').textContent = formatHuman(total);
    document.getElementById('day-sum-avg').textContent = formatHuman(valid.length ? Math.round(total / valid.length) : 0);
    document.getElementById('day-sum-pause').textContent = formatHuman(pause);
  }

  function renderForestView() {
    const valid = state.sessions.filter((s) => !s.withered);
    const totalSec = valid.reduce((a, s) => a + (s.studySeconds || 0), 0);
    const lvl = window.ForestTrees.getStudyLevelInfo(totalSec);

    document.getElementById('forest-level-badge').textContent = `Nv. ${lvl.level}`;
    document.getElementById('forest-level-title').textContent = lvl.title;
    document.getElementById('forest-xp-fill').style.width = `${lvl.pct}%`;
    document.getElementById('forest-xp-txt').textContent = `${lvl.currentMin} / ${lvl.neededMin} min până la Nv. ${lvl.level + 1}`;

    document.getElementById('forest-stat-trees').textContent = String(valid.length);
    document.getElementById('forest-stat-coins').textContent = `🪙 ${state.coins}`;
    document.getElementById('forest-stat-hours').textContent = `${(totalSec / 3600).toFixed(1)}h`;

    // Filter sessions for meadow
    let startKey = state.todayKey;
    if (state.forestRange === 'week') startKey = shiftDateKey(state.todayKey, -6);
    else if (state.forestRange === 'month') startKey = shiftDateKey(state.todayKey, -29);
    else if (state.forestRange === 'year') startKey = shiftDateKey(state.todayKey, -364);
    else if (state.forestRange === 'all') startKey = '1970-01-01';

    const trees = state.sessions
      .filter((s) => s.date >= startKey && s.date <= state.todayKey)
      .slice(-80)
      .reverse();

    const meadow = document.getElementById('forest-meadow');
    meadow.innerHTML = '';
    if (!trees.length) {
      meadow.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="es-ic">🌲</div>
          <h3>Pădurea ta te așteaptă!</h3>
          <p>Finalizează o sesiune de studiu pentru a planta primul copac în această perioadă.</p>
        </div>
      `;
    } else {
      trees.forEach((s) => {
        const tag = getTagById(s.tagId);
        const card = document.createElement('div');
        card.className = 'meadow-tree-card';
        card.title = `${s.date} · ${formatClock(s.startTime)} – ${formatClock(s.endTime)}`;
        card.innerHTML = `
          ${window.ForestTrees.renderTreeSvg(s.speciesId || 'oak', s.withered ? -1 : 4, 72)}
          <strong>${s.withered ? 'Ofilit' : formatHuman(s.studySeconds)}</strong>
          <small>${tag ? esc(`${tag.emoji} ${tag.name}`) : s.date}</small>
        `;
        meadow.appendChild(card);
      });
    }

    // Species Shop
    const shop = document.getElementById('species-shop-grid');
    shop.innerHTML = '';
    window.ForestTrees.TREE_SPECIES.forEach((sp) => {
      const unlocked = state.unlockedSpecies.includes(sp.id) || sp.cost === 0;
      const selected = state.settings.activeSpeciesId === sp.id;
      const card = document.createElement('div');
      card.className = `species-card glass ${selected ? 'selected' : ''}`;
      card.innerHTML = `
        ${window.ForestTrees.renderTreeSvg(sp.id, 4, 76)}
        <h3>${sp.emoji} ${sp.name}</h3>
        <p>${sp.desc}</p>
        <button class="${unlocked ? 'btn-subtle' : 'btn-mini-accent'} full-w">
          ${selected ? '✓ Selectat' : unlocked ? 'Selectează' : `Deblochează · 🪙 ${sp.cost}`}
        </button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        if (unlocked) {
          state.settings.activeSpeciesId = sp.id;
          state.lastTreeStageRendered = -99;
          saveMeta();
          renderStudyUi();
          renderForestView();
          showToast(`${sp.emoji} ${sp.name} selectat pentru următoarea sesiune!`, 'success');
        } else if (state.coins >= sp.cost) {
          state.coins -= sp.cost;
          state.unlockedSpecies.push(sp.id);
          state.settings.activeSpeciesId = sp.id;
          state.lastTreeStageRendered = -99;
          saveMeta();
          if (audio) audio.playSfx('complete');
          if (fx) fx.triggerBurst();
          renderAll();
          showToast(`🎉 Ai deblocat ${sp.emoji} ${sp.name}!`, 'success');
        } else {
          showToast(`Mai ai nevoie de ${sp.cost - state.coins} 🪙 monede pentru ${sp.name}.`, 'error');
        }
      });
      shop.appendChild(card);
    });

    // Achievements
    const streaks = computeStreaks();
    const achs = window.ForestTrees.computeAchievements(state.sessions, state.unlockedSpecies, streaks.best);
    const achGrid = document.getElementById('achievements-grid');
    achGrid.innerHTML = achs.map((a) => `
      <div class="ach-card glass ${a.unlocked ? 'unlocked' : ''}">
        <span class="ach-icon">${a.icon}</span>
        <div>
          <strong>${a.title}</strong>
          <small>${a.desc}</small>
        </div>
      </div>
    `).join('');
  }

  function renderAnalyticsView() {
    const valid = state.sessions.filter((s) => !s.withered);
    const totalSec = valid.reduce((a, s) => a + (s.studySeconds || 0), 0);
    const byDay = {};
    const byHour = new Array(24).fill(0);
    const byTag = {};

    valid.forEach((s) => {
      byDay[s.date] = (byDay[s.date] || 0) + (s.studySeconds || 0);
      byTag[s.tagId || 'none'] = (byTag[s.tagId || 'none'] || 0) + (s.studySeconds || 0);
      const dt = new Date(s.startTime);
      if (!Number.isNaN(dt.getTime())) byHour[dt.getHours()] += (s.studySeconds || 0);
    });

    const activeDays = Object.keys(byDay).length;
    const streaks = computeStreaks();
    const peakHourVal = Math.max(...byHour);
    const peakHourIdx = peakHourVal > 0 ? byHour.indexOf(peakHourVal) : -1;

    document.getElementById('an-total').textContent = formatHuman(totalSec);
    document.getElementById('an-sessions').textContent = `${valid.length} sesiuni`;
    document.getElementById('an-streak').textContent = `${streaks.current} zile`;
    document.getElementById('an-best-streak').textContent = `Record: ${streaks.best} zile`;
    document.getElementById('an-avg').textContent = formatHuman(activeDays ? Math.round(totalSec / activeDays) : 0);
    document.getElementById('an-active-days').textContent = `${activeDays} zile active`;
    document.getElementById('an-peak-hour').textContent = peakHourIdx >= 0 ? `${pad2(peakHourIdx)}:00` : '--:--';

    // 365-day Heatmap
    const heatEl = document.getElementById('heatmap-grid');
    heatEl.innerHTML = '';
    const end = parseDateKey(state.todayKey);
    const start = new Date(end);
    start.setDate(start.getDate() - 364);
    for (let i = 0; i < 365; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const k = toDateKey(d);
      const sec = byDay[k] || 0;
      const mins = sec / 60;
      const lvl = mins <= 0 ? 0 : mins < 30 ? 1 : mins < 90 ? 2 : mins < 180 ? 3 : 4;
      const cell = document.createElement('div');
      cell.className = `hm-cell l${lvl}`;
      cell.title = `${k}: ${sec > 0 ? formatHuman(sec) : '0 min'}`;
      heatEl.appendChild(cell);
    }

    // Tag breakdown
    const tagBars = document.getElementById('an-tag-bars');
    const tagEntries = Object.entries(byTag).sort((a, b) => b[1] - a[1]);
    if (!tagEntries.length) {
      tagBars.innerHTML = '<p class="muted-note">Încă nu există date de afișat.</p>';
    } else {
      tagBars.innerHTML = tagEntries.map(([tid, sec]) => {
        const tm = getTagById(tid) || { name: 'Fără tag', emoji: '📌', color: '#64748b' };
        const pct = totalSec > 0 ? Math.round((sec / totalSec) * 100) : 0;
        return `
          <div class="an-tag-row">
            <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(tm.emoji)} ${esc(tm.name)}</span>
            <div class="an-tag-track"><div class="an-tag-fill" style="width:${Math.max(4, pct)}%; background:${tm.color}"></div></div>
            <strong style="text-align:right;font-size:11.5px;">${formatHuman(sec)}</strong>
          </div>
        `;
      }).join('');
    }

    // Last 14 days mini bar chart
    const chart14 = document.getElementById('an-14d-chart');
    chart14.innerHTML = '';
    const last14 = Array.from({ length: 14 }, (_, i) => {
      const k = shiftDateKey(state.todayKey, -(13 - i));
      return { k, sec: byDay[k] || 0 };
    });
    const max14 = Math.max(...last14.map((x) => x.sec), 1);
    last14.forEach((d) => {
      const pct = Math.round((d.sec / max14) * 100);
      const col = document.createElement('div');
      col.className = 'mb-col';
      col.title = `${d.k}: ${formatHuman(d.sec)}`;
      col.innerHTML = `
        <div class="mb-bar" style="height:${d.sec > 0 ? Math.max(6, pct) : 2}%"></div>
        <small>${d.k.slice(8)}</small>
      `;
      chart14.appendChild(col);
    });
  }

  function renderTranscriptView() {
    const sel = document.getElementById('tr-tag-filter');
    const prevVal = sel.value || 'all';
    sel.innerHTML = '<option value="all">Toate tag-urile</option><option value="none">📌 Fără tag</option>' +
      state.tags.map((t) => `<option value="${esc(t.id)}">${esc(t.emoji)} ${esc(t.name)}</option>`).join('');
    sel.value = Array.from(sel.options).some((o) => o.value === prevVal) ? prevVal : 'all';

    const doc = window.TranscriptExporter.buildTranscriptDocument({
      period: state.transcriptPeriod,
      customStart: document.getElementById('tr-start-date').value,
      customEnd: document.getElementById('tr-end-date').value,
      tagFilterId: sel.value,
      allSessions: state.sessions,
      tags: state.tags,
      userProfile: state.user
    });

    document.getElementById('tr-preview-filename').textContent = doc.fileName;
    document.getElementById('transcript-preview-box').innerHTML = doc.html;
  }

  // =========================================================================
  // WALLPAPER, THEME, FX & CUSTOMIZATION
  // =========================================================================
  function applyCustomization() {
    const s = state.settings;
    const root = document.documentElement;

    root.style.setProperty('--accent-1', s.accent1);
    root.style.setProperty('--accent-2', s.accent2);
    root.style.setProperty('--accent-3', s.accent3);
    const [r, g, b] = window.SpecialEffectsEngine.hexToRgb(s.accent1);
    root.style.setProperty('--accent-glow', `rgba(${r},${g},${b},0.42)`);
    root.style.setProperty('--accent-soft', `rgba(${r},${g},${b},0.18)`);

    root.style.setProperty('--wp-blur', `${s.wpBlur}px`);
    root.style.setProperty('--wp-dim', (s.wpDim / 100).toFixed(2));
    root.style.setProperty('--glass-alpha', (s.glassOpacity / 100).toFixed(2));

    root.setAttribute('data-font', s.fontStyle || 'modern');
    root.setAttribute('data-ring', s.ringStyle || 'neon');

    // Apply Wallpaper Layer
    const wpLayer = document.getElementById('wallpaper-layer');
    if (s.wallpaperId === 'custom-upload' && state.customWallpaperBlob) {
      wpLayer.style.backgroundImage = `url("${state.customWallpaperBlob}")`;
    } else if (s.wallpaperId === 'custom-url' && s.customWallpaperUrl) {
      wpLayer.style.backgroundImage = `url("${s.customWallpaperUrl}")`;
    } else {
      const built = BUILTIN_WALLPAPERS.find((w) => w.id === s.wallpaperId) || BUILTIN_WALLPAPERS[1];
      wpLayer.style.backgroundImage = built.css;
    }

    if (fx) {
      fx.setConfig({
        fxMode: s.fxMode,
        rainOverlay: s.fxRainOverlay,
        intensity: s.fxIntensity,
        celebrationsEnabled: s.fxCelebrations,
        accentHex: s.accent1,
        secondaryHex: s.accent2,
        tertiaryHex: s.accent3
      });
    }

    // Sync Customize View UI controls
    document.getElementById('slider-wp-blur').value = s.wpBlur;
    document.getElementById('lbl-wp-blur').textContent = `${s.wpBlur}px`;
    document.getElementById('slider-wp-dim').value = s.wpDim;
    document.getElementById('lbl-wp-dim').textContent = `${s.wpDim}%`;
    document.getElementById('slider-glass-op').value = s.glassOpacity;
    document.getElementById('lbl-glass-op').textContent = `${s.glassOpacity}%`;
    document.getElementById('input-custom-accent').value = s.accent1;
    document.getElementById('slider-daily-goal').value = s.dailyGoalMin;
    document.getElementById('lbl-daily-goal').textContent = formatHuman(s.dailyGoalMin * 60);
    document.getElementById('chk-show-tree').checked = Boolean(s.showTreeInTimer);
    document.getElementById('chk-show-quotes').checked = Boolean(s.showQuotes);
    document.getElementById('chk-rain-overlay').checked = Boolean(s.fxRainOverlay);
    document.getElementById('chk-celebrations').checked = Boolean(s.fxCelebrations);

    document.querySelectorAll('#font-style-group .seg-pill').forEach((b) => b.classList.toggle('active', b.dataset.font === s.fontStyle));
    document.querySelectorAll('#ring-style-group .seg-pill').forEach((b) => b.classList.toggle('active', b.dataset.ring === s.ringStyle));
    document.querySelectorAll('#fx-mode-grid .fx-card').forEach((b) => b.classList.toggle('active', b.dataset.fx === s.fxMode));
    document.querySelectorAll('#fx-intensity-group .seg-pill').forEach((b) => b.classList.toggle('active', b.dataset.intensity === s.fxIntensity));
    document.querySelectorAll('.wp-thumb').forEach((b) => b.classList.toggle('active', b.dataset.wp === s.wallpaperId));
    document.querySelectorAll('.pal-btn').forEach((b) => b.classList.toggle('active', b.dataset.pal === s.paletteId));
  }

  function renderCustomizeGalleries() {
    const wpGal = document.getElementById('wallpaper-gallery');
    wpGal.innerHTML = '';
    BUILTIN_WALLPAPERS.forEach((wp) => {
      const btn = document.createElement('button');
      btn.className = `wp-thumb ${state.settings.wallpaperId === wp.id ? 'active' : ''}`;
      btn.dataset.wp = wp.id;
      btn.style.backgroundImage = wp.css;
      btn.innerHTML = `<span>${wp.name}</span>`;
      btn.addEventListener('click', () => {
        state.settings.wallpaperId = wp.id;
        applyCustomization();
        saveMeta();
      });
      wpGal.appendChild(btn);
    });

    const palGrid = document.getElementById('palette-grid');
    palGrid.innerHTML = '';
    COLOR_PALETTES.forEach((p) => {
      const btn = document.createElement('button');
      btn.className = `pal-btn ${state.settings.paletteId === p.id ? 'active' : ''}`;
      btn.dataset.pal = p.id;
      btn.innerHTML = `<span class="pal-dot" style="background:linear-gradient(135deg,${p.a1},${p.a2})"></span><span>${p.name}</span>`;
      btn.addEventListener('click', () => {
        state.settings.paletteId = p.id;
        state.settings.accent1 = p.a1;
        state.settings.accent2 = p.a2;
        state.settings.accent3 = p.a3;
        applyCustomization();
        saveMeta();
      });
      palGrid.appendChild(btn);
    });

    renderTagsManager();
  }

  function renderTagsManager() {
    const list = document.getElementById('tags-manage-list');
    list.innerHTML = '';
    if (!state.tags.length) {
      list.innerHTML = '<p class="muted-note">Nu ai tag-uri create încă.</p>';
      return;
    }
    state.tags.forEach((t) => {
      const row = document.createElement('div');
      row.className = 'tag-manage-item';
      row.innerHTML = `
        <div class="tm-left">
          <span class="tag-dot-sm" style="background:${esc(t.color)}"></span>
          <span>${esc(t.emoji)} ${esc(t.name)}</span>
        </div>
        <button class="sess-del" style="opacity:0.85;" title="Șterge tag">✕</button>
      `;
      row.querySelector('button').addEventListener('click', () => {
        state.tags = state.tags.filter((x) => x.id !== t.id);
        if (state.settings.activeTagId === t.id) state.settings.activeTagId = 'none';
        saveMeta();
        renderAll();
      });
      list.appendChild(row);
    });
  }

  // =========================================================================
  // SPOTIFY PLAYER & OAUTH PKCE
  // =========================================================================
  function renderSpotifyPanel() {
    const chips = document.getElementById('spotify-presets');
    const allPl = [...DEFAULT_SPOTIFY_PLAYLISTS, ...(state.settings.spotifySaved || [])];
    chips.innerHTML = '';
    allPl.forEach((pl) => {
      const b = document.createElement('button');
      b.className = `sp-chip ${state.settings.spotifyCurrentUri === pl.uri ? 'active' : ''}`;
      b.textContent = pl.name;
      b.addEventListener('click', () => {
        state.settings.spotifyCurrentUri = pl.uri;
        saveMeta();
        renderSpotifyPanel();
      });
      chips.appendChild(b);
    });

    const wrap = document.getElementById('spotify-embed-wrap');
    const uri = state.settings.spotifyCurrentUri || DEFAULT_SPOTIFY_PLAYLISTS[0].uri;
    const expectedSrc = `https://open.spotify.com/embed/${uri}?utm_source=generator&theme=0`;
    const existing = wrap.querySelector('iframe');
    if (!existing || existing.src !== expectedSrc) {
      wrap.innerHTML = `<iframe src="${expectedSrc}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
    }
  }

  // Spotify OAuth 2.0 PKCE helper (works on GitHub Pages with zero backend!)
  async function startSpotifyPkce(clientId) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const arr = crypto.getRandomValues(new Uint8Array(64));
    const verifier = Array.from(arr, (x) => chars[x % chars.length]).join('');
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
    const challenge = btoa(String.fromCharCode(...new Uint8Array(digest)))
      .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

    const redirectUri = `${window.location.origin}${window.location.pathname}`;
    sessionStorage.setItem('sp_pkce_verifier', verifier);
    sessionStorage.setItem('sp_pkce_client', clientId);

    const params = new URLSearchParams({
      client_id: clientId,
      response_type: 'code',
      redirect_uri: redirectUri,
      code_challenge_method: 'S256',
      code_challenge: challenge,
      scope: 'playlist-read-private playlist-read-collaborative user-read-currently-playing'
    });
    window.location.href = `https://accounts.spotify.com/authorize?${params.toString()}`;
  }

  async function handleSpotifyOAuthCallback() {
    const url = new URL(window.location.href);
    const code = url.searchParams.get('code');
    const verifier = sessionStorage.getItem('sp_pkce_verifier');
    const clientId = sessionStorage.getItem('sp_pkce_client');
    if (!code || !verifier || !clientId) return;

    url.searchParams.delete('code');
    url.searchParams.delete('state');
    window.history.replaceState({}, '', url.toString());

    try {
      const redirectUri = `${window.location.origin}${window.location.pathname}`;
      const resp = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: clientId,
          grant_type: 'authorization_code',
          code,
          redirect_uri: redirectUri,
          code_verifier: verifier
        })
      });
      const data = await resp.json();
      if (data.access_token) {
        sessionStorage.setItem('sp_access_token', data.access_token);
        await fetchUserSpotifyPlaylists(data.access_token);
        showToast('🎧 Contul tău Spotify a fost conectat!', 'success');
      }
    } catch (err) {
      console.error('Spotify PKCE exchange failed:', err);
    }
  }

  async function fetchUserSpotifyPlaylists(token) {
    try {
      const r = await fetch('https://api.spotify.com/v1/me/playlists?limit=20', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!r.ok) return;
      const data = await r.json();
      const box = document.getElementById('spotify-user-playlists');
      document.getElementById('spotify-account-status').textContent = '✓ Spotify conectat (playlist-urile tale)';
      box.classList.remove('hidden');
      box.innerHTML = '';
      (data.items || []).forEach((pl) => {
        const b = document.createElement('button');
        b.className = 'sp-chip';
        b.textContent = `🎵 ${pl.name}`;
        b.addEventListener('click', () => {
          state.settings.spotifyCurrentUri = `playlist/${pl.id}`;
          saveMeta();
          renderSpotifyPanel();
        });
        box.appendChild(b);
      });
    } catch (_) {}
  }

  // =========================================================================
  // TASKS CHECKLIST
  // =========================================================================
  function renderTasks() {
    const list = document.getElementById('tasks-list');
    list.innerHTML = '';
    const done = state.tasks.filter((t) => t.done).length;
    document.getElementById('tab-tasks-count').textContent = String(state.tasks.length - done);
    document.getElementById('tasks-progress-lbl').textContent = `${done} / ${state.tasks.length} finalizate`;

    if (!state.tasks.length) {
      list.innerHTML = `
        <div class="empty-state">
          <div class="es-ic">✅</div>
          <h3>Lista e liberă</h3>
          <p>Adaugă obiective rapide pentru sesiunea de studiu de azi.</p>
        </div>
      `;
      return;
    }

    state.tasks.forEach((t) => {
      const row = document.createElement('div');
      row.className = `task-item ${t.done ? 'done' : ''}`;
      row.innerHTML = `
        <input type="checkbox" ${t.done ? 'checked' : ''} />
        <span>${esc(t.text)}</span>
        <button class="sess-del" style="opacity:0.7;">✕</button>
      `;
      row.querySelector('input').addEventListener('change', (e) => {
        t.done = e.target.checked;
        saveMeta();
        renderTasks();
      });
      row.querySelector('button').addEventListener('click', () => {
        state.tasks = state.tasks.filter((x) => x.id !== t.id);
        saveMeta();
        renderTasks();
      });
      list.appendChild(row);
    });
  }

  // =========================================================================
  // AUDIO CHANNELS UI
  // =========================================================================
  function buildAudioChannels() {
    const list = document.getElementById('channels-list');
    list.innerHTML = '';
    CHANNELS_META.forEach((ch) => {
      const row = document.createElement('div');
      row.className = 'channel-row';
      row.dataset.ch = ch.id;
      row.innerHTML = `
        <div class="ch-top">
          <button class="ch-toggle" type="button">
            <span>${ch.emoji}</span>
            <div>
              <div class="ch-name">${ch.name}</div>
              <div class="ch-sub">${ch.sub}</div>
            </div>
          </button>
          <span class="ch-pct">0%</span>
        </div>
        <input type="range" class="styled-range" min="0" max="100" value="0" />
      `;
      const slider = row.querySelector('input');
      row.querySelector('.ch-toggle').addEventListener('click', () => {
        const next = (audio.levels[ch.id] || 0) > 0.01 ? 0 : 0.6;
        if (audio.muted && next > 0) audio.setMuted(false);
        audio.setChannelVolume(ch.id, next);
        state.settings.channels = { ...audio.levels };
        saveMeta();
        renderAudioUi();
      });
      slider.addEventListener('input', () => {
        const v = Number(slider.value) / 100;
        if (audio.muted && v > 0) audio.setMuted(false);
        audio.setChannelVolume(ch.id, v);
        state.settings.channels = { ...audio.levels };
        saveMeta();
        renderAudioUi();
      });
      list.appendChild(row);
    });
  }

  function renderAudioUi() {
    const active = [];
    CHANNELS_META.forEach((ch) => {
      const pct = Math.round((audio.levels[ch.id] || 0) * 100);
      const row = document.querySelector(`.channel-row[data-ch="${ch.id}"]`);
      if (row) {
        row.classList.toggle('active', pct > 0);
        const s = row.querySelector('input');
        if (s && Number(s.value) !== pct) s.value = String(pct);
        row.querySelector('.ch-pct').textContent = `${pct}%`;
      }
      if (pct > 0) active.push(ch.name);
    });

    const playing = active.length > 0 && !audio.muted;
    document.getElementById('tab-sounds-dot').classList.toggle('hidden', !playing);
    document.getElementById('btn-quick-sound').classList.toggle('playing', playing);
    document.getElementById('btn-master-mute').textContent = audio.muted ? '🔇' : '🔊';
    document.getElementById('btn-zen-mute').textContent = audio.muted ? '🔇 Mut' : '🔊 Sunet';

    const lbl = document.getElementById('quick-sound-label');
    if (audio.muted && active.length) lbl.textContent = 'Sunet pe Mut · Click pentru a activa';
    else if (playing) lbl.textContent = `Activ: ${active.slice(0, 3).join(' + ')}`;
    else lbl.textContent = 'Sunete oprite · Click pentru Ploaie & Focus';
  }

  // =========================================================================
  // MODALS: TAG PICKER, TREE PICKER, AUTH
  // =========================================================================
  function openTagPicker() {
    const list = document.getElementById('modal-tag-list');
    list.innerHTML = '';

    const makeBtn = (id, emoji, name, color) => {
      const b = document.createElement('button');
      b.className = `picker-item ${state.settings.activeTagId === id ? 'active' : ''}`;
      b.innerHTML = `
        <span style="display:flex;align-items:center;gap:9px;">
          <span class="tag-dot-sm" style="background:${esc(color)}"></span>
          <span>${esc(emoji)} ${esc(name)}</span>
        </span>
        <span>${state.settings.activeTagId === id ? '✓' : ''}</span>
      `;
      b.addEventListener('click', () => {
        state.settings.activeTagId = id;
        saveMeta();
        renderStudyUi();
        document.getElementById('modal-tag-picker').classList.add('hidden');
      });
      list.appendChild(b);
    };

    makeBtn('none', '📌', 'Fără tag', '#64748b');
    state.tags.forEach((t) => makeBtn(t.id, t.emoji, t.name, t.color));
    document.getElementById('modal-tag-picker').classList.remove('hidden');
  }

  function openTreePicker() {
    const grid = document.getElementById('modal-tree-grid');
    grid.innerHTML = '';
    window.ForestTrees.TREE_SPECIES.forEach((sp) => {
      const unlocked = state.unlockedSpecies.includes(sp.id) || sp.cost === 0;
      const active = state.settings.activeSpeciesId === sp.id;
      const b = document.createElement('button');
      b.className = `tp-tree-btn ${active ? 'active' : ''} ${unlocked ? '' : 'locked'}`;
      b.innerHTML = `
        ${window.ForestTrees.renderTreeSvg(sp.id, 4, 62)}
        <strong>${sp.name}</strong>
        <small>${active ? '✓ Selectat' : unlocked ? 'Disponibil' : `🔒 🪙 ${sp.cost}`}</small>
      `;
      b.addEventListener('click', () => {
        if (unlocked) {
          state.settings.activeSpeciesId = sp.id;
          state.lastTreeStageRendered = -99;
          saveMeta();
          renderStudyUi();
          document.getElementById('modal-tree-picker').classList.add('hidden');
        } else {
          document.getElementById('modal-tree-picker').classList.add('hidden');
          switchView('forest');
          showToast(`Deblochează ${sp.name} din magazinul Pădurii cu ${sp.cost} monede!`, 'info');
        }
      });
      grid.appendChild(b);
    });
    document.getElementById('modal-tree-picker').classList.remove('hidden');
  }

  function renderAuthModalState() {
    const user = state.user;
    const btnLabel = document.getElementById('account-btn-label');
    document.getElementById('auth-signed-out-view').classList.toggle('hidden', Boolean(user));
    document.getElementById('auth-signed-in-view').classList.toggle('hidden', !user);

    if (user) {
      const shortName = (user.displayName || user.email || 'Cont').split(' ')[0];
      btnLabel.textContent = shortName;
      document.getElementById('profile-name').textContent = user.displayName || 'Student CronoFocus';
      document.getElementById('profile-email').textContent = user.email || '';
      const av = document.getElementById('profile-avatar');
      av.innerHTML = user.photoURL ? `<img src="${esc(user.photoURL)}" alt=""/>` : '👤';
    } else {
      btnLabel.textContent = window.CloudSync && window.CloudSync.configured ? 'Conectare Cloud' : 'Mod Local';
    }
  }

  // =========================================================================
  // VIEW SWITCHING & RENDER ALL
  // =========================================================================
  function switchView(viewId) {
    state.activeView = viewId;
    document.querySelectorAll('.view-container').forEach((v) => v.classList.toggle('active', v.id === `view-${viewId}`));
    document.querySelectorAll('.nav-btn, .mnav-btn').forEach((b) => b.classList.toggle('active', b.dataset.view === viewId));

    if (viewId === 'forest') renderForestView();
    if (viewId === 'analytics') renderAnalyticsView();
    if (viewId === 'transcript') renderTranscriptView();
    if (viewId === 'customize') { renderCustomizeGalleries(); applyCustomization(); }
  }

  function renderAll() {
    renderHeaderGamify();
    renderStudyUi();
    renderSessionsList();
    renderTasks();
    renderSpotifyPanel();
    if (audio) renderAudioUi();
    if (state.activeView === 'forest') renderForestView();
    if (state.activeView === 'analytics') renderAnalyticsView();
    if (state.activeView === 'transcript') renderTranscriptView();
    if (state.activeView === 'customize') renderTagsManager();
  }

  // =========================================================================
  // EVENT BINDINGS
  // =========================================================================
  function bindEvents() {
    // Top & Mobile Navigation
    document.querySelectorAll('.nav-btn, .mnav-btn').forEach((b) => {
      b.addEventListener('click', () => switchView(b.dataset.view));
    });

    // Zen Mode
    const toggleZen = (flag) => {
      state.zenMode = flag;
      document.body.classList.toggle('zen-mode', flag);
      if (flag && state.activeView !== 'study') switchView('study');
    };
    document.getElementById('btn-zen').addEventListener('click', () => toggleZen(!state.zenMode));
    document.getElementById('btn-exit-zen').addEventListener('click', () => toggleZen(false));

    // Close modal buttons
    document.querySelectorAll('[data-close-modal]').forEach((b) => {
      b.addEventListener('click', () => document.getElementById(b.dataset.closeModal).classList.add('hidden'));
    });
    document.querySelectorAll('.modal-backdrop').forEach((m) => {
      m.addEventListener('click', (e) => { if (e.target === m) m.classList.add('hidden'); });
    });

    // Dual Mode Switcher
    document.querySelectorAll('.mode-btn').forEach((b) => {
      b.addEventListener('click', () => {
        if (state.timerStatus !== 'idle') {
          showToast('Finalizează sau anulează sesiunea curentă înainte să schimbi modul.', 'info');
          return;
        }
        state.settings.mode = b.dataset.mode;
        state.pomoPhase = 'focus';
        saveMeta();
        renderStudyUi();
      });
    });

    // Pomodoro phases & settings
    document.querySelectorAll('.pomo-phase-btn').forEach((b) => {
      b.addEventListener('click', () => {
        if (state.timerStatus !== 'idle') return;
        state.pomoPhase = b.dataset.pomoPhase;
        renderStudyUi();
      });
    });
    document.getElementById('chk-strict-mode').addEventListener('change', (e) => {
      state.settings.strictMode = e.target.checked;
      saveMeta();
    });
    document.getElementById('btn-pomo-settings').addEventListener('click', () => {
      document.getElementById('in-pomo-focus').value = state.settings.pomoFocusMin;
      document.getElementById('in-pomo-short').value = state.settings.pomoShortMin;
      document.getElementById('in-pomo-long').value = state.settings.pomoLongMin;
      document.getElementById('in-pomo-cycles').value = state.settings.pomoCycles;
      document.getElementById('chk-pomo-autobreak').checked = Boolean(state.settings.pomoAutoBreak);
      document.getElementById('modal-pomo').classList.remove('hidden');
    });
    document.querySelectorAll('[data-pp]').forEach((b) => {
      b.addEventListener('click', () => {
        const [f, s, l] = b.dataset.pp.split(',').map(Number);
        document.getElementById('in-pomo-focus').value = f;
        document.getElementById('in-pomo-short').value = s;
        document.getElementById('in-pomo-long').value = l;
      });
    });
    document.getElementById('btn-save-pomo').addEventListener('click', () => {
      state.settings.pomoFocusMin = Math.max(1, Math.min(180, Number(document.getElementById('in-pomo-focus').value) || 25));
      state.settings.pomoShortMin = Math.max(1, Math.min(60, Number(document.getElementById('in-pomo-short').value) || 5));
      state.settings.pomoLongMin = Math.max(1, Math.min(90, Number(document.getElementById('in-pomo-long').value) || 15));
      state.settings.pomoCycles = Math.max(2, Math.min(10, Number(document.getElementById('in-pomo-cycles').value) || 4));
      state.settings.pomoAutoBreak = document.getElementById('chk-pomo-autobreak').checked;
      saveMeta();
      renderStudyUi();
      document.getElementById('modal-pomo').classList.add('hidden');
      showToast('Setările Pomodoro au fost salvate!', 'success');
    });

    // Pickers
    document.getElementById('btn-pick-tag').addEventListener('click', openTagPicker);
    document.getElementById('btn-pick-tree').addEventListener('click', openTreePicker);

    const createTagFromInputs = (emojiId, nameId, colorId, closeModal = false) => {
      const name = document.getElementById(nameId).value.trim();
      if (!name) return;
      const emoji = document.getElementById(emojiId).value.trim() || '🏷️';
      const color = document.getElementById(colorId).value || '#6366f1';
      const tag = { id: `tag-${Date.now()}`, name, emoji, color };
      state.tags.push(tag);
      state.settings.activeTagId = tag.id;
      document.getElementById(nameId).value = '';
      saveMeta();
      renderAll();
      if (closeModal) document.getElementById('modal-tag-picker').classList.add('hidden');
      showToast(`Tag creat: ${emoji} ${name}`, 'success');
    };
    document.getElementById('btn-create-tag').addEventListener('click', () => createTagFromInputs('input-tag-emoji', 'input-tag-name', 'input-tag-color'));
    document.getElementById('btn-quick-create-tag').addEventListener('click', () => createTagFromInputs('quick-tag-emoji', 'quick-tag-name', 'quick-tag-color', true));

    // Timer controls
    document.getElementById('btn-start').addEventListener('click', startTimer);
    document.getElementById('btn-pause').addEventListener('click', pauseTimer);
    document.getElementById('btn-resume').addEventListener('click', resumeTimer);
    document.getElementById('btn-finish').addEventListener('click', () => completeSession({ withered: false }));
    document.getElementById('btn-discard').addEventListener('click', discardCurrentSession);

    // Side panel tabs
    document.querySelectorAll('.tab-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const t = b.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach((x) => x.classList.toggle('active', x === b));
        document.querySelectorAll('.tab-pane').forEach((p) => p.classList.toggle('active', p.id === `pane-${t}`));
      });
    });

    // Date nav in Sessions tab
    document.getElementById('btn-prev-day').addEventListener('click', () => {
      state.selectedDateKey = shiftDateKey(state.selectedDateKey, -1);
      renderSessionsList();
    });
    document.getElementById('btn-next-day').addEventListener('click', () => {
      if (state.selectedDateKey < state.todayKey) {
        state.selectedDateKey = shiftDateKey(state.selectedDateKey, 1);
        renderSessionsList();
      }
    });
    document.getElementById('btn-jump-today').addEventListener('click', () => {
      state.selectedDateKey = state.todayKey;
      renderSessionsList();
    });
    document.getElementById('btn-quick-day-pdf').addEventListener('click', async () => {
      const btn = document.getElementById('btn-quick-day-pdf');
      btn.textContent = 'Se generează PDF...';
      try {
        await window.TranscriptExporter.downloadPdf({
          period: 'custom',
          customStart: state.selectedDateKey,
          customEnd: state.selectedDateKey,
          tagFilterId: 'all',
          allSessions: state.sessions,
          tags: state.tags,
          userProfile: state.user
        });
        if (audio) audio.playSfx('export');
        showToast(`PDF descărcat pentru ${state.selectedDateKey}!`, 'success');
      } finally {
        btn.textContent = '📄 Exportă PDF pentru această zi';
      }
    });

    // Audio controls
    const toggleMute = () => { audio.setMuted(!audio.muted); renderAudioUi(); };
    document.getElementById('btn-master-mute').addEventListener('click', toggleMute);
    document.getElementById('btn-zen-mute').addEventListener('click', toggleMute);
    document.getElementById('btn-quick-sound').addEventListener('click', () => {
      if (audio.hasActiveAmbient() && !audio.muted) audio.setMuted(true);
      else if (audio.hasActiveAmbient() && audio.muted) audio.setMuted(false);
      else {
        audio.setMuted(false);
        const saved = state.settings.channels || {};
        const hasSaved = Object.values(saved).some((v) => v > 0.01);
        audio.applyPreset(hasSaved ? saved : SOUND_PRESETS['rain-focus']);
        state.settings.channels = { ...audio.levels };
        saveMeta();
      }
      renderAudioUi();
    });

    document.getElementById('slider-master').addEventListener('input', (e) => {
      const v = Number(e.target.value) / 100;
      document.getElementById('master-vol-pct').textContent = `${e.target.value}%`;
      if (audio.muted && v > 0) audio.setMuted(false);
      audio.setMasterVolume(v);
      state.settings.masterVolume = v;
      saveMeta();
      renderAudioUi();
    });

    document.querySelectorAll('.preset-chip[data-preset]').forEach((c) => {
      c.addEventListener('click', () => {
        const k = c.dataset.preset;
        if (k === 'silence') audio.stopAllAmbient();
        else { audio.setMuted(false); audio.applyPreset(SOUND_PRESETS[k]); }
        state.settings.channels = { ...audio.levels };
        saveMeta();
        renderAudioUi();
      });
    });

    document.querySelectorAll('.bin-pill').forEach((p) => {
      p.addEventListener('click', () => {
        document.querySelectorAll('.bin-pill').forEach((x) => x.classList.toggle('active', x === p));
        audio.setBinauralMode(p.dataset.binaural);
        state.settings.binauralMode = p.dataset.binaural;
        saveMeta();
      });
    });

    document.getElementById('chk-duck-pause').addEventListener('change', (e) => {
      state.settings.audioDuckOnPause = e.target.checked;
      if (state.timerStatus === 'paused') audio.setDucked(e.target.checked);
      saveMeta();
    });
    document.getElementById('chk-sfx').addEventListener('change', (e) => {
      state.settings.sfxEnabled = e.target.checked;
      audio.setSfxEnabled(e.target.checked);
      saveMeta();
    });

    // Spotify Tab
    document.getElementById('btn-add-spotify').addEventListener('click', () => {
      const raw = document.getElementById('input-spotify-url').value;
      const uri = parseSpotifyUri(raw);
      if (!uri) {
        showToast('Link Spotify invalid. Copiază link-ul unui playlist, album sau melodie Spotify.', 'error');
        return;
      }
      state.settings.spotifyCurrentUri = uri;
      if (!state.settings.spotifySaved) state.settings.spotifySaved = [];
      if (!state.settings.spotifySaved.some((x) => x.uri === uri)) {
        state.settings.spotifySaved.push({ name: `🎵 Mix #${state.settings.spotifySaved.length + 1}`, uri });
      }
      document.getElementById('input-spotify-url').value = '';
      saveMeta();
      renderSpotifyPanel();
      showToast('🎧 Playlist Spotify încărcat!', 'success');
    });

    document.getElementById('btn-spotify-connect').addEventListener('click', () => {
      document.getElementById('spotify-redirect-uri').textContent = `${window.location.origin}${window.location.pathname}`;
      document.getElementById('input-spotify-client-id').value = state.settings.spotifyClientId || '';
      document.getElementById('modal-spotify-oauth').classList.remove('hidden');
    });

    document.getElementById('btn-start-spotify-oauth').addEventListener('click', () => {
      const cid = document.getElementById('input-spotify-client-id').value.trim();
      if (!cid || cid.length < 16) {
        showToast('Introdu un Spotify Client ID valid.', 'error');
        return;
      }
      state.settings.spotifyClientId = cid;
      saveMeta();
      startSpotifyPkce(cid);
    });

    // Tasks
    const addTask = () => {
      const inp = document.getElementById('input-new-task');
      const txt = inp.value.trim();
      if (!txt) return;
      state.tasks.unshift({ id: `tk-${Date.now()}`, text: txt, done: false });
      inp.value = '';
      saveMeta();
      renderTasks();
    };
    document.getElementById('btn-add-task').addEventListener('click', addTask);
    document.getElementById('input-new-task').addEventListener('keydown', (e) => { if (e.key === 'Enter') addTask(); });
    document.getElementById('btn-clear-done-tasks').addEventListener('click', () => {
      state.tasks = state.tasks.filter((t) => !t.done);
      saveMeta();
      renderTasks();
    });

    // Forest Range filter
    document.querySelectorAll('#forest-range-group .seg-pill').forEach((b) => {
      b.addEventListener('click', () => {
        state.forestRange = b.dataset.frange;
        document.querySelectorAll('#forest-range-group .seg-pill').forEach((x) => x.classList.toggle('active', x === b));
        renderForestView();
      });
    });

    // Transcript View
    document.querySelectorAll('#transcript-period-pills .seg-pill').forEach((b) => {
      b.addEventListener('click', () => {
        state.transcriptPeriod = b.dataset.period;
        document.querySelectorAll('#transcript-period-pills .seg-pill').forEach((x) => x.classList.toggle('active', x === b));
        document.getElementById('transcript-custom-dates').classList.toggle('hidden', state.transcriptPeriod !== 'custom');
        renderTranscriptView();
      });
    });
    ['tr-start-date', 'tr-end-date', 'tr-tag-filter'].forEach((id) => {
      document.getElementById(id).addEventListener('change', renderTranscriptView);
    });

    const getTrOpts = () => ({
      period: state.transcriptPeriod,
      customStart: document.getElementById('tr-start-date').value,
      customEnd: document.getElementById('tr-end-date').value,
      tagFilterId: document.getElementById('tr-tag-filter').value,
      allSessions: state.sessions,
      tags: state.tags,
      userProfile: state.user
    });

    document.getElementById('btn-download-transcript-pdf').addEventListener('click', async () => {
      const btn = document.getElementById('btn-download-transcript-pdf');
      btn.textContent = 'Se generează PDF...';
      try {
        const res = await window.TranscriptExporter.downloadPdf(getTrOpts());
        if (audio) audio.playSfx('export');
        if (fx) fx.triggerBurst();
        showToast(`📥 Transcript salvat: ${res.fileName}`, 'success');
      } finally {
        btn.textContent = '📥 Descarcă PDF';
      }
    });
    document.getElementById('btn-print-transcript-pdf').addEventListener('click', () => {
      window.TranscriptExporter.openPrintView(getTrOpts());
    });
    document.getElementById('btn-download-csv').addEventListener('click', () => {
      window.TranscriptExporter.downloadCsv(getTrOpts());
      showToast('📊 Fișier CSV descărcat!', 'success');
    });

    // Customize Studio
    document.getElementById('input-wp-file').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        const dataUrl = reader.result;
        state.customWallpaperBlob = dataUrl;
        state.settings.wallpaperId = 'custom-upload';
        if (window.WallpaperDB) await window.WallpaperDB.save(dataUrl);
        applyCustomization();
        saveMeta();
        showToast('🖼️ Wallpaper personalizat salvat!', 'success');
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('btn-wp-url').addEventListener('click', () => {
      const u = document.getElementById('input-wp-url').value.trim();
      if (!u) return;
      state.settings.customWallpaperUrl = u;
      state.settings.wallpaperId = 'custom-url';
      applyCustomization();
      saveMeta();
      showToast('🖼️ Wallpaper URL aplicat!', 'success');
    });

    document.getElementById('btn-wp-clear').addEventListener('click', async () => {
      state.settings.wallpaperId = 'aurora-hills';
      state.settings.customWallpaperUrl = '';
      state.customWallpaperBlob = null;
      if (window.WallpaperDB) await window.WallpaperDB.clear();
      applyCustomization();
      saveMeta();
    });

    document.getElementById('slider-wp-blur').addEventListener('input', (e) => {
      state.settings.wpBlur = Number(e.target.value);
      applyCustomization(); saveMeta();
    });
    document.getElementById('slider-wp-dim').addEventListener('input', (e) => {
      state.settings.wpDim = Number(e.target.value);
      applyCustomization(); saveMeta();
    });
    document.getElementById('slider-glass-op').addEventListener('input', (e) => {
      state.settings.glassOpacity = Number(e.target.value);
      applyCustomization(); saveMeta();
    });
    document.getElementById('input-custom-accent').addEventListener('input', (e) => {
      const hex = e.target.value;
      state.settings.paletteId = 'custom';
      state.settings.accent1 = hex;
      state.settings.accent2 = shiftHexHue(hex, 42);
      state.settings.accent3 = shiftHexHue(hex, -36);
      applyCustomization(); saveMeta();
    });

    document.querySelectorAll('#font-style-group .seg-pill').forEach((b) => {
      b.addEventListener('click', () => { state.settings.fontStyle = b.dataset.font; applyCustomization(); saveMeta(); });
    });
    document.querySelectorAll('#ring-style-group .seg-pill').forEach((b) => {
      b.addEventListener('click', () => { state.settings.ringStyle = b.dataset.ring; applyCustomization(); saveMeta(); });
    });
    document.getElementById('slider-daily-goal').addEventListener('input', (e) => {
      state.settings.dailyGoalMin = Number(e.target.value);
      applyCustomization(); tickTimer(); saveMeta();
    });
    document.getElementById('chk-show-tree').addEventListener('change', (e) => {
      state.settings.showTreeInTimer = e.target.checked;
      renderStudyUi(); saveMeta();
    });
    document.getElementById('chk-show-quotes').addEventListener('change', (e) => {
      state.settings.showQuotes = e.target.checked;
      renderStudyUi(); saveMeta();
    });

    document.querySelectorAll('#fx-mode-grid .fx-card').forEach((b) => {
      b.addEventListener('click', () => { state.settings.fxMode = b.dataset.fx; applyCustomization(); saveMeta(); });
    });
    document.querySelectorAll('#fx-intensity-group .seg-pill').forEach((b) => {
      b.addEventListener('click', () => { state.settings.fxIntensity = b.dataset.intensity; applyCustomization(); saveMeta(); });
    });
    document.getElementById('chk-rain-overlay').addEventListener('change', (e) => {
      state.settings.fxRainOverlay = e.target.checked; applyCustomization(); saveMeta();
    });
    document.getElementById('chk-celebrations').addEventListener('change', (e) => {
      state.settings.fxCelebrations = e.target.checked; applyCustomization(); saveMeta();
    });
    document.getElementById('btn-test-burst').addEventListener('click', () => {
      fx.triggerBurst();
      audio.playSfx('complete');
    });

    // Firebase Auth Modal
    document.getElementById('btn-account').addEventListener('click', () => {
      renderAuthModalState();
      document.getElementById('modal-auth').classList.remove('hidden');
    });
    document.getElementById('btn-toggle-auth-mode').addEventListener('click', () => {
      state.isRegisterMode = !state.isRegisterMode;
      document.getElementById('auth-name').classList.toggle('hidden', !state.isRegisterMode);
      document.getElementById('btn-email-submit').textContent = state.isRegisterMode ? 'Creează cont' : 'Intră în cont';
      document.getElementById('btn-toggle-auth-mode').textContent = state.isRegisterMode ? 'Ai deja cont? Conectează-te' : 'Nu ai cont? Creează cont nou';
    });

    const showAuthErr = (msg) => {
      const box = document.getElementById('auth-error');
      box.textContent = msg;
      box.classList.remove('hidden');
    };

    document.getElementById('btn-google-signin').addEventListener('click', async () => {
      document.getElementById('auth-error').classList.add('hidden');
      try {
        await window.CloudSync.signInGoogle();
        document.getElementById('modal-auth').classList.add('hidden');
        showToast('☁️ Conectat cu Google! Sincronizare activă.', 'success');
      } catch (err) {
        showAuthErr(err && err.message ? err.message : 'Autentificarea cu Google a eșuat.');
      }
    });

    document.getElementById('btn-email-submit').addEventListener('click', async () => {
      document.getElementById('auth-error').classList.add('hidden');
      const email = document.getElementById('auth-email').value.trim();
      const pass = document.getElementById('auth-pass').value;
      const name = document.getElementById('auth-name').value.trim();
      if (!email || pass.length < 6) {
        showAuthErr('Introdu un email valid și o parolă de minim 6 caractere.');
        return;
      }
      try {
        if (state.isRegisterMode) await window.CloudSync.registerEmail(email, pass, name);
        else await window.CloudSync.signInEmail(email, pass);
        document.getElementById('modal-auth').classList.add('hidden');
        showToast('☁️ Cont conectat! Datele tale sunt sincronizate în Google Cloud.', 'success');
      } catch (err) {
        showAuthErr(err && err.message ? err.message : 'Eroare la autentificare.');
      }
    });

    document.getElementById('btn-logout').addEventListener('click', async () => {
      await window.CloudSync.logout();
      document.getElementById('modal-auth').classList.add('hidden');
      showToast('Te-ai deconectat din cont.', 'info');
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      const anyModal = Array.from(document.querySelectorAll('.modal-backdrop')).some((m) => !m.classList.contains('hidden'));
      if (anyModal) {
        if (e.key === 'Escape') document.querySelectorAll('.modal-backdrop').forEach((m) => m.classList.add('hidden'));
        return;
      }

      if (e.code === 'Space' && state.activeView === 'study') {
        e.preventDefault();
        if (state.timerStatus === 'idle') startTimer();
        else if (state.timerStatus === 'running') pauseTimer();
        else resumeTimer();
      } else if (e.code === 'Enter' && state.activeView === 'study' && state.timerStatus !== 'idle') {
        e.preventDefault();
        completeSession({ withered: false });
      } else if (e.key === 'm' || e.key === 'M') {
        audio.setMuted(!audio.muted); renderAudioUi();
      } else if (e.key === 'z' || e.key === 'Z') {
        toggleZen(!state.zenMode);
      } else if (e.key === 'Escape' && state.zenMode) {
        toggleZen(false);
      }
    });

    window.addEventListener('beforeunload', (e) => {
      if (state.timerStatus !== 'idle' && getCurrentElapsedMs() > 15000) {
        e.preventDefault();
        e.returnValue = '';
      }
    });
  }

  // =========================================================================
  // WIRE FIREBASE CLOUD SYNC
  // =========================================================================
  function wireCloudSync() {
    if (!window.CloudSync) return;
    window.CloudSync.init({
      onSyncStatus: (status, label) => {
        const dot = document.getElementById('sync-dot');
        dot.className = `sync-dot ${status}`;
        document.getElementById('btn-account').title = label;
      },
      onAuthChange: (user) => {
        state.user = user;
        renderAuthModalState();
      },
      onSessionsSync: (cloudSessions) => {
        state.sessions = cloudSessions;
        saveLocalSessions();
        renderAll();
      },
      onMetaSync: (cloudMeta) => {
        if (!cloudMeta) return;
        if (Array.isArray(cloudMeta.tags)) state.tags = cloudMeta.tags;
        if (Array.isArray(cloudMeta.tasks)) state.tasks = cloudMeta.tasks;
        if (typeof cloudMeta.coins === 'number') state.coins = cloudMeta.coins;
        if (Array.isArray(cloudMeta.unlockedSpecies)) state.unlockedSpecies = cloudMeta.unlockedSpecies;
        if (cloudMeta.settings) {
          state.settings = { ...DEFAULT_SETTINGS, ...state.settings, ...cloudMeta.settings };
        }
        try { localStorage.setItem('cf_meta', JSON.stringify(buildMetaSnapshot())); } catch (_) {}
        applyCustomization();
        renderAll();
      }
    });
    renderAuthModalState();
  }

  // =========================================================================
  // BOOTSTRAP
  // =========================================================================
  async function init() {
    loadLocalData();

    document.getElementById('tr-start-date').value = shiftDateKey(state.todayKey, -30);
    document.getElementById('tr-end-date').value = state.todayKey;
    document.getElementById('focus-quote').textContent = FOCUS_QUOTES[Math.floor(Math.random() * FOCUS_QUOTES.length)];

    audio = new window.AmbientAudioEngine();
    fx = new window.SpecialEffectsEngine(
      document.getElementById('fx-canvas'),
      document.getElementById('viz-canvas')
    );
    fx.setAudioProvider(() => audio.getVisualizerData());
    audio.setOnThunder(() => fx.triggerLightning());

    const masterPct = Math.round((state.settings.masterVolume ?? 0.75) * 100);
    document.getElementById('slider-master').value = String(masterPct);
    document.getElementById('master-vol-pct').textContent = `${masterPct}%`;
    audio.setMasterVolume(masterPct / 100);
    audio.setSfxEnabled(state.settings.sfxEnabled !== false);
    audio.setBinauralMode(state.settings.binauralMode || 'gamma');
    document.getElementById('chk-sfx').checked = state.settings.sfxEnabled !== false;
    document.getElementById('chk-duck-pause').checked = state.settings.audioDuckOnPause !== false;

    buildAudioChannels();
    renderCustomizeGalleries();
    bindEvents();

    if (window.WallpaperDB) {
      state.customWallpaperBlob = await window.WallpaperDB.load();
    }

    applyCustomization();
    renderAll();

    // Connect Firebase if module already loaded, otherwise wait for cloudsync-ready
    if (window.CloudSync) wireCloudSync();
    else window.addEventListener('cloudsync-ready', wireCloudSync, { once: true });

    // Handle Spotify PKCE return
    await handleSpotifyOAuthCallback();
    const existingSpToken = sessionStorage.getItem('sp_access_token');
    if (existingSpToken) fetchUserSpotifyPlaylists(existingSpToken);

    setInterval(tickTimer, 200);
  }

  window.addEventListener('DOMContentLoaded', init);
})();
