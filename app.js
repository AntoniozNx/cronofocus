'use strict';

(function () {
  const RO_DAYS = ['Duminică', 'Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă'];
  const RO_MONTHS = [
    'Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie',
    'Iulie', 'August', 'Septembrie', 'Octombrie', 'Noiembrie', 'Decembrie'
  ];
  const VIEW_TITLES = {
    dashboard: 'Panou Central',
    focus: 'Studio de Focus',
    tags: 'Tag-urile & Obiectivele Mele',
    kanban: 'Planificator Kanban',
    notes: 'Jurnal & Notițe Individuale',
    astral: 'Constelații & Nuclee Energetice',
    analytics: 'Analytics Pro',
    transcript: 'Transcript Oficial & Backup',
    customize: 'Studio de Personalizare'
  };

  const RING_CIRC = 2 * Math.PI * 124;

  const CHANNELS_META = [
    { id: 'rain', emoji: '🌧️', name: 'Ploaie', sub: 'Ploaie relaxantă pe geam' },
    { id: 'thunder', emoji: '⛈️', name: 'Furtună', sub: 'Tunete ușoare în depărtare' },
    { id: 'focus', emoji: '🧠', name: 'Concentrare', sub: 'Unde binaurale de focus' },
    { id: 'ambient', emoji: '✨', name: 'Ambient Flow', sub: 'Acorduri calme de studiu' },
    { id: 'fireplace', emoji: '🔥', name: 'Șemineu', sub: 'Lemne calde trosnind' },
    { id: 'brown', emoji: '🟤', name: 'Zgomot Maro', sub: 'Focus profund anti-distragere' },
    { id: 'forest', emoji: '🌲', name: 'Vânt Montan', sub: 'Adiere lină de munte' },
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
    { id: 'emerald', name: 'Smarald', a1: '#10b981', a2: '#14b8a6', a3: '#38bdf8' },
    { id: 'sunset', name: 'Amurg', a1: '#f43f5e', a2: '#f97316', a3: '#eab308' },
    { id: 'amethyst', name: 'Ametist', a1: '#a855f7', a2: '#ec4899', a3: '#6366f1' },
    { id: 'sakura', name: 'Roz Neon', a1: '#f472b6', a2: '#fb7185', a3: '#c084fc' },
    { id: 'ocean', name: 'Safir', a1: '#0284c7', a2: '#22d3ee', a3: '#3b82f6' }
  ];

  const BUILTIN_WALLPAPERS = [
    { id: 'midnight', name: 'Obsidian', css: 'radial-gradient(circle at 20% 15%, #111936 0%, #070a15 58%, #04060d 100%)' },
    { id: 'aurora-hills', name: 'Auroră', css: 'radial-gradient(ellipse at 25% 15%, #1e1b4b 0%, transparent 55%), radial-gradient(ellipse at 80% 20%, #0f766e 0%, transparent 50%), linear-gradient(180deg, #060918 0%, #0f172a 65%, #020617 100%)' },
    { id: 'tokyo-rain', name: 'Tokyo Neon', css: 'radial-gradient(circle at 75% 20%, rgba(236,72,153,0.42), transparent 45%), radial-gradient(circle at 20% 80%, rgba(6,182,212,0.38), transparent 50%), linear-gradient(160deg, #09061a 0%, #1a1033 50%, #071224 100%)' },
    { id: 'emerald-void', name: 'Orizont Verde', css: 'radial-gradient(circle at 50% 15%, rgba(16,185,129,0.34), transparent 52%), linear-gradient(180deg, #051614 0%, #0c2924 55%, #040d0c 100%)' },
    { id: 'cozy-amber', name: 'Bibliotecă', css: 'radial-gradient(circle at 30% 25%, rgba(245,158,11,0.3), transparent 50%), radial-gradient(circle at 75% 75%, rgba(180,83,9,0.28), transparent 55%), linear-gradient(155deg, #160e09 0%, #24160d 55%, #0c0805 100%)' },
    { id: 'sakura-dusk', name: 'Crepuscul', css: 'radial-gradient(circle at 70% 18%, rgba(244,114,182,0.36), transparent 50%), radial-gradient(circle at 22% 75%, rgba(139,92,246,0.32), transparent 55%), linear-gradient(170deg, #160c1f 0%, #251332 55%, #0a0814 100%)' },
    { id: 'deep-cosmos', name: 'Cosmos', css: 'radial-gradient(circle at 50% 40%, rgba(99,102,241,0.32), transparent 55%), radial-gradient(circle at 15% 20%, rgba(168,85,247,0.28), transparent 40%), linear-gradient(180deg, #03040c 0%, #090c1f 100%)' },
    { id: 'ocean-sunset', name: 'Apus Marin', css: 'radial-gradient(circle at 50% 25%, rgba(249,115,22,0.35), transparent 48%), radial-gradient(circle at 50% 85%, rgba(14,116,144,0.45), transparent 55%), linear-gradient(180deg, #1a0f1f 0%, #101b33 65%, #050c17 100%)' }
  ];

  const DEFAULT_SPOTIFY_PLAYLISTS = [
    { name: '🎧 Lo-Fi Beats', uri: 'playlist/37i9dQZF1DWWQRwui0ExPn' },
    { name: '🧠 Deep Focus', uri: 'playlist/37i9dQZF1DWZeKCadgRdKQ' },
    { name: '🎹 Peaceful Piano', uri: 'playlist/37i9dQZF1DX4sWSpwq3LiO' },
    { name: '🌧️ Rainy Study', uri: 'playlist/37i9dQZF1DX8Uebhn9wzrS' }
  ];

  const DEFAULT_SETTINGS = {
    mode: 'flow', // 'flow' | 'pomodoro' | 'countdown'
    pomoFocusMin: 25,
    pomoShortMin: 5,
    pomoLongMin: 15,
    pomoCycles: 4,
    pomoAutoBreak: false,
    countdownMin: 60,
    instantSave: false,

    activeTagId: 'none',
    activeCoreId: 'prism',

    dailyGoalMin: 120,
    wallpaperId: 'aurora-hills',
    customWallpaperUrl: '',
    wpBlur: 0,
    wpDim: 42,
    glassOpacity: 62,

    paletteId: 'nebula',
    accent1: '#6366f1',
    accent2: '#06b6d4',
    accent3: '#a855f7',
    fontStyle: 'modern',
    ringStyle: 'neon',
    showCoreInTimer: true,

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
    spotifyClientId: '',
    ytVideoId: 'jfKfPfyJRdk',
    scratchpad: ''
  };

  // =========================================================================
  // HELPERS
  // =========================================================================
  function pad2(n) { return String(n).padStart(2, '0'); }
  function toDateKey(d = new Date()) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
  function parseDateKey(k) {
    const [y, m, d] = String(k).split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  }
  function shiftDateKey(k, delta) {
    const dt = parseDateKey(k); dt.setDate(dt.getDate() + delta); return toDateKey(dt);
  }
  function formatLongRoDate(k) {
    const dt = parseDateKey(k);
    return `${RO_DAYS[dt.getDay()]}, ${dt.getDate()} ${RO_MONTHS[dt.getMonth()]} ${dt.getFullYear()}`;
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
  function parseSpotifyUri(input) {
    const str = String(input || '').trim();
    const m1 = str.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(playlist|album|track|episode|show)\/([a-zA-Z0-9]+)/i);
    if (m1) return `${m1[1].toLowerCase()}/${m1[2]}`;
    const m2 = str.match(/spotify:(playlist|album|track|episode|show):([a-zA-Z0-9]+)/i);
    if (m2) return `${m2[1].toLowerCase()}/${m2[2]}`;
    return null;
  }
  function parseYouTubeId(input) {
    const str = String(input || '').trim();
    const m = str.match(/(?:v=|youtu\.be\/|embed\/|live\/)([a-zA-Z0-9_-]{11})/);
    if (m) return m[1];
    if (/^[a-zA-Z0-9_-]{11}$/.test(str)) return str;
    return null;
  }
  function shiftHexHue(hex, deg) {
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
    return `#${Math.round(hue2rgb(p, q, h + 1 / 3) * 255).toString(16).padStart(2, '0')}${Math.round(hue2rgb(p, q, h) * 255).toString(16).padStart(2, '0')}${Math.round(hue2rgb(p, q, h - 1 / 3) * 255).toString(16).padStart(2, '0')}`;
  }

  // =========================================================================
  // ISOLATED PER-USER STATE (ZERO GLOBAL TAGS!)
  // =========================================================================
  const state = {
    todayKey: toDateKey(),
    selectedDateKey: toDateKey(),
    activeView: 'dashboard',
    transcriptPeriod: 'day',

    // Identity: either Firebase user.uid or isolated local guest profile
    user: null,
    guestActive: false,
    isRegisterMode: false,

    // Strictly individual per-user collections (starts 100% empty for new accounts!)
    tags: [],
    sessions: [],
    tasks: [],
    notes: [],
    activeNoteId: null,

    lumens: 0,
    unlockedCores: ['prism', 'orbital', 'nova'],
    settings: { ...DEFAULT_SETTINGS },
    customWallpaperBlob: null,

    // Pending session finish payload (for individual save modal)
    pendingSessionDraft: null,
    selectedRating: 5,

    // Timer Engine
    timerStatus: 'idle',
    pomoPhase: 'focus',
    pomoCycle: 1,
    sessionDateKey: null,
    sessionStartIso: null,
    accumulatedStudyMs: 0,
    runSegmentStartMs: null,
    accumulatedPauseMs: 0,
    pauseSegmentStartMs: null,
    pauseCount: 0,
    lastMilestoneBlock: 0,
    lastCoreStageKey: '',

    zenMode: false
  };

  let audio = null;
  let fx = null;
  let profileSaveTimer = null;
  let noteSaveTimer = null;

  function getActiveNamespace() {
    if (state.user && state.user.uid) return `u_${state.user.uid}`;
    if (state.guestActive) {
      let gid = localStorage.getItem('chrono_local_device_id');
      if (!gid) {
        gid = 'local_' + Math.random().toString(36).slice(2, 10);
        localStorage.setItem('chrono_local_device_id', gid);
      }
      return gid;
    }
    return null;
  }

  function resetMemoryToBlank() {
    state.tags = [];
    state.sessions = [];
    state.tasks = [];
    state.notes = [];
    state.activeNoteId = null;
    state.lumens = 0;
    state.unlockedCores = ['prism', 'orbital', 'nova'];
    state.settings = { ...DEFAULT_SETTINGS };
    state.customWallpaperBlob = null;
  }

  async function loadNamespacedCache(ns) {
    resetMemoryToBlank();
    if (!ns) return;
    try {
      const p = JSON.parse(localStorage.getItem(`chrono_${ns}_profile`) || 'null');
      if (p) {
        if (typeof p.lumens === 'number') state.lumens = p.lumens;
        if (Array.isArray(p.unlockedCores)) state.unlockedCores = p.unlockedCores;
        if (p.settings) state.settings = { ...DEFAULT_SETTINGS, ...p.settings };
      }
      const t = JSON.parse(localStorage.getItem(`chrono_${ns}_tags`) || '[]');
      if (Array.isArray(t)) state.tags = t;
      const s = JSON.parse(localStorage.getItem(`chrono_${ns}_sessions`) || '[]');
      if (Array.isArray(s)) state.sessions = s;
      const tk = JSON.parse(localStorage.getItem(`chrono_${ns}_tasks`) || '[]');
      if (Array.isArray(tk)) state.tasks = tk;
      const nt = JSON.parse(localStorage.getItem(`chrono_${ns}_notes`) || '[]');
      if (Array.isArray(nt)) state.notes = nt;
    } catch (_) {}

    if (window.WallpaperDB) {
      state.customWallpaperBlob = await window.WallpaperDB.load(ns);
    }
  }

  function cacheCollectionLocally(colName, arr) {
    const ns = getActiveNamespace();
    if (!ns) return;
    try { localStorage.setItem(`chrono_${ns}_${colName}`, JSON.stringify(arr)); } catch (_) {}
  }

  function saveIndividualProfile() {
    const ns = getActiveNamespace();
    if (!ns) return;
    const payload = {
      lumens: state.lumens,
      unlockedCores: state.unlockedCores,
      settings: state.settings
    };
    try { localStorage.setItem(`chrono_${ns}_profile`, JSON.stringify(payload)); } catch (_) {}
    clearTimeout(profileSaveTimer);
    profileSaveTimer = setTimeout(() => {
      if (window.CloudSync && window.CloudSync.user) {
        window.CloudSync.saveProfile(payload).catch(() => {});
      }
    }, 300);
  }

  async function saveIndividualDoc(colName, item) {
    if (colName === 'tags') cacheCollectionLocally('tags', state.tags);
    if (colName === 'sessions') cacheCollectionLocally('sessions', state.sessions);
    if (colName === 'tasks') cacheCollectionLocally('tasks', state.tasks);
    if (colName === 'notes') cacheCollectionLocally('notes', state.notes);

    if (window.CloudSync && window.CloudSync.user) {
      await window.CloudSync.saveItem(colName, item);
    }
  }

  async function deleteIndividualDoc(colName, itemId) {
    if (colName === 'tags') cacheCollectionLocally('tags', state.tags);
    if (colName === 'sessions') cacheCollectionLocally('sessions', state.sessions);
    if (colName === 'tasks') cacheCollectionLocally('tasks', state.tasks);
    if (colName === 'notes') cacheCollectionLocally('notes', state.notes);

    if (window.CloudSync && window.CloudSync.user) {
      await window.CloudSync.deleteItem(colName, itemId);
    }
  }

  // =========================================================================
  // TOAST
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
      div.style.transition = 'all 0.2s ease';
      setTimeout(() => div.remove(), 220);
    }, duration);
  }

  function getTagById(id) {
    return state.tags.find((t) => t.id === id) || null;
  }

  function computeStreaks() {
    const dates = new Set(state.sessions.filter((s) => !s.disrupted && (s.studySeconds || 0) > 0).map((s) => s.date));
    if (!dates.size) return { current: 0, best: 0 };
    let cur = 0;
    let k = state.todayKey;
    if (!dates.has(k)) k = shiftDateKey(k, -1);
    while (dates.has(k)) { cur++; k = shiftDateKey(k, -1); }

    const sorted = Array.from(dates).sort();
    let best = 1, run = 1;
    for (let i = 1; i < sorted.length; i++) {
      if (shiftDateKey(sorted[i - 1], 1) === sorted[i]) { run++; if (run > best) best = run; }
      else run = 1;
    }
    return { current: cur, best: Math.max(best, cur) };
  }

  // =========================================================================
  // 3-ENGINE TIMER (PROGRESIV + POMODORO + DEEP BLOCK COUNTDOWN)
  // =========================================================================
  function getTargetDurationMs() {
    if (state.settings.mode === 'countdown') return (state.settings.countdownMin || 60) * 60000;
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
    const el = document.querySelector('.ring-wrap');
    if (!el) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const r = el.getBoundingClientRect();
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
    state.lastCoreStageKey = '';

    const isBreak = state.settings.mode === 'pomodoro' && state.pomoPhase !== 'focus';
    if (audio) { audio.setDucked(false); audio.playSfx('start'); }
    if (fx) {
      fx.setConfig({ timerState: isBreak ? 'break' : 'running' });
      const c = getRingCenter();
      fx.triggerShockwave(c.x, c.y);
    }
    renderFocusStudio();
  }

  function pauseTimer() {
    if (state.timerStatus !== 'running') return;
    const now = Date.now();
    state.accumulatedStudyMs += now - state.runSegmentStartMs;
    state.runSegmentStartMs = null;
    state.timerStatus = 'paused';
    state.pauseSegmentStartMs = now;
    state.pauseCount++;

    if (audio) {
      if (state.settings.audioDuckOnPause) audio.setDucked(true);
      audio.playSfx('pause');
    }
    if (fx) fx.setConfig({ timerState: 'paused' });
    renderFocusStudio();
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
    renderFocusStudio();
  }

  function requestFinishSession(autoTriggered = false) {
    if (state.timerStatus === 'idle') return;
    const isBreak = state.settings.mode === 'pomodoro' && state.pomoPhase !== 'focus';

    if (isBreak) {
      resetTimerState();
      state.pomoPhase = 'focus';
      if (audio) audio.playSfx('break-done');
      showToast('Pauza s-a încheiat! Pregătit pentru următorul interval.', 'success');
      renderFocusStudio();
      return;
    }

    // Freeze clock while preparing individual save
    if (state.timerStatus === 'running') pauseTimer();

    const studyMs = getCurrentElapsedMs();
    const pauseMs = getTotalSessionPauseMs();
    const draft = {
      id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: state.sessionDateKey || toDateKey(),
      startTime: state.sessionStartIso || new Date(Date.now() - studyMs).toISOString(),
      endTime: new Date().toISOString(),
      studySeconds: Math.max(1, Math.round(studyMs / 1000)),
      pauseSeconds: Math.round(pauseMs / 1000),
      pauseCount: state.pauseCount,
      mode: state.settings.mode,
      tagId: state.settings.activeTagId || 'none',
      coreId: state.settings.activeCoreId || 'prism',
      title: document.getElementById('input-live-intention').value.trim(),
      note: '',
      rating: 5,
      autoTriggered
    };

    if (state.settings.instantSave || autoTriggered) {
      finalizeAndStoreSession(draft);
    } else {
      openIndividualSaveModal(draft);
    }
  }

  function openIndividualSaveModal(draft) {
    state.pendingSessionDraft = draft;
    state.selectedRating = 5;
    document.getElementById('save-modal-dur').textContent = formatHMS(draft.studySeconds);
    populateTagSelect(document.getElementById('save-modal-tag'), draft.tagId);
    document.getElementById('save-modal-title').value = draft.title || '';
    document.getElementById('save-modal-note').value = '';
    updateStarButtons(5);
    document.getElementById('modal-save-session').classList.remove('hidden');
  }

  function updateStarButtons(val) {
    state.selectedRating = val;
    document.querySelectorAll('#save-modal-stars button').forEach((b) => {
      b.classList.toggle('on', Number(b.dataset.star) <= val);
    });
  }

  async function finalizeAndStoreSession(draft) {
    const autoPomo = draft.autoTriggered && state.settings.mode === 'pomodoro';
    delete draft.autoTriggered;

    resetTimerState();
    document.getElementById('input-live-intention').value = '';
    document.getElementById('modal-save-session').classList.add('hidden');

    const mins = Math.max(1, Math.floor(draft.studySeconds / 60));
    const earned = mins * 2 + (mins >= 30 ? 12 : 0) + (mins >= 60 ? 28 : 0);
    state.lumens += earned;

    state.sessions.push(draft);
    await saveIndividualDoc('sessions', draft);
    saveIndividualProfile();

    if (audio) { audio.setDucked(false); audio.playSfx('complete'); }
    if (fx) { const c = getRingCenter(); fx.triggerBurst(c.x, c.y, 75); }
    showToast(`✦ Sesiune salvată individual (${formatHuman(draft.studySeconds)}) · +${earned} ⚡ Lumeni!`, 'success', 4500);

    if (autoPomo) {
      if (state.pomoCycle >= (state.settings.pomoCycles || 4)) {
        state.pomoPhase = 'long'; state.pomoCycle = 1;
      } else {
        state.pomoPhase = 'short'; state.pomoCycle++;
      }
      if (state.settings.pomoAutoBreak) setTimeout(() => startTimer(), 900);
    }

    renderAll();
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
    state.lastCoreStageKey = '';
    if (fx) fx.setConfig({ timerState: 'idle' });
  }

  function tickTimer() {
    const realToday = toDateKey();
    if (realToday !== state.todayKey) {
      const wasToday = state.selectedDateKey === state.todayKey;
      state.todayKey = realToday;
      if (wasToday) state.selectedDateKey = realToday;
      document.getElementById('topbar-date-str').textContent = formatLongRoDate(state.todayKey);
    }

    const mode = state.settings.mode;
    const isCountdownLike = mode === 'pomodoro' || mode === 'countdown';
    const isBreak = mode === 'pomodoro' && state.pomoPhase !== 'focus';
    const elapsedMs = getCurrentElapsedMs();
    const elapsedSec = elapsedMs / 1000;

    let displaySec = elapsedSec;
    let ringFrac = 0;
    let coreStage = 4;

    if (isCountdownLike) {
      const targetMs = getTargetDurationMs();
      const remMs = Math.max(0, targetMs - elapsedMs);
      displaySec = state.timerStatus === 'idle' ? targetMs / 1000 : Math.ceil(remMs / 1000);
      ringFrac = state.timerStatus === 'idle' ? 0 : Math.min(1, elapsedMs / targetMs);
      coreStage = state.timerStatus === 'idle' ? 4 : Math.min(4, Math.floor(ringFrac * 4.5));

      if (state.timerStatus === 'running' && remMs <= 0) {
        requestFinishSession(true);
        return;
      }
    } else {
      displaySec = elapsedSec;
      ringFrac = state.timerStatus === 'idle' ? 0 : (elapsedSec % 60) / 60;
      coreStage = state.timerStatus === 'idle' ? 4 : Math.min(4, Math.floor(elapsedSec / 600));

      // Flowmodoro 1/5 break calculator
      const showFlowHint = state.timerStatus !== 'idle' && elapsedSec >= 300;
      document.getElementById('flow-break-hint').classList.toggle('hidden', !showFlowHint);
      if (showFlowHint) {
        document.getElementById('flow-break-val').textContent = formatHuman(Math.round(elapsedSec / 5));
      }

      if (state.timerStatus === 'running') {
        const block = Math.floor(elapsedSec / 1800);
        if (block > state.lastMilestoneBlock && block >= 1) {
          state.lastMilestoneBlock = block;
          if (audio) audio.playSfx('milestone');
          if (fx) { const c = getRingCenter(); fx.triggerBurst(c.x, c.y, 45); }
          showToast(`⚡ Prag de ${block * 30} minute atins!`, 'success');
        }
      }
    }

    if (isCountdownLike) document.getElementById('flow-break-hint').classList.add('hidden');

    document.getElementById('timer-display').textContent = isCountdownLike ? formatMS(displaySec) : formatHMS(displaySec);
    document.getElementById('ring-progress').style.strokeDashoffset = (RING_CIRC * (1 - ringFrac)).toFixed(2);
    document.getElementById('sb-focus-live').classList.toggle('hidden', state.timerStatus === 'idle');

    if (state.timerStatus === 'paused') {
      document.getElementById('pause-live-time').textContent = formatMS(getCurrentPauseMs() / 1000);
    }

    const stageKey = `${state.settings.activeCoreId}_${coreStage}_${state.settings.showCoreInTimer}`;
    if (stageKey !== state.lastCoreStageKey) {
      state.lastCoreStageKey = stageKey;
      const box = document.getElementById('live-core-box');
      box.style.display = state.settings.showCoreInTimer ? 'flex' : 'none';
      if (state.settings.showCoreInTimer) {
        box.innerHTML = window.AstralEngine.renderCoreSvg(state.settings.activeCoreId || 'prism', coreStage, 68);
      }
    }

    const savedToday = state.sessions
      .filter((s) => !s.disrupted && s.date === state.todayKey)
      .reduce((a, s) => a + (s.studySeconds || 0), 0);
    const liveAdd = (!isBreak && state.timerStatus !== 'idle' && state.sessionDateKey === state.todayKey) ? Math.floor(elapsedSec) : 0;
    const totalToday = savedToday + liveAdd;
    const hms = formatHMS(totalToday);

    document.getElementById('kpi-today-total').textContent = hms;
    document.getElementById('zen-total-label').textContent = `Azi: ${hms}`;
    const goalPct = Math.min(100, Math.round((totalToday / ((state.settings.dailyGoalMin || 120) * 60)) * 100));
    document.getElementById('goal-fill').style.width = `${goalPct}%`;
  }

  // =========================================================================
  // RENDER MODULES
  // =========================================================================
  function populateTagSelect(selectEl, selectedValue = 'none', firstLabel = '✦ Fără tag') {
    if (!selectEl) return;
    selectEl.innerHTML = `<option value="none">${esc(firstLabel)}</option>` +
      state.tags.map((t) => `<option value="${esc(t.id)}">${esc(t.emoji)} ${esc(t.name)}</option>`).join('');
    selectEl.value = Array.from(selectEl.options).some((o) => o.value === selectedValue) ? selectedValue : 'none';
  }

  function renderHeaderAndSidebar() {
    const totalSec = state.sessions.reduce((a, s) => a + (s.studySeconds || 0), 0);
    const rank = window.AstralEngine.getRankInfo(totalSec);
    const streaks = computeStreaks();

    document.getElementById('hdr-lumens').textContent = String(state.lumens);
    document.getElementById('hdr-streak').textContent = String(streaks.current);
    document.getElementById('hdr-level').textContent = String(rank.level);
    document.getElementById('sb-rank-title').textContent = rank.title;
    document.getElementById('topbar-date-str').textContent = formatLongRoDate(state.todayKey);

    document.getElementById('sb-tags-count').textContent = String(state.tags.length);
    document.getElementById('sb-tasks-count').textContent = String(state.tasks.filter((t) => t.status !== 'done').length);
    document.getElementById('sb-notes-count').textContent = String(state.notes.length);

    const name = state.user ? (state.user.displayName || state.user.email || 'Cont Cloud') : 'Profil Local Izolat';
    document.getElementById('sb-user-name').textContent = name;
    const av = document.getElementById('sb-avatar');
    av.innerHTML = (state.user && state.user.photoURL) ? `<img src="${esc(state.user.photoURL)}" alt=""/>` : '👤';
  }

  function renderDashboard() {
    const firstName = state.user && state.user.displayName ? state.user.displayName.split(' ')[0] : '';
    document.getElementById('dash-greeting').textContent = firstName ? `Salut, ${firstName}!` : 'Bun venit în ChronoOS!';

    const todaySessions = state.sessions.filter((s) => s.date === state.todayKey);
    const todaySec = todaySessions.reduce((a, s) => a + (s.studySeconds || 0), 0);
    const weekStart = shiftDateKey(state.todayKey, -6);
    const weekSessions = state.sessions.filter((s) => s.date >= weekStart && s.date <= state.todayKey);
    const weekSec = weekSessions.reduce((a, s) => a + (s.studySeconds || 0), 0);
    const totalSec = state.sessions.reduce((a, s) => a + (s.studySeconds || 0), 0);

    const goalPct = Math.min(100, Math.round((todaySec / ((state.settings.dailyGoalMin || 120) * 60)) * 100));
    document.getElementById('dash-today-time').textContent = formatHuman(todaySec);
    document.getElementById('dash-goal-pct').textContent = `${goalPct}% din obiectivul zilnic`;
    document.getElementById('dash-week-time').textContent = formatHuman(weekSec);
    document.getElementById('dash-week-sess').textContent = `${weekSessions.length} sesiuni`;
    document.getElementById('dash-total-time').textContent = formatHuman(totalSec);
    document.getElementById('dash-total-stars').textContent = `${state.sessions.length} stele forjate ✦`;

    // 24-Hour Day Timeline Blocks
    const track = document.getElementById('dash-day-timeline');
    track.innerHTML = '';
    todaySessions.forEach((s) => {
      const st = new Date(s.startTime);
      if (Number.isNaN(st.getTime())) return;
      const startMin = st.getHours() * 60 + st.getMinutes();
      const durMin = Math.max(4, (s.studySeconds || 60) / 60);
      const leftPct = Math.min(99, (startMin / 1440) * 100);
      const widthPct = Math.max(0.6, Math.min(100 - leftPct, (durMin / 1440) * 100));
      const tag = getTagById(s.tagId);
      const block = document.createElement('div');
      block.className = 'dt-block';
      block.style.left = `${leftPct.toFixed(2)}%`;
      block.style.width = `${widthPct.toFixed(2)}%`;
      block.style.background = tag ? tag.color : 'var(--accent-2)';
      block.title = `${formatClock(s.startTime)} – ${formatClock(s.endTime)} · ${formatHuman(s.studySeconds)}${tag ? ` (${tag.name})` : ''}`;
      track.appendChild(block);
    });

    // Personal Tag Weekly Progress
    const tagBox = document.getElementById('dash-tags-progress');
    if (!state.tags.length) {
      tagBox.innerHTML = '<p class="muted-note">Nu ai creat încă niciun tag personal. Apasă „Configurează Tag-urile Mele” pentru a-ți defini propriile categorii și ținte.</p>';
    } else {
      tagBox.innerHTML = state.tags.slice(0, 5).map((t) => {
        const wSec = weekSessions.filter((s) => s.tagId === t.id).reduce((a, s) => a + (s.studySeconds || 0), 0);
        const targetSec = (t.weeklyTargetHours || 5) * 3600;
        const pct = targetSec > 0 ? Math.min(100, Math.round((wSec / targetSec) * 100)) : 0;
        return `
          <div class="mini-row-card">
            <div class="mrc-top">
              <strong>${esc(t.emoji)} ${esc(t.name)}</strong>
              <span class="muted-note">${formatHuman(wSec)} / ${t.weeklyTargetHours || 5}h</span>
            </div>
            <div class="gp-track"><div class="gp-fill" style="width:${pct}%; background:${esc(t.color)}"></div></div>
          </div>
        `;
      }).join('');
    }

    // Active Kanban Tasks
    const taskBox = document.getElementById('dash-active-tasks');
    const openTasks = state.tasks.filter((t) => t.status !== 'done').slice(0, 5);
    if (!openTasks.length) {
      taskBox.innerHTML = '<p class="muted-note">Niciun task activ în Kanban.</p>';
    } else {
      taskBox.innerHTML = '';
      openTasks.forEach((tk) => {
        const tag = getTagById(tk.tagId);
        const div = document.createElement('div');
        div.className = 'mini-row-card';
        div.innerHTML = `
          <div class="mrc-top">
            <span>${esc(tk.title)}</span>
            <button class="link-btn">▶ Focus</button>
          </div>
          ${tag ? `<small style="color:${esc(tag.color)}">${esc(tag.emoji)} ${esc(tag.name)}</small>` : ''}
        `;
        div.querySelector('button').addEventListener('click', () => startFocusOnTask(tk));
        taskBox.appendChild(div);
      });
    }

    // Recent Individual Sessions
    const recBox = document.getElementById('dash-recent-sessions');
    const rec = [...state.sessions].reverse().slice(0, 5);
    if (!rec.length) {
      recBox.innerHTML = '<p class="muted-note">Nicio sesiune salvată încă în contul tău.</p>';
    } else {
      recBox.innerHTML = rec.map((s) => {
        const tag = getTagById(s.tagId);
        return `
          <div class="mini-row-card">
            <div class="mrc-top">
              <strong>${formatHuman(s.studySeconds)}</strong>
              <span class="muted-note">${s.date} · ${formatClock(s.startTime)}</span>
            </div>
            <div class="mrc-top">
              <span class="muted-note">${tag ? `${esc(tag.emoji)} ${esc(tag.name)}` : '✦ Fără tag'}${s.title ? ` — ${esc(s.title)}` : ''}</span>
              ${s.rating ? `<span style="color:#fbbf24;font-size:11px;">${'★'.repeat(s.rating)}</span>` : ''}
            </div>
          </div>
        `;
      }).join('');
    }
  }

  function renderFocusStudio() {
    const mode = state.settings.mode;
    const isBreak = mode === 'pomodoro' && state.pomoPhase !== 'focus';

    document.querySelectorAll('.eng-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
    document.getElementById('pomo-bar').classList.toggle('hidden', mode !== 'pomodoro');
    document.getElementById('countdown-bar').classList.toggle('hidden', mode !== 'countdown');
    document.getElementById('chk-instant-save').checked = Boolean(state.settings.instantSave);

    document.getElementById('pomo-lbl-focus').textContent = state.settings.pomoFocusMin;
    document.getElementById('pomo-lbl-short').textContent = state.settings.pomoShortMin;
    document.getElementById('pomo-lbl-long').textContent = state.settings.pomoLongMin;
    document.getElementById('pomo-cycle-badge').textContent = `Ciclu ${state.pomoCycle}/${state.settings.pomoCycles}`;
    document.querySelectorAll('[data-pomo-phase]').forEach((b) => b.classList.toggle('active', b.dataset.pomoPhase === state.pomoPhase));

    document.getElementById('in-cd-custom').value = state.settings.countdownMin || 60;
    document.querySelectorAll('[data-cd]').forEach((b) => b.classList.toggle('active', Number(b.dataset.cd) === Number(state.settings.countdownMin)));

    // Context Pickers (User's Personal Tag + Core)
    const activeTag = getTagById(state.settings.activeTagId);
    document.getElementById('active-tag-dot').style.background = activeTag ? activeTag.color : '#64748b';
    const tagTxt = activeTag ? `${activeTag.emoji} ${activeTag.name}` : '✦ Fără tag';
    document.getElementById('active-tag-label').textContent = tagTxt;
    document.getElementById('zen-tag-label').textContent = tagTxt;

    const core = window.AstralEngine.getCoreById(state.settings.activeCoreId);
    document.getElementById('active-core-icon').textContent = core.icon;
    document.getElementById('active-core-label').textContent = core.name;

    const stage = document.getElementById('timer-stage');
    stage.dataset.state = (state.timerStatus === 'running' && isBreak) ? 'break' : state.timerStatus;

    document.getElementById('btn-start').classList.toggle('hidden', state.timerStatus !== 'idle');
    document.getElementById('btn-pause').classList.toggle('hidden', state.timerStatus !== 'running');
    document.getElementById('btn-resume').classList.toggle('hidden', state.timerStatus !== 'paused');
    document.getElementById('btn-finish').classList.toggle('hidden', state.timerStatus === 'idle');
    document.getElementById('btn-discard').classList.toggle('hidden', state.timerStatus === 'idle');
    document.getElementById('pause-pill').classList.toggle('hidden', state.timerStatus !== 'paused');

    document.getElementById('btn-start-txt').textContent = isBreak ? 'Începe pauza' : mode === 'pomodoro' ? 'Începe Pomodoro' : mode === 'countdown' ? 'Începe Deep Block' : 'Începe sesiunea';
    document.getElementById('btn-finish-txt').textContent = isBreak ? 'Sari pauza' : 'Salvează sesiunea';

    const stTxt = document.getElementById('status-text');
    const subTxt = document.getElementById('timer-sub');
    if (state.timerStatus === 'idle') {
      stTxt.textContent = isBreak ? 'PAUZĂ' : 'PREGĂTIT';
      subTxt.textContent = mode === 'flow' ? 'Cronometru progresiv · fără limită' : `Durată setată · ${Math.round(getTargetDurationMs() / 60000)} minute`;
    } else if (state.timerStatus === 'running') {
      stTxt.textContent = isBreak ? 'RECUPERARE' : 'FOCUS ACTIV';
      subTxt.textContent = document.getElementById('input-live-intention').value.trim() || `Început la ${formatClock(state.sessionStartIso)}`;
    } else {
      stTxt.textContent = 'ÎN PAUZĂ';
      subTxt.textContent = 'Timpul de studiu este oprit temporar';
    }

    tickTimer();
    renderDockSessions();
  }

  function renderDockSessions() {
    const key = state.selectedDateKey;
    const daySessions = state.sessions
      .filter((s) => s.date === key)
      .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));

    document.getElementById('selected-date-label').textContent = formatShortRoDate(key);
    document.getElementById('selected-date-iso').textContent = key;
    document.getElementById('btn-next-day').disabled = key >= state.todayKey;
    document.getElementById('btn-jump-today').classList.toggle('hidden', key === state.todayKey);
    document.getElementById('dock-sess-count').textContent = String(daySessions.length);

    const listEl = document.getElementById('sessions-list');
    listEl.innerHTML = '';
    if (!daySessions.length) {
      listEl.innerHTML = `
        <div class="empty-state">
          <div class="es-ic">💠</div>
          <h3>Nicio sesiune în această zi</h3>
          <p>Fiecare sesiune finalizată se salvează individual în contul tău.</p>
        </div>
      `;
    } else {
      daySessions.forEach((s) => {
        const tag = getTagById(s.tagId);
        const item = document.createElement('div');
        item.className = 'session-item';
        const tagChip = tag
          ? `<span class="sess-tag-chip" style="background:${esc(tag.color)}24;border-color:${esc(tag.color)}66;">${esc(tag.emoji)} ${esc(tag.name)}</span>`
          : '';
        const stars = s.rating ? `<span style="color:#fbbf24;font-size:10.5px;">${'★'.repeat(s.rating)}</span>` : '';
        item.innerHTML = `
          <div>${window.AstralEngine.renderCoreSvg(s.coreId || 'prism', 4, 32)}</div>
          <div class="sess-info">
            <div class="sess-top-line">
              <span class="sess-dur">${formatHuman(s.studySeconds)}</span>
              ${tagChip}
              ${stars}
            </div>
            <div class="sess-meta">${formatClock(s.startTime)} – ${formatClock(s.endTime)}${(s.pauseSeconds || 0) > 0 ? ` · pauze ${formatHuman(s.pauseSeconds)}` : ''}</div>
            ${(s.title || s.note) ? `<div class="sess-note-line">${esc(s.title || s.note)}</div>` : ''}
          </div>
          <button class="sess-del" title="Șterge sesiunea">✕</button>
        `;
        item.querySelector('.sess-del').addEventListener('click', async () => {
          state.sessions = state.sessions.filter((x) => x.id !== s.id);
          await deleteIndividualDoc('sessions', s.id);
          showToast('Sesiunea a fost ștearsă din contul tău.', 'info');
          renderAll();
        });
        listEl.appendChild(item);
      });
    }

    const total = daySessions.reduce((a, s) => a + (s.studySeconds || 0), 0);
    const pause = daySessions.reduce((a, s) => a + (s.pauseSeconds || 0), 0);
    document.getElementById('day-sum-total').textContent = formatHuman(total);
    document.getElementById('day-sum-avg').textContent = formatHuman(daySessions.length ? Math.round(total / daySessions.length) : 0);
    document.getElementById('day-sum-pause').textContent = formatHuman(pause);
  }

  // =========================================================================
  // VIEW 3: INDIVIDUAL TAG ARCHITECT
  // =========================================================================
  function renderTagsArchitect() {
    const grid = document.getElementById('user-tags-grid');
    grid.innerHTML = '';

    if (!state.tags.length) {
      grid.innerHTML = `
        <div class="card-panel glass" style="grid-column: 1 / -1; text-align:center; padding: 36px 20px;">
          <div style="font-size:36px;margin-bottom:8px;">🏷️</div>
          <h3>Încă nu ai creat niciun tag personal</h3>
          <p class="muted-note" style="max-width:480px;margin:6px auto 0;">
            Contul tău pornește complet curat, fără tag-uri globale impuse. Folosește formularul de mai sus pentru a-ți defini propriile materii, proiecte sau arii de interes!
          </p>
        </div>
      `;
      return;
    }

    const weekStart = shiftDateKey(state.todayKey, -6);
    state.tags.forEach((t) => {
      const tagSess = state.sessions.filter((s) => s.tagId === t.id);
      const totalSec = tagSess.reduce((a, s) => a + (s.studySeconds || 0), 0);
      const weekSec = tagSess.filter((s) => s.date >= weekStart).reduce((a, s) => a + (s.studySeconds || 0), 0);
      const targetSec = (t.weeklyTargetHours || 0) * 3600;
      const pct = targetSec > 0 ? Math.min(100, Math.round((weekSec / targetSec) * 100)) : 0;
      const rated = tagSess.filter((s) => s.rating > 0);
      const avgR = rated.length ? (rated.reduce((a, s) => a + s.rating, 0) / rated.length).toFixed(1) + '★' : '—';

      const card = document.createElement('div');
      card.className = 'utag-card glass';
      card.style.borderLeftColor = t.color;
      card.innerHTML = `
        <div class="utag-top">
          <div>
            <div class="utag-name"><span>${esc(t.emoji)}</span><span>${esc(t.name)}</span></div>
            ${t.group ? `<span class="utag-grp">${esc(t.group)}</span>` : ''}
          </div>
          <button class="sess-del" title="Șterge acest tag">✕</button>
        </div>

        <div>
          <div class="mrc-top" style="font-size:11.5px;margin-bottom:4px;">
            <span class="muted-note">Săptămâna aceasta</span>
            <strong>${formatHuman(weekSec)} / ${t.weeklyTargetHours || 0}h (${pct}%)</strong>
          </div>
          <div class="gp-track"><div class="gp-fill" style="width:${pct}%;background:${esc(t.color)}"></div></div>
        </div>

        <div class="utag-stats">
          <div><span>Total istoric</span><strong>${formatHuman(totalSec)}</strong></div>
          <div><span>Sesiuni</span><strong>${tagSess.length}</strong></div>
          <div><span>Focus mediu</span><strong>${avgR}</strong></div>
        </div>

        <div class="utag-actions">
          <button class="btn-subtle full-w btn-focus-tag">▶ Studiază pe acest Tag</button>
        </div>
      `;

      card.querySelector('.btn-focus-tag').addEventListener('click', () => {
        state.settings.activeTagId = t.id;
        saveIndividualProfile();
        switchView('focus');
        showToast(`Tag activat: ${t.emoji} ${t.name}`, 'success');
      });

      card.querySelector('.sess-del').addEventListener('click', async () => {
        state.tags = state.tags.filter((x) => x.id !== t.id);
        if (state.settings.activeTagId === t.id) state.settings.activeTagId = 'none';
        await deleteIndividualDoc('tags', t.id);
        saveIndividualProfile();
        renderAll();
        showToast('Tag șters din contul tău.', 'info');
      });

      grid.appendChild(card);
    });
  }

  // =========================================================================
  // VIEW 4: KANBAN PLANNER
  // =========================================================================
  function startFocusOnTask(tk) {
    if (tk.tagId && tk.tagId !== 'none') state.settings.activeTagId = tk.tagId;
    document.getElementById('input-live-intention').value = tk.title;
    if (tk.status === 'todo') {
      tk.status = 'doing';
      saveIndividualDoc('tasks', tk);
    }
    saveIndividualProfile();
    switchView('focus');
    showToast(`Pregătit de focus pe: „${tk.title}”`, 'success');
  }

  function renderKanban() {
    populateTagSelect(document.getElementById('kb-in-tag'), document.getElementById('kb-in-tag').value);

    const cols = {
      todo: document.getElementById('kb-col-todo'),
      doing: document.getElementById('kb-col-doing'),
      done: document.getElementById('kb-col-done')
    };
    Object.values(cols).forEach((c) => { c.innerHTML = ''; });

    const counts = { todo: 0, doing: 0, done: 0 };
    state.tasks.forEach((tk) => {
      const st = ['todo', 'doing', 'done'].includes(tk.status) ? tk.status : 'todo';
      counts[st]++;
      const tag = getTagById(tk.tagId);

      const card = document.createElement('div');
      card.className = 'kb-card';
      card.innerHTML = `
        <div class="kb-card-title">${esc(tk.title)}</div>
        <div class="kb-card-meta">
          ${tk.priority === 'high' ? '<span class="prio-high">🔥 Urgent</span>' : ''}
          ${tag ? `<span class="sess-tag-chip" style="background:${esc(tag.color)}22;border-color:${esc(tag.color)}66;">${esc(tag.emoji)} ${esc(tag.name)}</span>` : ''}
        </div>
        <div class="kb-card-btns">
          <div class="kb-move-btns">
            ${st !== 'todo' ? '<button class="icon-chip" data-mv="todo" title="Mută la De făcut">←</button>' : ''}
            ${st !== 'doing' ? '<button class="icon-chip" data-mv="doing" title="Mută În lucru">⚡</button>' : ''}
            ${st !== 'done' ? '<button class="icon-chip" data-mv="done" title="Marchează Finalizat">✓</button>' : ''}
          </div>
          <div style="display:flex;gap:5px;align-items:center;">
            ${st !== 'done' ? '<button class="link-btn btn-kb-focus">▶ Focus</button>' : ''}
            <button class="sess-del" title="Șterge">✕</button>
          </div>
        </div>
      `;

      card.querySelectorAll('[data-mv]').forEach((b) => {
        b.addEventListener('click', async () => {
          tk.status = b.dataset.mv;
          await saveIndividualDoc('tasks', tk);
          renderAll();
        });
      });
      const focusBtn = card.querySelector('.btn-kb-focus');
      if (focusBtn) focusBtn.addEventListener('click', () => startFocusOnTask(tk));

      card.querySelector('.sess-del').addEventListener('click', async () => {
        state.tasks = state.tasks.filter((x) => x.id !== tk.id);
        await deleteIndividualDoc('tasks', tk.id);
        renderAll();
      });

      cols[st].appendChild(card);
    });

    document.getElementById('kb-cnt-todo').textContent = String(counts.todo);
    document.getElementById('kb-cnt-doing').textContent = String(counts.doing);
    document.getElementById('kb-cnt-done').textContent = String(counts.done);
  }

  // =========================================================================
  // VIEW 5: INDIVIDUAL JOURNAL & STUDY NOTES
  // =========================================================================
  function renderNotes() {
    const q = document.getElementById('notes-search').value.trim().toLowerCase();
    const listEl = document.getElementById('notes-list');
    listEl.innerHTML = '';

    const filtered = state.notes.filter((n) => !q || (n.title || '').toLowerCase().includes(q) || (n.body || '').toLowerCase().includes(q));

    if (!state.activeNoteId && state.notes.length) {
      state.activeNoteId = state.notes[0].id;
    }

    filtered.forEach((n) => {
      const tag = getTagById(n.tagId);
      const btn = document.createElement('button');
      btn.className = `note-item-btn ${state.activeNoteId === n.id ? 'active' : ''}`;
      btn.innerHTML = `
        <strong>${esc(n.title || 'Notiță fără titlu')}</strong>
        <small>${tag ? `${esc(tag.emoji)} ${esc(tag.name)} · ` : ''}${new Date(n.updatedAt || Date.now()).toLocaleDateString('ro-RO')}</small>
      `;
      btn.addEventListener('click', () => {
        state.activeNoteId = n.id;
        renderNotes();
      });
      listEl.appendChild(btn);
    });

    const active = state.notes.find((n) => n.id === state.activeNoteId) || null;
    populateTagSelect(document.getElementById('note-edit-tag'), active ? active.tagId : 'none');
    document.getElementById('note-edit-title').value = active ? active.title : '';
    document.getElementById('note-edit-body').value = active ? active.body : '';
    document.getElementById('note-edit-title').disabled = !active;
    document.getElementById('note-edit-body').disabled = !active;
    document.getElementById('note-edit-tag').disabled = !active;
  }

  // =========================================================================
  // VIEW 6: ASTRAL CONSTELLATION & CORES
  // =========================================================================
  function renderAstralView() {
    const totalSec = state.sessions.reduce((a, s) => a + (s.studySeconds || 0), 0);
    const rank = window.AstralEngine.getRankInfo(totalSec);
    const streaks = computeStreaks();

    document.getElementById('astral-rank-badge').textContent = `Rg. ${rank.level}`;
    document.getElementById('astral-rank-title').textContent = rank.title;
    document.getElementById('astral-xp-fill').style.width = `${rank.pct}%`;
    document.getElementById('astral-xp-txt').textContent = `${rank.currentMin} / ${rank.neededMin} min până la Rg. ${rank.level + 1}`;
    document.getElementById('astral-stars-cnt').textContent = String(state.sessions.length);
    document.getElementById('astral-lumens-cnt').textContent = `⚡ ${state.lumens}`;
    document.getElementById('astral-hours-cnt').textContent = `${(totalSec / 3600).toFixed(1)}h`;

    const canvas = document.getElementById('constellation-canvas');
    const tip = document.getElementById('star-tooltip');
    setTimeout(() => {
      window.AstralEngine.drawConstellationMap(canvas, state.sessions, state.tags, (hit, cx, cy) => {
        if (!hit) { tip.classList.add('hidden'); return; }
        tip.classList.remove('hidden');
        tip.style.left = `${Math.min(window.innerWidth - 230, cx + 14)}px`;
        tip.style.top = `${Math.max(12, cy - 48)}px`;
        tip.innerHTML = `
          <strong>${esc(hit.tag.emoji)} ${esc(hit.tag.name)} · ${formatHuman(hit.sess.studySeconds)}</strong>
          <div style="color:#94a3b8;margin-top:2px;">${hit.sess.date} (${formatClock(hit.sess.startTime)})</div>
          ${hit.sess.title ? `<div style="color:#e2e8f0;margin-top:2px;">${esc(hit.sess.title)}</div>` : ''}
        `;
      });
    }, 30);

    // Cores Shop
    const shop = document.getElementById('cores-shop-grid');
    shop.innerHTML = '';
    window.AstralEngine.REACTOR_CORES.forEach((c) => {
      const unlocked = state.unlockedCores.includes(c.id) || c.cost === 0;
      const selected = state.settings.activeCoreId === c.id;
      const card = document.createElement('div');
      card.className = `species-card glass ${selected ? 'selected' : ''}`;
      card.innerHTML = `
        ${window.AstralEngine.renderCoreSvg(c.id, 4, 72)}
        <h3>${c.icon} ${c.name}</h3>
        <p>${c.desc}</p>
        <button class="${unlocked ? 'btn-subtle' : 'btn-mini-accent'} full-w">
          ${selected ? '✓ Activ în ceas' : unlocked ? 'Activează' : `Deblochează · ⚡ ${c.cost}`}
        </button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        if (unlocked) {
          state.settings.activeCoreId = c.id;
          state.lastCoreStageKey = '';
          saveIndividualProfile();
          renderAll();
          showToast(`${c.icon} ${c.name} activat!`, 'success');
        } else if (state.lumens >= c.cost) {
          state.lumens -= c.cost;
          state.unlockedCores.push(c.id);
          state.settings.activeCoreId = c.id;
          state.lastCoreStageKey = '';
          saveIndividualProfile();
          if (audio) audio.playSfx('complete');
          if (fx) fx.triggerBurst();
          renderAll();
          showToast(`🎉 Ai deblocat nucleul ${c.name}!`, 'success');
        } else {
          showToast(`Mai ai nevoie de ${c.cost - state.lumens} ⚡ Lumeni.`, 'error');
        }
      });
      shop.appendChild(card);
    });

    const trophies = window.AstralEngine.computeTrophies(state.sessions, state.tags, state.unlockedCores, streaks.best);
    document.getElementById('trophies-grid').innerHTML = trophies.map((t) => `
      <div class="ach-card glass ${t.unlocked ? 'unlocked' : ''}">
        <span class="ach-icon">${t.icon}</span>
        <div><strong>${t.title}</strong><small>${t.desc}</small></div>
      </div>
    `).join('');
  }

  // =========================================================================
  // VIEW 7 & 8: ANALYTICS PRO & TRANSCRIPT
  // =========================================================================
  function renderAnalyticsView() {
    const totalSec = state.sessions.reduce((a, s) => a + (s.studySeconds || 0), 0);
    const byDay = {};
    const byHour = new Array(24).fill(0);
    const byTag = {};

    state.sessions.forEach((s) => {
      byDay[s.date] = (byDay[s.date] || 0) + (s.studySeconds || 0);
      const tid = (s.tagId && getTagById(s.tagId)) ? s.tagId : 'none';
      byTag[tid] = (byTag[tid] || 0) + (s.studySeconds || 0);
      const dt = new Date(s.startTime);
      if (!Number.isNaN(dt.getTime())) byHour[dt.getHours()] += (s.studySeconds || 0);
    });

    const activeDays = Object.keys(byDay).length;
    const streaks = computeStreaks();
    const maxH = Math.max(...byHour);
    const peakIdx = maxH > 0 ? byHour.indexOf(maxH) : -1;
    const rated = state.sessions.filter((s) => s.rating > 0);
    const avgR = rated.length ? (rated.reduce((a, s) => a + s.rating, 0) / rated.length).toFixed(1) + ' ★' : '—';

    document.getElementById('an-total').textContent = formatHuman(totalSec);
    document.getElementById('an-sessions').textContent = `${state.sessions.length} sesiuni`;
    document.getElementById('an-streak').textContent = `${streaks.current} zile`;
    document.getElementById('an-best-streak').textContent = `Record: ${streaks.best} zile`;
    document.getElementById('an-avg').textContent = formatHuman(activeDays ? Math.round(totalSec / activeDays) : 0);
    document.getElementById('an-active-days').textContent = `${activeDays} zile active`;
    document.getElementById('an-peak-hour').textContent = peakIdx >= 0 ? `${pad2(peakIdx)}:00` : '--:--';
    document.getElementById('an-avg-rating').textContent = `Focus mediu: ${avgR}`;

    const heatEl = document.getElementById('heatmap-grid');
    heatEl.innerHTML = '';
    const end = parseDateKey(state.todayKey);
    const start = new Date(end); start.setDate(start.getDate() - 364);
    for (let i = 0; i < 365; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      const k = toDateKey(d);
      const sec = byDay[k] || 0;
      const m = sec / 60;
      const lvl = m <= 0 ? 0 : m < 30 ? 1 : m < 90 ? 2 : m < 180 ? 3 : 4;
      const c = document.createElement('div');
      c.className = `hm-cell l${lvl}`;
      c.title = `${k}: ${sec > 0 ? formatHuman(sec) : '0m'}`;
      heatEl.appendChild(c);
    }

    const tagBars = document.getElementById('an-tag-bars');
    const entries = Object.entries(byTag).sort((a, b) => b[1] - a[1]);
    tagBars.innerHTML = entries.length ? entries.map(([tid, sec]) => {
      const tm = getTagById(tid) || { name: 'Fără tag', emoji: '✦', color: '#64748b' };
      const pct = totalSec > 0 ? Math.round((sec / totalSec) * 100) : 0;
      return `
        <div class="an-tag-row">
          <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(tm.emoji)} ${esc(tm.name)}</span>
          <div class="an-tag-track"><div class="an-tag-fill" style="width:${Math.max(4, pct)}%;background:${esc(tm.color)}"></div></div>
          <strong style="text-align:right;font-size:11.5px;">${formatHuman(sec)}</strong>
        </div>
      `;
    }).join('') : '<p class="muted-note">Nicio sesiune înregistrată încă.</p>';

    const hChart = document.getElementById('an-hourly-chart');
    hChart.innerHTML = '';
    const hMax = Math.max(...byHour, 1);
    byHour.forEach((sec, hr) => {
      const col = document.createElement('div');
      col.className = 'mb-col';
      col.title = `${pad2(hr)}:00 — ${formatHuman(sec)}`;
      col.innerHTML = `<div class="mb-bar" style="height:${sec > 0 ? Math.max(6, Math.round((sec / hMax) * 100)) : 2}%"></div><small>${hr % 3 === 0 ? pad2(hr) : ''}</small>`;
      hChart.appendChild(col);
    });
  }

  function renderTranscriptView() {
    const sel = document.getElementById('tr-tag-filter');
    const prev = sel.value || 'all';
    sel.innerHTML = '<option value="all">Toate tag-urile mele</option><option value="none">✦ Fără tag</option>' +
      state.tags.map((t) => `<option value="${esc(t.id)}">${esc(t.emoji)} ${esc(t.name)}</option>`).join('');
    sel.value = Array.from(sel.options).some((o) => o.value === prev) ? prev : 'all';

    const doc = window.TranscriptExporter.buildTranscriptDocument({
      period: state.transcriptPeriod,
      customStart: document.getElementById('tr-start-date').value,
      customEnd: document.getElementById('tr-end-date').value,
      tagFilterId: sel.value,
      includeNotes: document.getElementById('chk-tr-notes').checked,
      allSessions: state.sessions,
      tags: state.tags,
      userProfile: state.user
    });
    document.getElementById('tr-preview-filename').textContent = doc.fileName;
    document.getElementById('transcript-preview-box').innerHTML = doc.html;
  }

  // =========================================================================
  // MEDIA (SPOTIFY + YOUTUBE) & CUSTOMIZATION
  // =========================================================================
  function renderMediaDock() {
    const chips = document.getElementById('spotify-presets');
    const allPl = [...DEFAULT_SPOTIFY_PLAYLISTS, ...(state.settings.spotifySaved || [])];
    chips.innerHTML = '';
    allPl.forEach((pl) => {
      const b = document.createElement('button');
      b.className = `sp-chip ${state.settings.spotifyCurrentUri === pl.uri ? 'active' : ''}`;
      b.textContent = pl.name;
      b.addEventListener('click', () => {
        state.settings.spotifyCurrentUri = pl.uri;
        saveIndividualProfile();
        renderMediaDock();
      });
      chips.appendChild(b);
    });

    const spWrap = document.getElementById('spotify-embed-wrap');
    const uri = state.settings.spotifyCurrentUri || DEFAULT_SPOTIFY_PLAYLISTS[0].uri;
    const spSrc = `https://open.spotify.com/embed/${uri}?utm_source=generator&theme=0`;
    if (!spWrap.querySelector('iframe') || spWrap.querySelector('iframe').src !== spSrc) {
      spWrap.innerHTML = `<iframe src="${spSrc}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
    }

    const ytWrap = document.getElementById('yt-embed-wrap');
    const ytId = state.settings.ytVideoId || 'jfKfPfyJRdk';
    const ytSrc = `https://www.youtube-nocookie.com/embed/${ytId}`;
    if (!ytWrap.querySelector('iframe') || ytWrap.querySelector('iframe').src !== ytSrc) {
      ytWrap.innerHTML = `<iframe src="${ytSrc}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>`;
    }
  }

  function applyCustomization() {
    const s = state.settings;
    const root = document.documentElement;
    root.style.setProperty('--accent-1', s.accent1);
    root.style.setProperty('--accent-2', s.accent2);
    root.style.setProperty('--accent-3', s.accent3);
    const [r, g, b] = window.SpecialEffectsEngine.hexToRgb(s.accent1);
    root.style.setProperty('--accent-glow', `rgba(${r},${g},${b},0.42)`);
    root.style.setProperty('--accent-soft', `rgba(${r},${g},${b},0.17)`);
    root.style.setProperty('--wp-blur', `${s.wpBlur}px`);
    root.style.setProperty('--wp-dim', (s.wpDim / 100).toFixed(2));
    root.style.setProperty('--glass-alpha', (s.glassOpacity / 100).toFixed(2));
    root.setAttribute('data-font', s.fontStyle || 'modern');
    root.setAttribute('data-ring', s.ringStyle || 'neon');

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
        fxMode: s.fxMode, rainOverlay: s.fxRainOverlay, intensity: s.fxIntensity,
        celebrationsEnabled: s.fxCelebrations, accentHex: s.accent1, secondaryHex: s.accent2, tertiaryHex: s.accent3
      });
    }

    document.getElementById('slider-wp-blur').value = s.wpBlur;
    document.getElementById('lbl-wp-blur').textContent = `${s.wpBlur}px`;
    document.getElementById('slider-wp-dim').value = s.wpDim;
    document.getElementById('lbl-wp-dim').textContent = `${s.wpDim}%`;
    document.getElementById('slider-glass-op').value = s.glassOpacity;
    document.getElementById('lbl-glass-op').textContent = `${s.glassOpacity}%`;
    document.getElementById('input-custom-accent').value = s.accent1;
    document.getElementById('slider-daily-goal').value = s.dailyGoalMin;
    document.getElementById('lbl-daily-goal').textContent = formatHuman(s.dailyGoalMin * 60);
    document.getElementById('chk-show-core').checked = Boolean(s.showCoreInTimer);
    document.getElementById('chk-rain-overlay').checked = Boolean(s.fxRainOverlay);
    document.getElementById('chk-celebrations').checked = Boolean(s.fxCelebrations);
    document.getElementById('quick-scratchpad').value = s.scratchpad || '';

    document.querySelectorAll('#font-style-group .seg-pill').forEach((x) => x.classList.toggle('active', x.dataset.font === s.fontStyle));
    document.querySelectorAll('#ring-style-group .seg-pill').forEach((x) => x.classList.toggle('active', x.dataset.ring === s.ringStyle));
    document.querySelectorAll('#fx-mode-grid .fx-card').forEach((x) => x.classList.toggle('active', x.dataset.fx === s.fxMode));
    document.querySelectorAll('#fx-intensity-group .seg-pill').forEach((x) => x.classList.toggle('active', x.dataset.intensity === s.fxIntensity));
    document.querySelectorAll('.wp-thumb').forEach((x) => x.classList.toggle('active', x.dataset.wp === s.wallpaperId));
    document.querySelectorAll('.pal-btn').forEach((x) => x.classList.toggle('active', x.dataset.pal === s.paletteId));
  }

  function buildCustomizeGalleries() {
    const wpGal = document.getElementById('wallpaper-gallery');
    wpGal.innerHTML = '';
    BUILTIN_WALLPAPERS.forEach((wp) => {
      const b = document.createElement('button');
      b.className = 'wp-thumb'; b.dataset.wp = wp.id; b.style.backgroundImage = wp.css;
      b.innerHTML = `<span>${wp.name}</span>`;
      b.addEventListener('click', () => { state.settings.wallpaperId = wp.id; applyCustomization(); saveIndividualProfile(); });
      wpGal.appendChild(b);
    });

    const palGrid = document.getElementById('palette-grid');
    palGrid.innerHTML = '';
    COLOR_PALETTES.forEach((p) => {
      const b = document.createElement('button');
      b.className = 'pal-btn'; b.dataset.pal = p.id;
      b.innerHTML = `<span class="pal-dot" style="background:linear-gradient(135deg,${p.a1},${p.a2})"></span><span>${p.name}</span>`;
      b.addEventListener('click', () => {
        state.settings.paletteId = p.id; state.settings.accent1 = p.a1; state.settings.accent2 = p.a2; state.settings.accent3 = p.a3;
        applyCustomization(); saveIndividualProfile();
      });
      palGrid.appendChild(b);
    });
  }

  // =========================================================================
  // AUDIO CHANNELS
  // =========================================================================
  function buildAudioChannels() {
    const list = document.getElementById('channels-list');
    list.innerHTML = '';
    CHANNELS_META.forEach((ch) => {
      const row = document.createElement('div');
      row.className = 'channel-row'; row.dataset.ch = ch.id;
      row.innerHTML = `
        <div class="ch-top">
          <button class="ch-toggle" type="button"><span>${ch.emoji}</span><div><div class="ch-name">${ch.name}</div><div class="ch-sub">${ch.sub}</div></div></button>
          <span class="ch-pct">0%</span>
        </div>
        <input type="range" class="styled-range" min="0" max="100" value="0" />
      `;
      const sl = row.querySelector('input');
      row.querySelector('.ch-toggle').addEventListener('click', () => {
        const next = (audio.levels[ch.id] || 0) > 0.01 ? 0 : 0.6;
        if (audio.muted && next > 0) audio.setMuted(false);
        audio.setChannelVolume(ch.id, next);
        state.settings.channels = { ...audio.levels }; saveIndividualProfile(); renderAudioUi();
      });
      sl.addEventListener('input', () => {
        const v = Number(sl.value) / 100;
        if (audio.muted && v > 0) audio.setMuted(false);
        audio.setChannelVolume(ch.id, v);
        state.settings.channels = { ...audio.levels }; saveIndividualProfile(); renderAudioUi();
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
    document.getElementById('quick-sound-label').textContent = playing ? `Activ: ${active.slice(0, 3).join(' + ')}` : 'Sunete oprite · Click pentru Ploaie & Focus';
  }

  // =========================================================================
  // VIEW ROUTER & GLOBAL RENDER
  // =========================================================================
  function switchView(viewId) {
    state.activeView = viewId;
    document.getElementById('topbar-view-title').textContent = VIEW_TITLES[viewId] || 'ChronoOS';
    document.querySelectorAll('.os-view').forEach((v) => v.classList.toggle('active', v.id === `view-${viewId}`));
    document.querySelectorAll('.sb-link, .mnav-btn').forEach((b) => b.classList.toggle('active', b.dataset.view === viewId));

    if (viewId === 'dashboard') renderDashboard();
    if (viewId === 'focus') renderFocusStudio();
    if (viewId === 'tags') renderTagsArchitect();
    if (viewId === 'kanban') renderKanban();
    if (viewId === 'notes') renderNotes();
    if (viewId === 'astral') renderAstralView();
    if (viewId === 'analytics') renderAnalyticsView();
    if (viewId === 'transcript') renderTranscriptView();
    if (viewId === 'customize') applyCustomization();
  }

  function renderAll() {
    renderHeaderAndSidebar();
    renderMediaDock();
    if (audio) renderAudioUi();
    switchView(state.activeView);
  }

  // =========================================================================
  // EVENTS
  // =========================================================================
  function bindEvents() {
    // Sidebar & Mobile Nav & Jump links
    document.querySelectorAll('.sb-link, .mnav-btn').forEach((b) => {
      b.addEventListener('click', () => switchView(b.dataset.view));
    });
    document.querySelectorAll('[data-jump-view]').forEach((b) => {
      b.addEventListener('click', () => switchView(b.dataset.jumpView));
    });
    document.getElementById('btn-dash-start-focus').addEventListener('click', () => switchView('focus'));
    document.getElementById('btn-dash-manage-tags').addEventListener('click', () => switchView('tags'));

    // Zen Mode
    const setZen = (flag) => {
      state.zenMode = flag;
      document.body.classList.toggle('zen-mode', flag);
      if (flag && state.activeView !== 'focus') switchView('focus');
    };
    document.getElementById('btn-zen').addEventListener('click', () => setZen(!state.zenMode));
    document.getElementById('btn-exit-zen').addEventListener('click', () => setZen(false));

    // Close modals
    document.querySelectorAll('[data-close-modal]').forEach((b) => {
      b.addEventListener('click', () => document.getElementById(b.dataset.closeModal).classList.add('hidden'));
    });
    document.querySelectorAll('.modal-backdrop').forEach((m) => {
      m.addEventListener('click', (e) => { if (e.target === m) m.classList.add('hidden'); });
    });

    // Auth Portal (Individual Accounts!)
    document.getElementById('btn-portal-toggle').addEventListener('click', () => {
      state.isRegisterMode = !state.isRegisterMode;
      document.getElementById('portal-name').classList.toggle('hidden', !state.isRegisterMode);
      document.getElementById('btn-portal-submit').textContent = state.isRegisterMode ? 'Creează contul meu individual' : 'Intră în contul meu';
      document.getElementById('btn-portal-toggle').textContent = state.isRegisterMode ? 'Ai deja cont? Intră în cont' : 'Nu ai cont încă? Creează cont individual gratuit';
    });

    const showPortalError = (msg) => {
      const box = document.getElementById('portal-error');
      box.textContent = msg; box.classList.remove('hidden');
    };

    document.getElementById('btn-portal-google').addEventListener('click', async () => {
      document.getElementById('portal-error').classList.add('hidden');
      try {
        await window.CloudSync.signInGoogle();
      } catch (err) {
        showPortalError(err && err.message ? err.message : 'Eroare la conectarea cu Google.');
      }
    });

    document.getElementById('btn-portal-submit').addEventListener('click', async () => {
      document.getElementById('portal-error').classList.add('hidden');
      const email = document.getElementById('portal-email').value.trim();
      const pass = document.getElementById('portal-pass').value;
      const name = document.getElementById('portal-name').value.trim();
      if (!email || pass.length < 6) {
        showPortalError('Introdu o adresă de email validă și o parolă de minim 6 caractere.');
        return;
      }
      try {
        if (state.isRegisterMode) await window.CloudSync.registerEmail(email, pass, name);
        else await window.CloudSync.signInEmail(email, pass);
      } catch (err) {
        showPortalError(err && err.message ? err.message : 'Autentificarea a eșuat.');
      }
    });

    document.getElementById('btn-portal-guest').addEventListener('click', async () => {
      state.guestActive = true;
      sessionStorage.setItem('chrono_guest_session', '1');
      await loadNamespacedCache(getActiveNamespace());
      document.getElementById('auth-portal').classList.add('hidden');
      document.getElementById('sb-sync-txt').textContent = 'Profil local izolat';
      applyCustomization();
      renderAll();
    });

    // Account Profile Modal & Switch User
    document.getElementById('btn-open-account').addEventListener('click', () => {
      const u = state.user;
      document.getElementById('acc-name').textContent = u ? (u.displayName || 'Cont Individual') : 'Profil Local Izolat';
      document.getElementById('acc-email').textContent = u ? (u.email || '') : 'Date stocate local pe acest dispozitiv';
      document.getElementById('acc-mode-badge').textContent = u ? '✓ Salvare individuală Google Cloud Firestore' : '⚡ Mod local izolat';
      document.getElementById('btn-acc-upgrade-cloud').classList.toggle('hidden', Boolean(u));
      document.getElementById('modal-account').classList.remove('hidden');
    });

    document.getElementById('btn-acc-upgrade-cloud').addEventListener('click', () => {
      document.getElementById('modal-account').classList.add('hidden');
      document.getElementById('auth-portal').classList.remove('hidden');
    });

    document.getElementById('btn-logout').addEventListener('click', async () => {
      if (state.timerStatus !== 'idle') resetTimerState();
      state.guestActive = false;
      sessionStorage.removeItem('chrono_guest_session');
      if (window.CloudSync && window.CloudSync.user) {
        await window.CloudSync.logout();
      }
      resetMemoryToBlank();
      document.getElementById('modal-account').classList.add('hidden');
      document.getElementById('auth-portal').classList.remove('hidden');
      showToast('Ai ieșit din cont. Spațiul a fost curățat.', 'info');
    });

    // 3 Timer Modes
    document.querySelectorAll('.eng-btn').forEach((b) => {
      b.addEventListener('click', () => {
        if (state.timerStatus !== 'idle') {
          showToast('Salvează sau anulează sesiunea activă înainte de a schimba modul.', 'info');
          return;
        }
        state.settings.mode = b.dataset.mode;
        state.pomoPhase = 'focus';
        saveIndividualProfile();
        renderFocusStudio();
      });
    });

    document.querySelectorAll('[data-pomo-phase]').forEach((b) => {
      b.addEventListener('click', () => {
        if (state.timerStatus !== 'idle') return;
        state.pomoPhase = b.dataset.pomoPhase;
        renderFocusStudio();
      });
    });

    document.querySelectorAll('[data-cd]').forEach((b) => {
      b.addEventListener('click', () => {
        if (state.timerStatus !== 'idle') return;
        state.settings.countdownMin = Number(b.dataset.cd);
        saveIndividualProfile();
        renderFocusStudio();
      });
    });
    document.getElementById('in-cd-custom').addEventListener('change', (e) => {
      if (state.timerStatus !== 'idle') return;
      state.settings.countdownMin = Math.max(5, Math.min(360, Number(e.target.value) || 60));
      saveIndividualProfile();
      renderFocusStudio();
    });

    // Pomodoro Settings Modal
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
      saveIndividualProfile();
      renderFocusStudio();
      document.getElementById('modal-pomo').classList.add('hidden');
    });

    // Timer buttons & Individual Session Save
    document.getElementById('btn-start').addEventListener('click', startTimer);
    document.getElementById('btn-pause').addEventListener('click', pauseTimer);
    document.getElementById('btn-resume').addEventListener('click', resumeTimer);
    document.getElementById('btn-finish').addEventListener('click', () => requestFinishSession(false));
    document.getElementById('btn-discard').addEventListener('click', () => {
      resetTimerState();
      if (audio) audio.setDucked(false);
      renderFocusStudio();
      showToast('Sesiunea nesalvată a fost anulată.', 'info');
    });
    document.getElementById('chk-instant-save').addEventListener('change', (e) => {
      state.settings.instantSave = e.target.checked;
      saveIndividualProfile();
    });

    document.querySelectorAll('#save-modal-stars button').forEach((b) => {
      b.addEventListener('click', () => updateStarButtons(Number(b.dataset.star)));
    });
    document.getElementById('btn-confirm-save-session').addEventListener('click', () => {
      if (!state.pendingSessionDraft) return;
      const d = state.pendingSessionDraft;
      d.tagId = document.getElementById('save-modal-tag').value || 'none';
      d.title = document.getElementById('save-modal-title').value.trim();
      d.note = document.getElementById('save-modal-note').value.trim();
      d.rating = state.selectedRating;
      state.settings.activeTagId = d.tagId;
      state.pendingSessionDraft = null;
      finalizeAndStoreSession(d);
    });

    // Manual Session Entry
    document.getElementById('btn-manual-session').addEventListener('click', () => {
      document.getElementById('man-date').value = state.todayKey;
      populateTagSelect(document.getElementById('man-tag'), state.settings.activeTagId);
      document.getElementById('man-title').value = '';
      document.getElementById('modal-manual-session').classList.remove('hidden');
    });
    document.getElementById('btn-save-manual').addEventListener('click', async () => {
      const date = document.getElementById('man-date').value || state.todayKey;
      const timeStr = document.getElementById('man-start').value || '10:00';
      const mins = Math.max(1, Math.min(600, Number(document.getElementById('man-mins').value) || 30));
      const startIso = new Date(`${date}T${timeStr}:00`).toISOString();
      const endIso = new Date(new Date(startIso).getTime() + mins * 60000).toISOString();
      const sess = {
        id: `sess-${Date.now()}-man`,
        date,
        startTime: startIso,
        endTime: endIso,
        studySeconds: mins * 60,
        pauseSeconds: 0,
        pauseCount: 0,
        mode: 'manual',
        tagId: document.getElementById('man-tag').value || 'none',
        coreId: state.settings.activeCoreId || 'prism',
        title: document.getElementById('man-title').value.trim(),
        note: '',
        rating: 5
      };
      state.lumens += mins * 2;
      state.sessions.push(sess);
      await saveIndividualDoc('sessions', sess);
      saveIndividualProfile();
      document.getElementById('modal-manual-session').classList.add('hidden');
      renderAll();
      showToast(`✦ Sesiune manuală (${mins}m) salvată în contul tău!`, 'success');
    });

    // Tag & Core Pickers
    document.getElementById('btn-pick-tag').addEventListener('click', () => {
      const list = document.getElementById('modal-tag-list');
      list.innerHTML = '';
      const addOpt = (id, emoji, name, color) => {
        const b = document.createElement('button');
        b.className = `picker-item ${state.settings.activeTagId === id ? 'active' : ''}`;
        b.innerHTML = `<span style="display:flex;align-items:center;gap:8px;"><span class="dot-sm" style="background:${esc(color)}"></span><span>${esc(emoji)} ${esc(name)}</span></span><span>${state.settings.activeTagId === id ? '✓' : ''}</span>`;
        b.addEventListener('click', () => {
          state.settings.activeTagId = id;
          saveIndividualProfile();
          renderFocusStudio();
          document.getElementById('modal-tag-picker').classList.add('hidden');
        });
        list.appendChild(b);
      };
      addOpt('none', '✦', 'Fără tag', '#64748b');
      state.tags.forEach((t) => addOpt(t.id, t.emoji, t.name, t.color));
      document.getElementById('modal-tag-picker').classList.remove('hidden');
    });

    document.getElementById('btn-quick-create-tag').addEventListener('click', async () => {
      const name = document.getElementById('quick-tag-name').value.trim();
      if (!name) return;
      const tag = {
        id: `utag-${Date.now()}`,
        name,
        emoji: document.getElementById('quick-tag-emoji').value.trim() || '🏷️',
        color: document.getElementById('quick-tag-color').value || '#06b6d4',
        group: '',
        weeklyTargetHours: 5,
        createdAt: Date.now()
      };
      state.tags.push(tag);
      state.settings.activeTagId = tag.id;
      document.getElementById('quick-tag-name').value = '';
      await saveIndividualDoc('tags', tag);
      saveIndividualProfile();
      document.getElementById('modal-tag-picker').classList.add('hidden');
      renderAll();
      showToast(`Tag personal creat: ${tag.emoji} ${tag.name}`, 'success');
    });

    document.getElementById('btn-pick-core').addEventListener('click', () => {
      const grid = document.getElementById('modal-core-grid');
      grid.innerHTML = '';
      window.AstralEngine.REACTOR_CORES.forEach((c) => {
        const unlocked = state.unlockedCores.includes(c.id) || c.cost === 0;
        const active = state.settings.activeCoreId === c.id;
        const b = document.createElement('button');
        b.className = `tp-tree-btn ${active ? 'active' : ''}`;
        b.innerHTML = `${window.AstralEngine.renderCoreSvg(c.id, 4, 58)}<strong>${c.name}</strong><small>${active ? '✓ Activ' : unlocked ? 'Disponibil' : `🔒 ⚡ ${c.cost}`}</small>`;
        b.addEventListener('click', () => {
          if (unlocked) {
            state.settings.activeCoreId = c.id; state.lastCoreStageKey = '';
            saveIndividualProfile(); renderFocusStudio();
            document.getElementById('modal-core-picker').classList.add('hidden');
          } else {
            document.getElementById('modal-core-picker').classList.add('hidden');
            switchView('astral');
          }
        });
        grid.appendChild(b);
      });
      document.getElementById('modal-core-picker').classList.remove('hidden');
    });

    // Individual Tag Architect Form
    document.querySelectorAll('#emoji-quick-bar button').forEach((b) => {
      b.addEventListener('click', () => { document.getElementById('tag-in-emoji').value = b.textContent; });
    });
    document.getElementById('btn-create-tag-main').addEventListener('click', async () => {
      const name = document.getElementById('tag-in-name').value.trim();
      if (!name) { showToast('Introdu un nume pentru tag-ul tău.', 'error'); return; }
      const tag = {
        id: `utag-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name,
        emoji: document.getElementById('tag-in-emoji').value.trim() || '📚',
        group: document.getElementById('tag-in-group').value.trim(),
        weeklyTargetHours: Math.max(0, Number(document.getElementById('tag-in-target').value) || 5),
        color: document.getElementById('tag-in-color').value || '#6366f1',
        createdAt: Date.now()
      };
      state.tags.push(tag);
      document.getElementById('tag-in-name').value = '';
      await saveIndividualDoc('tags', tag);
      renderAll();
      showToast(`Tag-ul „${tag.name}” a fost salvat în contul tău!`, 'success');
    });

    // Kanban Add
    const addKbTask = async () => {
      const inp = document.getElementById('kb-in-title');
      const title = inp.value.trim();
      if (!title) return;
      const tk = {
        id: `tk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        tagId: document.getElementById('kb-in-tag').value || 'none',
        priority: document.getElementById('kb-in-prio').value || 'normal',
        status: 'todo',
        createdAt: Date.now()
      };
      state.tasks.unshift(tk);
      inp.value = '';
      await saveIndividualDoc('tasks', tk);
      renderAll();
    };
    document.getElementById('btn-kb-add').addEventListener('click', addKbTask);
    document.getElementById('kb-in-title').addEventListener('keydown', (e) => { if (e.key === 'Enter') addKbTask(); });

    // Notes CRUD
    document.getElementById('btn-new-note').addEventListener('click', async () => {
      const note = {
        id: `nt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: 'Notiță nouă de studiu',
        body: '',
        tagId: state.settings.activeTagId || 'none',
        updatedAt: Date.now()
      };
      state.notes.unshift(note);
      state.activeNoteId = note.id;
      await saveIndividualDoc('notes', note);
      renderAll();
    });
    document.getElementById('notes-search').addEventListener('input', renderNotes);

    const scheduleNoteSave = () => {
      const n = state.notes.find((x) => x.id === state.activeNoteId);
      if (!n) return;
      n.title = document.getElementById('note-edit-title').value;
      n.body = document.getElementById('note-edit-body').value;
      n.tagId = document.getElementById('note-edit-tag').value || 'none';
      n.updatedAt = Date.now();
      document.getElementById('note-save-status').textContent = 'Se salvează...';
      clearTimeout(noteSaveTimer);
      noteSaveTimer = setTimeout(async () => {
        await saveIndividualDoc('notes', n);
        document.getElementById('note-save-status').textContent = '✓ Salvat individual';
        renderNotes();
      }, 400);
    };
    ['note-edit-title', 'note-edit-body', 'note-edit-tag'].forEach((id) => {
      document.getElementById(id).addEventListener('input', scheduleNoteSave);
    });
    document.getElementById('btn-delete-note').addEventListener('click', async () => {
      if (!state.activeNoteId) return;
      const id = state.activeNoteId;
      state.notes = state.notes.filter((x) => x.id !== id);
      state.activeNoteId = state.notes[0] ? state.notes[0].id : null;
      await deleteIndividualDoc('notes', id);
      renderAll();
    });

    // Studio Dock Tabs & Scratchpad
    document.querySelectorAll('.dtab').forEach((b) => {
      b.addEventListener('click', () => {
        document.querySelectorAll('.dtab').forEach((x) => x.classList.toggle('active', x === b));
        document.querySelectorAll('.dock-pane').forEach((p) => p.classList.toggle('active', p.id === `dpane-${b.dataset.dtab}`));
      });
    });
    document.getElementById('quick-scratchpad').addEventListener('input', (e) => {
      state.settings.scratchpad = e.target.value;
      saveIndividualProfile();
    });
    document.getElementById('btn-promote-scratch').addEventListener('click', async () => {
      const txt = document.getElementById('quick-scratchpad').value.trim();
      if (!txt) return;
      const note = {
        id: `nt-${Date.now()}`,
        title: `Ciornă Sesiune (${state.todayKey})`,
        body: txt,
        tagId: state.settings.activeTagId || 'none',
        updatedAt: Date.now()
      };
      state.notes.unshift(note);
      state.settings.scratchpad = '';
      document.getElementById('quick-scratchpad').value = '';
      await saveIndividualDoc('notes', note);
      saveIndividualProfile();
      renderHeaderAndSidebar();
      showToast('📝 Ciorna a fost salvată în Jurnalul tău!', 'success');
    });

    // Dock Sessions Date Nav & Quick Day PDF
    document.getElementById('btn-prev-day').addEventListener('click', () => { state.selectedDateKey = shiftDateKey(state.selectedDateKey, -1); renderDockSessions(); });
    document.getElementById('btn-next-day').addEventListener('click', () => { if (state.selectedDateKey < state.todayKey) { state.selectedDateKey = shiftDateKey(state.selectedDateKey, 1); renderDockSessions(); } });
    document.getElementById('btn-jump-today').addEventListener('click', () => { state.selectedDateKey = state.todayKey; renderDockSessions(); });
    document.getElementById('btn-quick-day-pdf').addEventListener('click', async () => {
      await window.TranscriptExporter.downloadPdf({
        period: 'custom', customStart: state.selectedDateKey, customEnd: state.selectedDateKey,
        tagFilterId: 'all', includeNotes: true, allSessions: state.sessions, tags: state.tags, userProfile: state.user
      });
      if (audio) audio.playSfx('export');
    });

    // Media Switcher (Spotify / YouTube)
    document.querySelectorAll('[data-mediamode]').forEach((b) => {
      b.addEventListener('click', () => {
        document.querySelectorAll('[data-mediamode]').forEach((x) => x.classList.toggle('active', x === b));
        const m = b.dataset.mediamode;
        document.getElementById('media-spotify-box').classList.toggle('hidden', m !== 'spotify');
        document.getElementById('media-youtube-box').classList.toggle('hidden', m !== 'youtube');
      });
    });
    document.getElementById('btn-add-spotify').addEventListener('click', () => {
      const uri = parseSpotifyUri(document.getElementById('input-spotify-url').value);
      if (!uri) { showToast('Link Spotify invalid.', 'error'); return; }
      state.settings.spotifyCurrentUri = uri;
      if (!state.settings.spotifySaved) state.settings.spotifySaved = [];
      if (!state.settings.spotifySaved.some((x) => x.uri === uri)) {
        state.settings.spotifySaved.push({ name: `🎵 Mix #${state.settings.spotifySaved.length + 1}`, uri });
      }
      document.getElementById('input-spotify-url').value = '';
      saveIndividualProfile(); renderMediaDock();
    });
    document.getElementById('btn-load-yt').addEventListener('click', () => {
      const id = parseYouTubeId(document.getElementById('input-yt-url').value);
      if (!id) { showToast('Link YouTube invalid.', 'error'); return; }
      state.settings.ytVideoId = id;
      document.getElementById('input-yt-url').value = '';
      saveIndividualProfile(); renderMediaDock();
    });
    document.querySelectorAll('[data-yt]').forEach((b) => {
      b.addEventListener('click', () => { state.settings.ytVideoId = b.dataset.yt; saveIndividualProfile(); renderMediaDock(); });
    });

    // Spotify OAuth
    document.getElementById('btn-spotify-connect').addEventListener('click', () => {
      document.getElementById('spotify-redirect-uri').textContent = `${window.location.origin}${window.location.pathname}`;
      document.getElementById('input-spotify-client-id').value = state.settings.spotifyClientId || '';
      document.getElementById('modal-spotify-oauth').classList.remove('hidden');
    });
    document.getElementById('btn-start-spotify-oauth').addEventListener('click', async () => {
      const cid = document.getElementById('input-spotify-client-id').value.trim();
      if (cid.length < 16) return;
      state.settings.spotifyClientId = cid; saveIndividualProfile();
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
      const verifier = Array.from(crypto.getRandomValues(new Uint8Array(64)), (x) => chars[x % chars.length]).join('');
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
      const challenge = btoa(String.fromCharCode(...new Uint8Array(digest))).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
      const redirectUri = `${window.location.origin}${window.location.pathname}`;
      sessionStorage.setItem('sp_pkce_verifier', verifier);
      sessionStorage.setItem('sp_pkce_client', cid);
      window.location.href = `https://accounts.spotify.com/authorize?${new URLSearchParams({
        client_id: cid, response_type: 'code', redirect_uri: redirectUri, code_challenge_method: 'S256', code_challenge: challenge,
        scope: 'playlist-read-private playlist-read-collaborative'
      })}`;
    });

    // Audio Mixer
    const toggleMute = () => { audio.setMuted(!audio.muted); renderAudioUi(); };
    document.getElementById('btn-master-mute').addEventListener('click', toggleMute);
    document.getElementById('btn-zen-mute').addEventListener('click', toggleMute);
    document.getElementById('btn-quick-sound').addEventListener('click', () => {
      if (audio.hasActiveAmbient() && !audio.muted) audio.setMuted(true);
      else if (audio.hasActiveAmbient() && audio.muted) audio.setMuted(false);
      else {
        audio.setMuted(false);
        const sv = state.settings.channels || {};
        audio.applyPreset(Object.values(sv).some((v) => v > 0.01) ? sv : SOUND_PRESETS['rain-focus']);
        state.settings.channels = { ...audio.levels }; saveIndividualProfile();
      }
      renderAudioUi();
    });
    document.getElementById('slider-master').addEventListener('input', (e) => {
      const v = Number(e.target.value) / 100;
      document.getElementById('master-vol-pct').textContent = `${e.target.value}%`;
      audio.setMasterVolume(v); state.settings.masterVolume = v; saveIndividualProfile(); renderAudioUi();
    });
    document.querySelectorAll('.preset-chip[data-preset]').forEach((c) => {
      c.addEventListener('click', () => {
        if (c.dataset.preset === 'silence') audio.stopAllAmbient();
        else { audio.setMuted(false); audio.applyPreset(SOUND_PRESETS[c.dataset.preset]); }
        state.settings.channels = { ...audio.levels }; saveIndividualProfile(); renderAudioUi();
      });
    });
    document.querySelectorAll('.bin-pill').forEach((p) => {
      p.addEventListener('click', () => {
        document.querySelectorAll('.bin-pill').forEach((x) => x.classList.toggle('active', x === p));
        audio.setBinauralMode(p.dataset.binaural); state.settings.binauralMode = p.dataset.binaural; saveIndividualProfile();
      });
    });
    document.getElementById('chk-duck-pause').addEventListener('change', (e) => { state.settings.audioDuckOnPause = e.target.checked; saveIndividualProfile(); });
    document.getElementById('chk-sfx').addEventListener('change', (e) => { state.settings.sfxEnabled = e.target.checked; audio.setSfxEnabled(e.target.checked); saveIndividualProfile(); });

    // Transcript & Backup
    document.querySelectorAll('#transcript-period-pills .seg-pill').forEach((b) => {
      b.addEventListener('click', () => {
        state.transcriptPeriod = b.dataset.period;
        document.querySelectorAll('#transcript-period-pills .seg-pill').forEach((x) => x.classList.toggle('active', x === b));
        document.getElementById('transcript-custom-dates').classList.toggle('hidden', state.transcriptPeriod !== 'custom');
        renderTranscriptView();
      });
    });
    ['tr-start-date', 'tr-end-date', 'tr-tag-filter', 'chk-tr-notes'].forEach((id) => {
      document.getElementById(id).addEventListener('change', renderTranscriptView);
    });
    const getTrOpts = () => ({
      period: state.transcriptPeriod,
      customStart: document.getElementById('tr-start-date').value,
      customEnd: document.getElementById('tr-end-date').value,
      tagFilterId: document.getElementById('tr-tag-filter').value,
      includeNotes: document.getElementById('chk-tr-notes').checked,
      allSessions: state.sessions, tags: state.tags, userProfile: state.user
    });
    document.getElementById('btn-download-transcript-pdf').addEventListener('click', async () => {
      const res = await window.TranscriptExporter.downloadPdf(getTrOpts());
      if (audio) audio.playSfx('export');
      showToast(`📥 Transcript salvat: ${res.fileName}`, 'success');
    });
    document.getElementById('btn-print-transcript-pdf').addEventListener('click', () => window.TranscriptExporter.openPrintView(getTrOpts()));
    document.getElementById('btn-download-csv').addEventListener('click', () => window.TranscriptExporter.downloadCsv(getTrOpts()));
    document.getElementById('btn-export-json').addEventListener('click', () => {
      window.TranscriptExporter.exportJsonBackup({
        exportedAt: new Date().toISOString(),
        tags: state.tags, sessions: state.sessions, tasks: state.tasks, notes: state.notes,
        lumens: state.lumens, unlockedCores: state.unlockedCores, settings: state.settings
      });
    });

    // Customize Studio
    document.getElementById('input-wp-file').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const rd = new FileReader();
      rd.onload = async () => {
        state.customWallpaperBlob = rd.result;
        state.settings.wallpaperId = 'custom-upload';
        if (window.WallpaperDB) await window.WallpaperDB.save(getActiveNamespace(), rd.result);
        applyCustomization(); saveIndividualProfile();
        showToast('🖼️ Wallpaper salvat în profilul tău!', 'success');
      };
      rd.readAsDataURL(f);
    });
    document.getElementById('btn-wp-url').addEventListener('click', () => {
      const u = document.getElementById('input-wp-url').value.trim();
      if (!u) return;
      state.settings.customWallpaperUrl = u; state.settings.wallpaperId = 'custom-url';
      applyCustomization(); saveIndividualProfile();
    });
    document.getElementById('btn-wp-clear').addEventListener('click', async () => {
      state.settings.wallpaperId = 'aurora-hills'; state.customWallpaperBlob = null;
      if (window.WallpaperDB) await window.WallpaperDB.clear(getActiveNamespace());
      applyCustomization(); saveIndividualProfile();
    });
    document.getElementById('slider-wp-blur').addEventListener('input', (e) => { state.settings.wpBlur = Number(e.target.value); applyCustomization(); saveIndividualProfile(); });
    document.getElementById('slider-wp-dim').addEventListener('input', (e) => { state.settings.wpDim = Number(e.target.value); applyCustomization(); saveIndividualProfile(); });
    document.getElementById('slider-glass-op').addEventListener('input', (e) => { state.settings.glassOpacity = Number(e.target.value); applyCustomization(); saveIndividualProfile(); });
    document.getElementById('input-custom-accent').addEventListener('input', (e) => {
      const hex = e.target.value;
      state.settings.paletteId = 'custom';
      state.settings.accent1 = hex; state.settings.accent2 = shiftHexHue(hex, 42); state.settings.accent3 = shiftHexHue(hex, -36);
      applyCustomization(); saveIndividualProfile();
    });
    document.querySelectorAll('#font-style-group .seg-pill').forEach((b) => { b.addEventListener('click', () => { state.settings.fontStyle = b.dataset.font; applyCustomization(); saveIndividualProfile(); }); });
    document.querySelectorAll('#ring-style-group .seg-pill').forEach((b) => { b.addEventListener('click', () => { state.settings.ringStyle = b.dataset.ring; applyCustomization(); saveIndividualProfile(); }); });
    document.getElementById('slider-daily-goal').addEventListener('input', (e) => { state.settings.dailyGoalMin = Number(e.target.value); applyCustomization(); tickTimer(); saveIndividualProfile(); });
    document.getElementById('chk-show-core').addEventListener('change', (e) => { state.settings.showCoreInTimer = e.target.checked; state.lastCoreStageKey = ''; tickTimer(); saveIndividualProfile(); });
    document.querySelectorAll('#fx-mode-grid .fx-card').forEach((b) => { b.addEventListener('click', () => { state.settings.fxMode = b.dataset.fx; applyCustomization(); saveIndividualProfile(); }); });
    document.querySelectorAll('#fx-intensity-group .seg-pill').forEach((b) => { b.addEventListener('click', () => { state.settings.fxIntensity = b.dataset.intensity; applyCustomization(); saveIndividualProfile(); }); });
    document.getElementById('chk-rain-overlay').addEventListener('change', (e) => { state.settings.fxRainOverlay = e.target.checked; applyCustomization(); saveIndividualProfile(); });
    document.getElementById('chk-celebrations').addEventListener('change', (e) => { state.settings.fxCelebrations = e.target.checked; applyCustomization(); saveIndividualProfile(); });
    document.getElementById('btn-test-burst').addEventListener('click', () => { fx.triggerBurst(); audio.playSfx('complete'); });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (!document.getElementById('auth-portal').classList.contains('hidden')) return;
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      const anyModal = Array.from(document.querySelectorAll('.modal-backdrop')).some((m) => !m.classList.contains('hidden'));
      if (anyModal) {
        if (e.key === 'Escape') document.querySelectorAll('.modal-backdrop').forEach((m) => m.classList.add('hidden'));
        return;
      }
      if (e.code === 'Space' && state.activeView === 'focus') {
        e.preventDefault();
        if (state.timerStatus === 'idle') startTimer();
        else if (state.timerStatus === 'running') pauseTimer();
        else resumeTimer();
      } else if (e.code === 'Enter' && state.activeView === 'focus' && state.timerStatus !== 'idle') {
        e.preventDefault();
        requestFinishSession(false);
      } else if (e.key === 'm' || e.key === 'M') {
        audio.setMuted(!audio.muted); renderAudioUi();
      } else if (e.key === 'z' || e.key === 'Z') {
        setZen(!state.zenMode);
      } else if (e.key === 'Escape' && state.zenMode) {
        setZen(false);
      }
    });
  }

  // =========================================================================
  // CLOUD SYNC BINDING (STRICT INDIVIDUAL PER-USER ISOLATION)
  // =========================================================================
  function connectCloud() {
    if (!window.CloudSync) return;
    window.CloudSync.init({
      onSyncStatus: (status, label) => {
        document.getElementById('sync-dot').className = `sync-dot ${status}`;
        document.getElementById('sb-sync-txt').textContent = label;
      },
      onAuthReady: async (user) => {
        state.user = user;
        if (user) {
          state.guestActive = false;
          document.getElementById('auth-portal').classList.add('hidden');
          await loadNamespacedCache(`u_${user.uid}`);
          applyCustomization();
          renderAll();
        } else if (sessionStorage.getItem('chrono_guest_session') === '1') {
          state.guestActive = true;
          document.getElementById('auth-portal').classList.add('hidden');
          await loadNamespacedCache(getActiveNamespace());
          applyCustomization();
          renderAll();
        } else {
          resetMemoryToBlank();
          document.getElementById('auth-portal').classList.remove('hidden');
          applyCustomization();
          renderAll();
        }
      },
      onProfileSync: (p) => {
        if (!p) return;
        if (typeof p.lumens === 'number') state.lumens = p.lumens;
        if (Array.isArray(p.unlockedCores)) state.unlockedCores = p.unlockedCores;
        if (p.settings) state.settings = { ...DEFAULT_SETTINGS, ...state.settings, ...p.settings };
        applyCustomization();
        renderAll();
      },
      onTagsSync: (tags) => {
        state.tags = tags;
        cacheCollectionLocally('tags', tags);
        renderAll();
      },
      onSessionsSync: (sessions) => {
        state.sessions = sessions;
        cacheCollectionLocally('sessions', sessions);
        renderAll();
      },
      onTasksSync: (tasks) => {
        state.tasks = tasks;
        cacheCollectionLocally('tasks', tasks);
        renderAll();
      },
      onNotesSync: (notes) => {
        state.notes = notes;
        cacheCollectionLocally('notes', notes);
        if (state.activeView === 'notes') renderNotes();
        renderHeaderAndSidebar();
      }
    });
  }

  // =========================================================================
  // INIT
  // =========================================================================
  function init() {
    document.getElementById('tr-start-date').value = shiftDateKey(state.todayKey, -30);
    document.getElementById('tr-end-date').value = state.todayKey;

    audio = new window.AmbientAudioEngine();
    fx = new window.SpecialEffectsEngine(
      document.getElementById('fx-canvas'),
      document.getElementById('viz-canvas')
    );
    fx.setAudioProvider(() => audio.getVisualizerData());
    audio.setOnThunder(() => fx.triggerLightning());

    buildAudioChannels();
    buildCustomizeGalleries();
    bindEvents();
    applyCustomization();
    renderAll();

    if (window.CloudSync) connectCloud();
    else window.addEventListener('cloudsync-ready', connectCloud, { once: true });

    setInterval(tickTimer, 200);
  }

  window.addEventListener('DOMContentLoaded', init);
})();
