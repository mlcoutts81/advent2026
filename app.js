/* ==========================================================================
   Scottish Primary EdTech Advent Calendar — app.js
   Zero-dependency, Tool-Agnostic Vanilla JS: Date Locks, Teacher Preview PIN,
   LocalStorage, WCAG AA Focus Management, Web Speech, Confetti & Mini-Widgets
   ========================================================================== */

(function () {
  'use strict';

  const TEACHER_PIN = '1234';
  const STORAGE_KEYS = {
    opened: 'scotEdTechAdvent_openedDoors_v1',
    completed: 'scotEdTechAdvent_completedDays_v1',
    dyslexic: 'scotEdTechAdvent_dyslexicFont_v1',
    snow: 'scotEdTechAdvent_snowfall_v1',
    teacherSession: 'scotEdTechAdvent_teacherPreview_v1'
  };

  const WIDGET_TITLES = {
    'workshop-cipher': 'Interactive Lab: Caesar Cipher Wheel (+3) & Passphrase Builder',
    'binary-pixel-grid': 'Interactive Lab: 8×8 Binary Pixel Grid & Mirror Symmetry',
    'block-sorter': 'Interactive Lab: Sleigh Autopilot Block-Code Sorter',
    'teleprompter': 'Interactive Lab: News Teleprompter & Headline Scroller',
    'led-badge-sim': 'Interactive Lab: 5×5 Wearable LED Badge Matrix',
    'cyber-quiz': 'Interactive Lab: Cyber Resilience Scenario Quiz',
    'shake-simulator': 'Interactive Lab: Virtual 5×5 LED Shake Simulator',
    'binary-baubles': 'Interactive Lab: 5-Bit Binary Baubles Counter',
    'melody-maker': 'Interactive Lab: 8-Step Pentatonic Chime Sequencer',
    'spot-ai-elf': 'Interactive Lab: Human vs. AI Detective (3-Round Card Flip)'
  };

  const state = {
    challenges: [],
    openedDoors: new Set(),
    completedDays: new Set(),
    dyslexicFont: false,
    snowEnabled: true,
    teacherPreview: false,
    activeModality: 'all',
    activeDay: null,
    lastFocusedElement: null,
    pinTriggerElement: null,
    resetTriggerElement: null,
    activeWidgetCleanup: null,
    toastTimer: null
  };

  function getModalityMeta(modality) {
    switch (modality) {
      case 'Unplugged / No Device':
        return { theme: 'unplugged', icon: '🧩', label: 'Unplugged / No Device' };
      case 'Any Web Browser':
        return { theme: 'browser', icon: '🌐', label: 'Any Web Browser' };
      case 'Camera / Mic':
        return { theme: 'media', icon: '🎙️', label: 'Camera / Mic' };
      case 'Coding / Logic':
        return { theme: 'coding', icon: '💻', label: 'Coding / Logic' };
      default:
        return { theme: 'browser', icon: '✨', label: modality || 'Any Web Browser' };
    }
  }

  /* ---------- Self-Contained Scoped Styles for Interactive Mini-Widgets ---------- */
  function injectExtraWidgetStyles() {
    if (document.getElementById('advent-extra-widget-styles')) return;
    const styleEl = document.createElement('style');
    styleEl.id = 'advent-extra-widget-styles';
    styleEl.textContent = [
      '.widget-subpanel { margin-top: 1rem; padding-top: 1rem; border-top: 1px dashed rgba(245, 196, 81, 0.35); }',
      '.widget-subtitle { margin: 0 0 0.55rem; font-size: 1rem; color: var(--gold-bright); }',
      '.alpha-map-strip { padding: 0.55rem 0.75rem; background: #050d1c; border: 1px solid rgba(125, 211, 252, 0.28); border-radius: 8px; font-family: var(--font-mono); font-size: 0.82rem; color: var(--ice-blue); overflow-x: auto; white-space: nowrap; }',
      '.shift-num-input { width: 76px; min-height: 48px; padding: 0.45rem; border-radius: 8px; border: 1px solid var(--border-subtle); background: #071225; color: var(--gold-bright); font-family: var(--font-mono); font-size: 1.05rem; font-weight: 800; text-align: center; }',
      '.binary-cell { font-family: var(--font-mono); font-size: 0.95rem; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; }',
      '.binary-cell.bit-0 { background: #0b1933; color: #9fb5d6; border-color: rgba(159, 181, 214, 0.28); }',
      '.binary-cell.bit-1 { background: #f8fafc; color: #081226; border-color: #ffffff; box-shadow: 0 0 8px rgba(248, 250, 252, 0.45); }',
      '.binary-rows-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(158px, 1fr)); gap: 0.4rem 0.85rem; margin-top: 0.85rem; padding: 0.75rem 0.9rem; background: #060e1d; border-radius: 8px; border: 1px solid rgba(125, 211, 252, 0.3); font-family: var(--font-mono); font-size: 0.85rem; color: var(--ice-blue); }',
      '.binary-row-highlight { color: var(--gold-bright); font-weight: 800; }',
      '.prompter-monitor { position: relative; background: #040a16; border: 2px solid var(--gold-mid); border-radius: 12px; overflow: hidden; margin-bottom: 0.85rem; }',
      '.prompter-statusbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem; padding: 0.45rem 0.85rem; background: #0b1933; border-bottom: 1px solid rgba(245, 196, 81, 0.3); font-family: var(--font-mono); font-size: 0.85rem; font-weight: 700; }',
      '.on-air-pill { padding: 0.15rem 0.55rem; border-radius: 999px; background: rgba(148, 163, 184, 0.2); color: var(--text-secondary); }',
      '.on-air-pill.live { background: #991b1b; color: #ffffff; border: 1px solid #fca5a5; }',
      '.prompter-viewport { position: relative; height: 186px; overflow-y: auto; padding: 3.4rem 1.35rem 4.5rem; text-align: center; scroll-behavior: auto; }',
      '.prompter-eyeline { position: absolute; left: 0; right: 0; top: 82px; pointer-events: none; border-top: 1px dashed rgba(245, 196, 81, 0.45); border-bottom: 1px dashed rgba(245, 196, 81, 0.45); height: 38px; display: flex; align-items: center; justify-content: space-between; padding: 0 0.4rem; color: var(--gold-bright); font-size: 0.75rem; font-weight: 800; z-index: 2; background: rgba(245, 196, 81, 0.05); }',
      '.prompter-script-view { margin: 0; font-weight: 700; line-height: 1.65; color: #ffffff; white-space: pre-wrap; }',
      '.prompter-textarea { width: 100%; min-height: 88px; padding: 0.65rem 0.85rem; border-radius: 8px; border: 1px solid var(--border-subtle); background: #071225; color: #ffffff; font-size: 0.94rem; line-height: 1.5; resize: vertical; }',
      '@keyframes mbWobble { 0%, 100% { transform: rotate(0deg) translateY(0); } 20% { transform: rotate(-4deg) translateY(-4px); } 50% { transform: rotate(4deg) translateY(3px); } 80% { transform: rotate(-3deg) translateY(-2px); } }',
      '.microbit-board.mb-shaking { animation: mbWobble 0.36s ease-in-out; border-color: var(--gold-bright); }',
      '.shake-action-btn { min-height: 52px; min-width: 48px; padding: 0.65rem 1.25rem; border-radius: 10px; border: 2px solid var(--gold-bright); background: linear-gradient(180deg, #ffd86b 0%, #f2bc3f 100%); color: #081226; font-size: 1rem; font-weight: 800; cursor: pointer; }',
      '.shake-action-btn:hover { filter: brightness(1.06); }',
      '.ipo-strip { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 0.55rem; margin-top: 0.85rem; }',
      '.ipo-card { padding: 0.6rem 0.75rem; border-radius: 8px; background: #071225; border: 1px solid rgba(125, 211, 252, 0.3); font-size: 0.86rem; }',
      '.ipo-card strong { display: block; color: var(--gold-bright); margin-bottom: 0.2rem; }',
      '.elf-exhibits-grid { display: grid; grid-template-columns: 1fr; gap: 0.75rem; margin: 0.75rem 0; }',
      '@media (min-width: 640px) { .elf-exhibits-grid { grid-template-columns: 1fr 1fr; } }',
      '.elf-exhibit-card { padding: 0.85rem 1rem; border-radius: 10px; background: #08152b; border: 1px solid rgba(125, 211, 252, 0.32); }',
      '.elf-exhibit-card h4 { margin: 0 0 0.4rem; color: var(--gold-bright); font-size: 0.98rem; }',
      '.elf-exhibit-card p { margin: 0; font-size: 0.9rem; color: var(--text-secondary); }',
      '.clue-cards-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 0.6rem; margin: 0.75rem 0; }',
      '.flip-clue-btn { min-height: 78px; width: 100%; text-align: left; padding: 0.7rem 0.9rem; border-radius: 10px; border: 1px solid var(--border-subtle); background: linear-gradient(160deg, #13294e 0%, #0b1933 100%); color: var(--text-primary); font-size: 0.9rem; font-weight: 600; cursor: pointer; transition: transform 0.16s ease, border-color 0.16s ease, background-color 0.16s ease; }',
      '.flip-clue-btn:hover { border-color: var(--gold-bright); transform: translateY(-2px); }',
      '.flip-clue-btn.is-flipped { background: #14335c; border-color: var(--ice-blue); }',
      '.clue-front-label { display: block; color: var(--gold-bright); font-weight: 700; }',
      '.clue-back-text { display: block; margin-top: 0.35rem; font-weight: 400; color: #e0f2fe; line-height: 1.45; }',
      '.verdict-row { display: flex; flex-wrap: wrap; gap: 0.65rem; margin-top: 0.75rem; }',
      '.verdict-btn { flex: 1; min-width: 210px; min-height: 48px; padding: 0.65rem 1rem; border-radius: 8px; border: 2px solid var(--gold-mid); background: #132a52; color: #ffffff; font-size: 0.94rem; font-weight: 700; cursor: pointer; }',
      '.verdict-btn:hover:not(:disabled) { background: #1b3b73; border-color: var(--gold-bright); }',
      '.verdict-btn.correct { background: var(--pine-bg); border-color: var(--pine-border); color: var(--pine-text); }',
      '.verdict-btn.wrong { background: var(--crimson-bg); border-color: #f87171; color: var(--crimson-soft); }'
    ].join('\n');
    document.head.appendChild(styleEl);
  }

  /* ---------- Safe Storage Helpers ---------- */
  function readLocalJSON(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_err) {
      return fallback;
    }
  }

  function writeLocalJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_err) {
      // Ignore storage quota / private browsing errors gracefully
    }
  }

  function readSessionBool(key) {
    try {
      return window.sessionStorage.getItem(key) === 'true';
    } catch (_err) {
      return false;
    }
  }

  function writeSessionBool(key, val) {
    try {
      if (val) {
        window.sessionStorage.setItem(key, 'true');
      } else {
        window.sessionStorage.removeItem(key);
      }
    } catch (_err) {
      // Ignore sessionStorage restrictions
    }
  }

  /* ---------- Date Logic ---------- */
  function getDecemberUnlockedDay() {
    const now = new Date();
    const month = now.getMonth(); // 0 = Jan, 11 = Dec
    const day = now.getDate();
    if (month === 11) {
      return Math.min(24, Math.max(1, day));
    }
    return 0;
  }

  function isDoorUnlocked(dayNumber) {
    if (state.teacherPreview) {
      return true;
    }
    return dayNumber <= getDecemberUnlockedDay();
  }

  /* ---------- DOM References ---------- */
  const dom = {
    grid: document.getElementById('calendar-grid'),
    filterBar: document.getElementById('modality-filter-bar'),
    filterStatusText: document.getElementById('filter-status-text'),
    badgeCountText: document.getElementById('badge-count-text'),
    openedCountPill: document.getElementById('opened-count-pill'),
    dateStatusText: document.getElementById('date-status-text'),
    progressbar: document.getElementById('badge-progressbar'),
    progressbarFill: document.getElementById('badge-progressbar-fill'),
    fontToggle: document.getElementById('font-toggle'),
    fontToggleLabel: document.getElementById('font-toggle-label'),
    snowToggle: document.getElementById('snow-toggle'),
    snowToggleLabel: document.getElementById('snow-toggle-label'),
    resetProgressBtn: document.getElementById('reset-progress-btn'),
    teacherBanner: document.getElementById('teacher-banner'),
    exitTeacherBannerBtn: document.getElementById('exit-teacher-banner-btn'),
    teacherModeBtn: document.getElementById('teacher-mode-btn'),
    teacherModeIcon: document.getElementById('teacher-mode-icon'),
    teacherModeLabel: document.getElementById('teacher-mode-label'),
    toast: document.getElementById('status-toast'),

    // Challenge Modal
    modalBackdrop: document.getElementById('challenge-modal-backdrop'),
    modalDialog: document.getElementById('challenge-modal'),
    modalCloseBtn: document.getElementById('modal-close-btn'),
    modalDoneCloseBtn: document.getElementById('modal-done-close-btn'),
    modalDayBadge: document.getElementById('modal-day-badge'),
    modalModalityBadge: document.getElementById('modal-modality-badge'),
    modalTypeBadge: document.getElementById('modal-type-badge'),
    modalCompletedPill: document.getElementById('modal-completed-pill'),
    modalIcon: document.getElementById('modal-icon'),
    modalTitle: document.getElementById('modal-title'),
    modalCfeLevel: document.getElementById('modal-cfe-level'),
    modalCfeCode: document.getElementById('modal-cfe-code'),
    modalCfeOutcome: document.getElementById('modal-cfe-outcome'),
    modalSummary: document.getElementById('modal-summary'),
    modalQuick: document.getElementById('modal-quick'),
    modalDeep: document.getElementById('modal-deep'),
    modalTeacherTip: document.getElementById('modal-teacher-tip'),
    modalWidgetSection: document.getElementById('modal-widget-section'),
    modalWidgetHeading: document.getElementById('widget-heading'),
    modalWidgetContainer: document.getElementById('modal-widget-container'),
    readAloudBtn: document.getElementById('read-aloud-btn'),
    readAloudIcon: document.getElementById('read-aloud-icon'),
    readAloudLabel: document.getElementById('read-aloud-label'),
    speechStatus: document.getElementById('speech-status'),
    completeBtn: document.getElementById('complete-btn'),
    completeBtnIcon: document.getElementById('complete-btn-icon'),
    completeBtnLabel: document.getElementById('complete-btn-label'),

    // PIN Modal
    pinBackdrop: document.getElementById('pin-modal-backdrop'),
    pinDialog: document.getElementById('pin-modal'),
    pinCloseBtn: document.getElementById('pin-close-btn'),
    pinCancelBtn: document.getElementById('pin-cancel-btn'),
    pinForm: document.getElementById('pin-form'),
    pinInput: document.getElementById('pin-input'),
    pinError: document.getElementById('pin-error'),

    // Reset Modal
    resetBackdrop: document.getElementById('reset-modal-backdrop'),
    resetDialog: document.getElementById('reset-modal'),
    resetCloseBtn: document.getElementById('reset-close-btn'),
    confirmResetBtn: document.getElementById('confirm-reset-btn'),
    cancelResetBtn: document.getElementById('cancel-reset-btn'),

    // Canvases
    snowCanvas: document.getElementById('snow-canvas'),
    confettiCanvas: document.getElementById('confetti-canvas')
  };

  /* ---------- Polite Toast / Screen Reader Announcer ---------- */
  function showToast(message) {
    if (!dom.toast) return;
    dom.toast.textContent = message;
    dom.toast.classList.add('is-visible');
    if (state.toastTimer) {
      window.clearTimeout(state.toastTimer);
    }
    state.toastTimer = window.setTimeout(function () {
      dom.toast.classList.remove('is-visible');
    }, 3600);
  }

  /* ---------- Accessibility Preferences (Font & Snowfall) ---------- */
  function applyFontPreference() {
    document.body.classList.toggle('dyslexic-font', state.dyslexicFont);
    dom.fontToggle.setAttribute('aria-pressed', String(state.dyslexicFont));
    dom.fontToggleLabel.textContent = state.dyslexicFont
      ? 'OpenDyslexic Font: On'
      : 'OpenDyslexic Font: Off';
  }

  function applySnowPreference() {
    dom.snowToggle.setAttribute('aria-pressed', String(state.snowEnabled));
    dom.snowToggleLabel.textContent = state.snowEnabled ? 'Snowfall: On' : 'Snowfall: Off';
    if (!state.snowEnabled) {
      snowController.stop();
    } else {
      snowController.start();
    }
  }

  /* ---------- Snowfall Animation Controller ---------- */
  const snowController = (function () {
    let animId = null;
    let flakes = [];
    let ctx = null;
    let width = 0;
    let height = 0;

    function resize() {
      if (!dom.snowCanvas) return;
      width = window.innerWidth;
      height = window.innerHeight;
      dom.snowCanvas.width = width;
      dom.snowCanvas.height = height;
    }

    function createFlakes() {
      const count = Math.min(65, Math.max(28, Math.floor(width / 24)));
      flakes = [];
      for (let i = 0; i < count; i++) {
        flakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.4 + Math.random() * 2.6,
          speedY: 0.35 + Math.random() * 0.85,
          drift: (Math.random() - 0.5) * 0.45,
          opacity: 0.25 + Math.random() * 0.5
        });
      }
    }

    function tick() {
      if (!ctx || !state.snowEnabled) return;
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY;
        f.x += f.drift;
        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x > width + 6) f.x = -6;
        if (f.x < -6) f.x = width + 6;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(240, 248, 255, ' + f.opacity.toFixed(2) + ')';
        ctx.fill();
      }
      animId = window.requestAnimationFrame(tick);
    }

    return {
      init: function () {
        if (!dom.snowCanvas) return;
        ctx = dom.snowCanvas.getContext('2d');
        resize();
        createFlakes();
        window.addEventListener('resize', function () {
          resize();
          createFlakes();
        });
      },
      start: function () {
        if (!ctx) this.init();
        if (animId) window.cancelAnimationFrame(animId);
        animId = window.requestAnimationFrame(tick);
      },
      stop: function () {
        if (animId) {
          window.cancelAnimationFrame(animId);
          animId = null;
        }
        if (ctx) {
          ctx.clearRect(0, 0, width, height);
        }
      }
    };
  })();

  /* ---------- Festive Confetti Celebration ---------- */
  function launchConfetti() {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !dom.confettiCanvas) return;

    const canvas = dom.confettiCanvas;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const palette = ['#ffe58f', '#f5c451', '#34d399', '#7dd3fc', '#ef4444', '#ffffff'];
    const pieces = [];
    for (let i = 0; i < 95; i++) {
      pieces.push({
        x: canvas.width * 0.5 + (Math.random() - 0.5) * 240,
        y: canvas.height * 0.55,
        vx: (Math.random() - 0.5) * 13,
        vy: -7 - Math.random() * 10,
        size: 6 + Math.random() * 6,
        color: palette[i % palette.length],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        gravity: 0.26 + Math.random() * 0.08
      });
    }

    let frame = 0;
    function step() {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let active = 0;
      for (let i = 0; i < pieces.length; i++) {
        const p = pieces[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.rot += p.vRot;
        if (p.y < canvas.height + 30 && frame < 140) {
          active++;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        }
      }
      if (active > 0) {
        window.requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    window.requestAnimationFrame(step);
  }

  /* ---------- Progress & Teacher Banner Updates ---------- */
  function updateHeaderAndFooterStatus() {
    const completedCount = state.completedDays.size;
    const openedCount = state.openedDoors.size;
    const pct = Math.round((completedCount / 24) * 100);

    dom.badgeCountText.textContent = completedCount + ' / 24 Digital Badges Earned';
    dom.openedCountPill.textContent = openedCount + ' / 24 Doors Opened';
    dom.progressbar.setAttribute('aria-valuenow', String(completedCount));
    dom.progressbarFill.style.width = pct + '%';

    const decDay = getDecemberUnlockedDay();
    if (state.teacherPreview) {
      dom.dateStatusText.textContent =
        'Teacher Preview Mode is ON — all 24 doors are unlocked for planning and demos.';
    } else if (decDay === 1) {
      dom.dateStatusText.textContent = '1 December — Door 1 is unlocked today!';
    } else if (decDay > 1) {
      dom.dateStatusText.textContent =
        decDay + ' December — Doors 1 to ' + decDay + ' are unlocked today!';
    } else {
      dom.dateStatusText.textContent =
        'Doors unlock daily from 1–24 December (Teachers can unlock preview mode in the footer).';
    }

    dom.teacherBanner.hidden = !state.teacherPreview;
    dom.teacherModeBtn.setAttribute('aria-pressed', String(state.teacherPreview));
    dom.teacherModeIcon.textContent = state.teacherPreview ? '🔓' : '🔒';
    dom.teacherModeLabel.textContent = state.teacherPreview
      ? 'Teacher Preview Mode: On'
      : 'Teacher Preview Mode: Off';
  }

  /* ---------- Modality Filter Bar Updates ---------- */
  function updateFilterBarCountsAndState() {
    if (!dom.filterBar) return;
    const total = state.challenges.length || 24;
    const chips = Array.from(dom.filterBar.querySelectorAll('.filter-chip'));

    chips.forEach(function (chip) {
      const mod = chip.dataset.modality || 'all';
      const isSelected = mod === state.activeModality;
      chip.setAttribute('aria-pressed', String(isSelected));

      if (mod === 'all') {
        chip.textContent = 'All Days (' + total + ')';
      } else {
        const count = state.challenges.filter(function (c) {
          return c.modality === mod;
        }).length;
        const labelEl = chip.querySelector('.filter-chip-label');
        if (labelEl) {
          labelEl.textContent = mod + ' (' + count + ')';
        }
      }
    });

    if (dom.filterStatusText) {
      if (state.activeModality === 'all') {
        dom.filterStatusText.textContent = 'Showing all ' + total + ' days';
      } else {
        const matchingCount = state.challenges.filter(function (c) {
          return c.modality === state.activeModality;
        }).length;
        const extraNote =
          state.activeModality === 'Unplugged / No Device'
            ? ' — zero pupil devices needed'
            : '';
        dom.filterStatusText.textContent =
          'Showing ' +
          matchingCount +
          ' of ' +
          total +
          ' days • ' +
          state.activeModality +
          extraNote;
      }
    }
  }

  /* ---------- Render 24-Door Grid ---------- */
  function renderCalendarGrid() {
    dom.grid.innerHTML = '';

    state.challenges.forEach(function (challenge) {
      const day = challenge.day;
      const unlocked = isDoorUnlocked(day);
      const isOpened = state.openedDoors.has(day);
      const isCompleted = state.completedDays.has(day);
      const shortCode = challenge.cfeCode.split('/')[0].trim();
      const modMeta = getModalityMeta(challenge.modality);
      const matchesFilter =
        state.activeModality === 'all' || challenge.modality === state.activeModality;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'advent-door';
      btn.dataset.day = String(day);
      btn.dataset.modality = modMeta.label;
      btn.hidden = !matchesFilter;

      if (!unlocked) {
        btn.setAttribute('aria-disabled', 'true');
        btn.setAttribute(
          'aria-label',
          'Day ' +
            day +
            ' (' +
            modMeta.label +
            '): Locked until ' +
            day +
            ' December'
        );
      } else {
        btn.setAttribute('aria-disabled', 'false');
        if (isOpened) btn.classList.add('is-opened');
        if (isCompleted) btn.classList.add('is-completed');

        const statusSpoken = isCompleted
          ? 'Digital Badge earned'
          : isOpened
            ? 'Opened'
            : 'Unlocked and ready to open';
        btn.setAttribute(
          'aria-label',
          'Day ' +
            day +
            ': ' +
            challenge.title +
            ' (' +
            shortCode +
            ', ' +
            modMeta.label +
            ') — ' +
            statusSpoken
        );
      }

      const topRow = document.createElement('span');
      topRow.className = 'door-top-row';

      const cfeSpan = document.createElement('span');
      cfeSpan.className = 'door-cfe-tag';
      cfeSpan.textContent = unlocked ? shortCode : 'CfE';

      const motifSpan = document.createElement('span');
      motifSpan.setAttribute('aria-hidden', 'true');
      motifSpan.textContent = unlocked ? challenge.icon : '🔒';

      topRow.appendChild(cfeSpan);
      topRow.appendChild(motifSpan);

      const numSpan = document.createElement('span');
      numSpan.className = 'door-number';
      numSpan.setAttribute('aria-hidden', 'true');
      numSpan.textContent = String(day);

      const modalitySpan = document.createElement('span');
      modalitySpan.className = 'door-modality-badge';
      modalitySpan.dataset.modalityTheme = modMeta.theme;
      modalitySpan.setAttribute('aria-hidden', 'true');
      modalitySpan.textContent = modMeta.icon + ' ' + modMeta.label;

      const previewSpan = document.createElement('span');
      previewSpan.className = 'door-preview-title';
      previewSpan.setAttribute('aria-hidden', 'true');
      previewSpan.textContent = unlocked
        ? challenge.title
        : 'Opens ' + day + ' Dec';

      const statusSpan = document.createElement('span');
      statusSpan.className = 'door-status-badge';
      statusSpan.setAttribute('aria-hidden', 'true');
      if (!unlocked) {
        statusSpan.textContent = '🔒 Locked';
      } else if (isCompleted) {
        statusSpan.textContent = '★ Badge Earned';
      } else if (isOpened) {
        statusSpan.textContent = '📖 Opened';
      } else {
        statusSpan.textContent = '✨ Open Door';
      }

      btn.appendChild(topRow);
      btn.appendChild(numSpan);
      btn.appendChild(modalitySpan);
      btn.appendChild(previewSpan);
      btn.appendChild(statusSpan);

      btn.addEventListener('click', function () {
        handleDoorActivate(day, btn);
      });

      dom.grid.appendChild(btn);
    });
  }

  function handleDoorActivate(day, btnEl) {
    if (!isDoorUnlocked(day)) {
      btnEl.classList.remove('locked-shake');
      void btnEl.offsetWidth;
      btnEl.classList.add('locked-shake');
      showToast(
        'Door ' +
          day +
          ' unlocks on ' +
          day +
          ' December! (Teachers can unlock all doors in the footer.)'
      );
      return;
    }

    if (!state.openedDoors.has(day)) {
      state.openedDoors.add(day);
      writeLocalJSON(STORAGE_KEYS.opened, Array.from(state.openedDoors));
      updateHeaderAndFooterStatus();
      renderCalendarGrid();
    }

    const currentDoorBtn = dom.grid.querySelector('.advent-door[data-day="' + day + '"]');
    openChallengeModal(day, currentDoorBtn || btnEl);
  }

  /* ---------- Arrow-Key Navigation on the 24-Door Grid ---------- */
  function handleGridKeydown(e) {
    const target = e.target.closest('.advent-door');
    if (!target) return;

    const doors = Array.from(dom.grid.querySelectorAll('.advent-door:not([hidden])'));
    const index = doors.indexOf(target);
    if (index === -1) return;

    const colCount =
      window.getComputedStyle(dom.grid).gridTemplateColumns.split(' ').length || 2;

    let nextIndex = null;
    switch (e.key) {
      case 'ArrowRight':
        nextIndex = Math.min(doors.length - 1, index + 1);
        break;
      case 'ArrowLeft':
        nextIndex = Math.max(0, index - 1);
        break;
      case 'ArrowDown':
        nextIndex = Math.min(doors.length - 1, index + colCount);
        break;
      case 'ArrowUp':
        nextIndex = Math.max(0, index - colCount);
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = doors.length - 1;
        break;
      default:
        return;
    }

    if (nextIndex !== null && nextIndex !== index) {
      e.preventDefault();
      doors[nextIndex].focus();
    }
  }

  /* ---------- Focus Trap Utility for Modals ---------- */
  function trapFocusInDialog(e, dialogElement) {
    if (e.key !== 'Tab') return;
    const focusables = Array.from(
      dialogElement.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter(function (el) {
      return !el.closest('[hidden]') && el.offsetParent !== null;
    });

    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  /* ---------- Web Speech API ("Read Aloud") ---------- */
  function stopSpeech() {
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_err) {
        // Ignore speech cancellation errors
      }
    }
    dom.readAloudBtn.setAttribute('aria-pressed', 'false');
    dom.readAloudIcon.textContent = '🔊';
    dom.readAloudLabel.textContent = 'Read Aloud Instructions';
    dom.speechStatus.textContent = "Listen to today's challenge read aloud";
  }

  function toggleReadAloud() {
    if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance === 'undefined') {
      dom.speechStatus.textContent =
        'Read Aloud is not supported in this browser.';
      showToast('Web Speech Read Aloud is not available on this browser.');
      return;
    }

    const isSpeaking = dom.readAloudBtn.getAttribute('aria-pressed') === 'true';
    if (isSpeaking || window.speechSynthesis.speaking) {
      stopSpeech();
      return;
    }

    const challenge = state.challenges.find(function (c) {
      return c.day === state.activeDay;
    });
    if (!challenge) return;

    const spokenScript = [
      'Day ' + challenge.day + ': ' + challenge.title + '.',
      'Classroom setup: ' + getModalityMeta(challenge.modality).label + '.',
      'Curriculum for Excellence ' + challenge.cfeLevel + ', outcome ' + challenge.cfeCode + '.',
      challenge.cfeOutcome,
      challenge.summary,
      'Quick Challenge, 15 minutes: ' + challenge.quickChallenge,
      'Deep Dive, 45 minutes: ' + challenge.deepDive
    ].join(' ');

    const utterance = new window.SpeechSynthesisUtterance(spokenScript);
    utterance.lang = 'en-GB';
    utterance.rate = 0.96;

    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const preferredVoice =
      voices.find(function (v) {
        return /fiona|scotland|scottish/i.test(v.name);
      }) ||
      voices.find(function (v) {
        return v.lang && v.lang.toLowerCase().startsWith('en-gb');
      }) ||
      voices.find(function (v) {
        return v.lang && v.lang.toLowerCase().startsWith('en');
      });

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = function () {
      dom.readAloudBtn.setAttribute('aria-pressed', 'true');
      dom.readAloudIcon.textContent = '⏹️';
      dom.readAloudLabel.textContent = 'Stop Reading';
      dom.speechStatus.textContent = 'Reading challenge instructions aloud…';
    };

    utterance.onend = function () {
      stopSpeech();
    };

    utterance.onerror = function () {
      stopSpeech();
    };

    dom.readAloudBtn.setAttribute('aria-pressed', 'true');
    dom.readAloudIcon.textContent = '⏹️';
    dom.readAloudLabel.textContent = 'Stop Reading';
    dom.speechStatus.textContent = 'Reading challenge instructions aloud…';
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  /* ---------- Challenge Modal Open / Close / Complete ---------- */
  function openChallengeModal(day, triggerEl) {
    const challenge = state.challenges.find(function (c) {
      return c.day === day;
    });
    if (!challenge) return;

    cleanupActiveWidget();
    stopSpeech();

    state.activeDay = day;
    state.lastFocusedElement = triggerEl || document.activeElement;

    const modMeta = getModalityMeta(challenge.modality);
    dom.modalDayBadge.textContent = 'Day ' + challenge.day + ' of 24';
    if (dom.modalModalityBadge) {
      dom.modalModalityBadge.textContent = modMeta.icon + ' ' + modMeta.label;
      dom.modalModalityBadge.dataset.modalityTheme = modMeta.theme;
    }
    dom.modalTypeBadge.textContent = challenge.activityType;
    dom.modalIcon.textContent = challenge.icon;
    dom.modalTitle.textContent = challenge.title;
    dom.modalCfeLevel.textContent = challenge.cfeLevel;
    dom.modalCfeCode.textContent = challenge.cfeCode;
    dom.modalCfeOutcome.textContent = '“' + challenge.cfeOutcome + '”';
    dom.modalSummary.textContent = challenge.summary;
    dom.modalQuick.textContent = challenge.quickChallenge;
    dom.modalDeep.textContent = challenge.deepDive;
    dom.modalTeacherTip.textContent = challenge.teacherTip;

    syncModalCompleteButton(day);

    if (challenge.widget && WIDGET_BUILDERS[challenge.widget]) {
      dom.modalWidgetSection.hidden = false;
      if (dom.modalWidgetHeading) {
        dom.modalWidgetHeading.textContent =
          WIDGET_TITLES[challenge.widget] || 'Interactive Classroom Lab';
      }
      dom.modalWidgetContainer.innerHTML = '';
      state.activeWidgetCleanup =
        WIDGET_BUILDERS[challenge.widget](dom.modalWidgetContainer) || null;
    } else {
      dom.modalWidgetSection.hidden = true;
      dom.modalWidgetContainer.innerHTML = '';
    }

    dom.modalBackdrop.hidden = false;
    document.body.classList.add('modal-open');
    dom.modalDialog.querySelector('.modal-body').scrollTop = 0;
    dom.modalCloseBtn.focus();
  }

  function syncModalCompleteButton(day) {
    const done = state.completedDays.has(day);
    dom.modalCompletedPill.hidden = !done;
    dom.completeBtn.classList.toggle('is-completed', done);
    dom.completeBtn.setAttribute('aria-pressed', String(done));
    dom.completeBtnIcon.textContent = done ? '🏅' : '🎉';
    dom.completeBtnLabel.textContent = done
      ? 'Badge Earned! (Click to Unmark)'
      : 'Mark as Complete & Claim Digital Badge';
  }

  function closeChallengeModal() {
    if (dom.modalBackdrop.hidden) return;
    stopSpeech();
    cleanupActiveWidget();
    dom.modalBackdrop.hidden = true;
    document.body.classList.remove('modal-open');

    const dayToFocus = state.activeDay;
    state.activeDay = null;

    const doorBtn =
      dayToFocus && dom.grid.querySelector('.advent-door[data-day="' + dayToFocus + '"]');
    if (doorBtn) {
      doorBtn.focus();
    } else if (state.lastFocusedElement && state.lastFocusedElement.focus) {
      state.lastFocusedElement.focus();
    }
  }

  function toggleDayComplete() {
    if (!state.activeDay) return;
    const day = state.activeDay;
    const alreadyDone = state.completedDays.has(day);

    if (alreadyDone) {
      state.completedDays.delete(day);
      showToast('Removed Digital Badge for Day ' + day + '.');
    } else {
      state.completedDays.add(day);
      launchConfetti();
      showToast(
        'Well done! Challenge complete — Digital Badge earned for Day ' +
          day +
          ' (' +
          state.completedDays.size +
          ' / 24)!'
      );
    }

    writeLocalJSON(STORAGE_KEYS.completed, Array.from(state.completedDays));
    syncModalCompleteButton(day);
    updateHeaderAndFooterStatus();
    renderCalendarGrid();
  }

  function cleanupActiveWidget() {
    if (typeof state.activeWidgetCleanup === 'function') {
      try {
        state.activeWidgetCleanup();
      } catch (_err) {
        // Ignore cleanup errors
      }
      state.activeWidgetCleanup = null;
    }
  }

  /* ---------- Teacher Preview Mode & PIN Dialog ---------- */
  function openPinModal(triggerEl) {
    state.pinTriggerElement = triggerEl || document.activeElement;
    dom.pinInput.value = '';
    dom.pinError.hidden = true;
    dom.pinBackdrop.hidden = false;
    document.body.classList.add('modal-open');
    dom.pinInput.focus();
  }

  function closePinModal() {
    if (dom.pinBackdrop.hidden) return;
    dom.pinBackdrop.hidden = true;
    if (dom.modalBackdrop.hidden && dom.resetBackdrop.hidden) {
      document.body.classList.remove('modal-open');
    }
    if (state.pinTriggerElement && state.pinTriggerElement.focus) {
      state.pinTriggerElement.focus();
    }
  }

  function setTeacherPreview(enabled) {
    state.teacherPreview = enabled;
    writeSessionBool(STORAGE_KEYS.teacherSession, enabled);
    updateHeaderAndFooterStatus();
    renderCalendarGrid();
    showToast(
      enabled
        ? 'Teacher Preview Mode enabled: All 24 doors unlocked!'
        : 'Teacher Preview Mode turned off: Returned to December date lock.'
    );
  }

  /* ---------- Reset Progress Dialog ---------- */
  function openResetModal(triggerEl) {
    state.resetTriggerElement = triggerEl || document.activeElement;
    dom.resetBackdrop.hidden = false;
    document.body.classList.add('modal-open');
    dom.cancelResetBtn.focus();
  }

  function closeResetModal() {
    if (dom.resetBackdrop.hidden) return;
    dom.resetBackdrop.hidden = true;
    if (dom.modalBackdrop.hidden && dom.pinBackdrop.hidden) {
      document.body.classList.remove('modal-open');
    }
    if (state.resetTriggerElement && state.resetTriggerElement.focus) {
      state.resetTriggerElement.focus();
    }
  }

  function confirmResetProgress() {
    state.openedDoors.clear();
    state.completedDays.clear();
    writeLocalJSON(STORAGE_KEYS.opened, []);
    writeLocalJSON(STORAGE_KEYS.completed, []);
    updateHeaderAndFooterStatus();
    renderCalendarGrid();
    closeResetModal();
    showToast('Saved progress cleared — ready for a fresh class!');
  }

  /* ==========================================================================
     10 Tool-Agnostic Classroom Mini-Widgets
     ========================================================================== */

  const WIDGET_BUILDERS = {
    /* ---------- Day 1: Operation North Pole Passphrase (Shift +3 -> "Sleigh Bells Ring") ---------- */
    'workshop-cipher': function (container) {
      function shiftPreservingCase(str, shiftAmount) {
        const norm = ((shiftAmount % 26) + 26) % 26;
        return str.replace(/[A-Za-z]/g, function (ch) {
          const isUpper = ch >= 'A' && ch <= 'Z';
          const base = isUpper ? 65 : 97;
          const code = ch.charCodeAt(0) - base;
          return String.fromCharCode(((code + norm) % 26) + base);
        });
      }

      // Encrypted with -3 so shifting letters by +3 decodes "Sleigh Bells Ring"!
      const missions = [
        { label: 'North Pole Transmission (+3)', targetPlain: 'Sleigh Bells Ring', requiredShift: 3 },
        { label: 'Bonus Clue (+5)', targetPlain: 'Tartan Frost Vault', requiredShift: 5 }
      ];

      let activeMission = 0;
      let shiftVal = 0;

      const wrap = document.createElement('div');
      wrap.className = 'cipher-box';

      const step1Title = document.createElement('h4');
      step1Title.className = 'widget-subtitle';
      step1Title.textContent = 'Step 1: Shift the Caesar Cipher Wheel by +3';

      const missionBar = document.createElement('div');
      missionBar.className = 'widget-controls-row';

      const missionBtns = missions.map(function (m, idx) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'widget-btn';
        b.setAttribute('aria-pressed', String(idx === 0));
        b.textContent = m.label;
        b.addEventListener('click', function () {
          activeMission = idx;
          shiftVal = 0;
          syncShiftInputs();
        });
        missionBar.appendChild(b);
        return b;
      });

      const cipherOut = document.createElement('div');
      cipherOut.className = 'cipher-display';
      cipherOut.setAttribute('aria-live', 'polite');

      const mapStrip = document.createElement('div');
      mapStrip.className = 'alpha-map-strip';

      const sliderRow = document.createElement('div');
      sliderRow.className = 'cipher-slider-row';

      const minusBtn = document.createElement('button');
      minusBtn.type = 'button';
      minusBtn.className = 'widget-btn';
      minusBtn.textContent = '−1';
      minusBtn.setAttribute('aria-label', 'Decrease letter shift by 1');

      const slider = document.createElement('input');
      slider.type = 'range';
      slider.className = 'cipher-range';
      slider.min = '0';
      slider.max = '25';
      slider.value = '0';
      slider.setAttribute('aria-label', 'Caesar cipher shift wheel from 0 to +25');

      const plusBtn = document.createElement('button');
      plusBtn.type = 'button';
      plusBtn.className = 'widget-btn active';
      plusBtn.textContent = '+1';
      plusBtn.setAttribute('aria-label', 'Increase letter shift by 1');

      const numInput = document.createElement('input');
      numInput.type = 'number';
      numInput.className = 'shift-num-input';
      numInput.min = '0';
      numInput.max = '25';
      numInput.value = '0';
      numInput.setAttribute('aria-label', 'Letter shift number');

      sliderRow.appendChild(minusBtn);
      sliderRow.appendChild(slider);
      sliderRow.appendChild(plusBtn);
      sliderRow.appendChild(numInput);

      const statusBox = document.createElement('div');
      statusBox.className = 'widget-feedback';

      function buildWheelPreview(s) {
        return ['A', 'B', 'C', 'D', 'E', 'P', 'Y', 'O']
          .map(function (letter) {
            return letter + '→' + shiftPreservingCase(letter, s);
          })
          .join('   ');
      }

      function syncShiftInputs() {
        slider.value = String(shiftVal);
        numInput.value = String(shiftVal);
        missionBtns.forEach(function (mb, idx) {
          mb.setAttribute('aria-pressed', String(idx === activeMission));
        });

        const mission = missions[activeMission];
        const scrambled = shiftPreservingCase(mission.targetPlain, -mission.requiredShift);
        const decodedAttempt = shiftPreservingCase(scrambled, shiftVal);

        cipherOut.textContent = decodedAttempt;
        mapStrip.textContent =
          'Wheel Shift (+' + shiftVal + '):   ' + buildWheelPreview(shiftVal);

        if (decodedAttempt === mission.targetPlain) {
          statusBox.className = 'widget-feedback success';
          statusBox.textContent =
            '🔓 Secret Message Decoded at +' +
            shiftVal +
            ': "' +
            mission.targetPlain +
            '"! Now invent your 3-random-word passphrase below.';
        } else {
          statusBox.className = 'widget-feedback';
          statusBox.textContent =
            'Current Shift: +' +
            shiftVal +
            ' (Intercepted code: "' +
            scrambled +
            '"). Shift the wheel to +' +
            mission.requiredShift +
            ' to decode!';
        }
      }

      minusBtn.addEventListener('click', function () {
        shiftVal = (shiftVal + 25) % 26;
        syncShiftInputs();
      });

      plusBtn.addEventListener('click', function () {
        shiftVal = (shiftVal + 1) % 26;
        syncShiftInputs();
      });

      slider.addEventListener('input', function () {
        shiftVal = Math.max(0, Math.min(25, Number(slider.value) || 0));
        syncShiftInputs();
      });

      numInput.addEventListener('input', function () {
        const parsed = parseInt(numInput.value, 10);
        shiftVal = isNaN(parsed) ? 0 : ((parsed % 26) + 26) % 26;
        slider.value = String(shiftVal);
        syncShiftInputs();
      });

      // Step 2: 3-Random-Word Passphrase Builder
      const passPanel = document.createElement('div');
      passPanel.className = 'widget-subpanel';

      const step2Title = document.createElement('h4');
      step2Title.className = 'widget-subtitle';
      step2Title.textContent = 'Step 2: Invent a Strong 3-Random-Word Passphrase';

      const passNote = document.createElement('p');
      passNote.style.margin = '0 0 0.6rem';
      passNote.style.fontSize = '0.9rem';
      passNote.textContent =
        'Combine 3 unexpected words with hyphens (practice only — never enter a real school or home password!):';

      const words1 = ['Thistle', 'Tartan', 'Kelpie', 'Cairngorm', 'Puffin', 'Heather'];
      const words2 = ['Robot', 'Rocket', 'Lantern', 'Glacier', 'Bagpipe', 'Comet'];
      const words3 = ['Snowball', 'Mitten', 'Biscuit', 'Sled', 'Waffle', 'Acorn'];

      const passRow = document.createElement('div');
      passRow.className = 'widget-controls-row';

      const passInput = document.createElement('input');
      passInput.type = 'text';
      passInput.className = 'cipher-custom-input';
      passInput.style.flex = '1';
      passInput.maxLength = 48;
      passInput.placeholder = 'e.g. Thistle-Robot-Snowball';
      passInput.setAttribute('aria-label', 'Three-random-word passphrase builder');

      const rollBtn = document.createElement('button');
      rollBtn.type = 'button';
      rollBtn.className = 'widget-btn active';
      rollBtn.textContent = '🎲 Roll 3 Random Words';

      passRow.appendChild(passInput);
      passRow.appendChild(rollBtn);

      const meterTrack = document.createElement('div');
      meterTrack.className = 'pw-meter-track';
      const meterFill = document.createElement('div');
      meterFill.className = 'pw-meter-fill';
      meterTrack.appendChild(meterFill);

      const passVerdict = document.createElement('div');
      passVerdict.className = 'widget-feedback';
      passVerdict.setAttribute('aria-live', 'polite');

      function evaluatePassphrase(val) {
        const trimmed = val.trim();
        const len = trimmed.length;
        const wordCount = trimmed
          .replace(/([a-z])([A-Z])/g, '$1 $2')
          .split(/[\s_-]+/)
          .filter(Boolean).length;
        const isCommonTrap = /^(password|123456|qwerty|northpole|santa123)/i.test(trimmed);

        let score = 0;
        if (len >= 10) score += 25;
        if (len >= 16) score += 35;
        if (wordCount >= 3) score += 30;
        if (/[-!0-9?*]/.test(trimmed)) score += 10;
        if (isCommonTrap) score = 15;
        if (len === 0) score = 0;

        meterFill.style.width = Math.min(100, score) + '%';

        if (len === 0) {
          meterFill.style.backgroundColor = '#64748b';
          passVerdict.className = 'widget-feedback';
          passVerdict.textContent =
            'Type 3 random words (like "Thistle-Robot-Snowball") or click Roll 3 Random Words!';
        } else if (score < 55) {
          meterFill.style.backgroundColor = '#ef4444';
          passVerdict.className = 'widget-feedback';
          passVerdict.textContent =
            '⚠️ Short or predictable (' +
            len +
            ' chars) — join three unrelated words to make it much stronger!';
        } else if (score < 85) {
          meterFill.style.backgroundColor = '#f5c451';
          passVerdict.className = 'widget-feedback';
          passVerdict.textContent =
            '🛡️ Getting strong (' +
            len +
            ' chars) — make sure you have 3 full random words!';
        } else {
          meterFill.style.backgroundColor = '#34d399';
          passVerdict.className = 'widget-feedback success';
          passVerdict.textContent =
            '🏰 Strong 3-Word Passphrase (' +
            len +
            ' chars)! Easy for a human to picture, yet ultra-tough to guess.';
        }
      }

      rollBtn.addEventListener('click', function () {
        const w1 = words1[Math.floor(Math.random() * words1.length)];
        const w2 = words2[Math.floor(Math.random() * words2.length)];
        const w3 = words3[Math.floor(Math.random() * words3.length)];
        passInput.value = w1 + '-' + w2 + '-' + w3;
        evaluatePassphrase(passInput.value);
      });

      passInput.addEventListener('input', function () {
        evaluatePassphrase(passInput.value);
      });

      syncShiftInputs();
      evaluatePassphrase('');

      passPanel.appendChild(step2Title);
      passPanel.appendChild(passNote);
      passPanel.appendChild(passRow);
      passPanel.appendChild(meterTrack);
      passPanel.appendChild(passVerdict);

      wrap.appendChild(step1Title);
      wrap.appendChild(missionBar);
      wrap.appendChild(cipherOut);
      wrap.appendChild(mapStrip);
      wrap.appendChild(sliderRow);
      wrap.appendChild(statusBox);
      wrap.appendChild(passPanel);
      container.appendChild(wrap);
    },

    /* ---------- Day 4: Binary Thistle & Snowflake (8x8 Pixel Grid + Live Binary Rows + Mirror Symmetry) ---------- */
    'binary-pixel-grid': function (container) {
      const thistlePreset = [
        0, 1, 0, 1, 1, 0, 1, 0,
        0, 0, 1, 1, 1, 1, 0, 0,
        0, 1, 1, 1, 1, 1, 1, 0,
        0, 0, 1, 1, 1, 1, 0, 0,
        0, 0, 0, 1, 1, 0, 0, 0,
        1, 1, 0, 1, 1, 0, 1, 1,
        0, 1, 1, 1, 1, 1, 1, 0,
        0, 0, 0, 1, 1, 0, 0, 0
      ];

      const snowflakePreset = [
        1, 0, 0, 1, 1, 0, 0, 1,
        0, 1, 0, 1, 1, 0, 1, 0,
        0, 0, 1, 1, 1, 1, 0, 0,
        1, 1, 1, 0, 0, 1, 1, 1,
        1, 1, 1, 0, 0, 1, 1, 1,
        0, 0, 1, 1, 1, 1, 0, 0,
        0, 1, 0, 1, 1, 0, 1, 0,
        1, 0, 0, 1, 1, 0, 0, 1
      ];

      const bits = thistlePreset.slice();
      let mirrorSymmetry = true;
      let showDigits = true;

      const controls = document.createElement('div');
      controls.className = 'widget-controls-row';

      const mirrorBtn = document.createElement('button');
      mirrorBtn.type = 'button';
      mirrorBtn.className = 'widget-btn';
      mirrorBtn.setAttribute('aria-pressed', 'true');
      mirrorBtn.textContent = '🪞 Mirror Symmetry: On';
      mirrorBtn.addEventListener('click', function () {
        mirrorSymmetry = !mirrorSymmetry;
        mirrorBtn.setAttribute('aria-pressed', String(mirrorSymmetry));
        mirrorBtn.textContent = mirrorSymmetry
          ? '🪞 Mirror Symmetry: On'
          : '🪞 Mirror Symmetry: Off';
      });

      const thistleBtn = document.createElement('button');
      thistleBtn.type = 'button';
      thistleBtn.className = 'widget-btn';
      thistleBtn.textContent = '🏴󠁧󠁢󠁳󠁣󠁴󠁿 Scottish Thistle';
      thistleBtn.addEventListener('click', function () {
        thistlePreset.forEach(function (b, i) {
          bits[i] = b;
        });
        syncBinaryGrid();
      });

      const snowBtn = document.createElement('button');
      snowBtn.type = 'button';
      snowBtn.className = 'widget-btn';
      snowBtn.textContent = '❄️ Snowflake';
      snowBtn.addEventListener('click', function () {
        snowflakePreset.forEach(function (b, i) {
          bits[i] = b;
        });
        syncBinaryGrid();
      });

      const digitsBtn = document.createElement('button');
      digitsBtn.type = 'button';
      digitsBtn.className = 'widget-btn';
      digitsBtn.setAttribute('aria-pressed', 'true');
      digitsBtn.textContent = '🔢 Show 0/1: On';
      digitsBtn.addEventListener('click', function () {
        showDigits = !showDigits;
        digitsBtn.setAttribute('aria-pressed', String(showDigits));
        digitsBtn.textContent = showDigits ? '🔢 Show 0/1: On' : '🔢 Show 0/1: Off';
        syncBinaryGrid();
      });

      const clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'widget-btn';
      clearBtn.textContent = '🧹 Clear (All 0s)';
      clearBtn.addEventListener('click', function () {
        bits.fill(0);
        syncBinaryGrid();
      });

      controls.appendChild(mirrorBtn);
      controls.appendChild(thistleBtn);
      controls.appendChild(snowBtn);
      controls.appendChild(digitsBtn);
      controls.appendChild(clearBtn);

      const scrollWrap = document.createElement('div');
      scrollWrap.className = 'pixel-grid-scroll';

      const gridEl = document.createElement('div');
      gridEl.className = 'pixel-grid';

      const cellBtns = [];
      for (let i = 0; i < 64; i++) {
        const r = Math.floor(i / 8);
        const c = i % 8;
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'pixel-cell binary-cell';
        cell.addEventListener('click', function () {
          const nextVal = bits[i] === 1 ? 0 : 1;
          bits[i] = nextVal;
          if (mirrorSymmetry) {
            bits[r * 8 + (7 - c)] = nextVal;
          }
          syncBinaryGrid();
        });
        cellBtns.push(cell);
        gridEl.appendChild(cell);
      }

      scrollWrap.appendChild(gridEl);

      const symmetryBanner = document.createElement('div');
      symmetryBanner.className = 'widget-feedback';
      symmetryBanner.setAttribute('aria-live', 'polite');

      const rowsReadout = document.createElement('div');
      rowsReadout.className = 'binary-rows-grid';

      function syncBinaryGrid() {
        let litCount = 0;
        for (let i = 0; i < 64; i++) {
          const val = bits[i];
          if (val === 1) litCount++;
          const r = Math.floor(i / 8) + 1;
          const c = (i % 8) + 1;
          const btn = cellBtns[i];
          btn.classList.toggle('bit-1', val === 1);
          btn.classList.toggle('bit-0', val === 0);
          btn.textContent = showDigits ? String(val) : '';
          btn.setAttribute('aria-pressed', String(val === 1));
          btn.setAttribute(
            'aria-label',
            'Row ' + r + ' Column ' + c + ': ' + (val === 1 ? '1 (White)' : '0 (Dark)')
          );
        }

        rowsReadout.innerHTML = '';
        let firstAsymRow = -1;
        for (let r = 0; r < 8; r++) {
          const rowBits = bits.slice(r * 8, r * 8 + 8);
          const rowStr = rowBits.join('');
          const revStr = rowBits.slice().reverse().join('');
          if (rowStr !== revStr && firstAsymRow === -1) {
            firstAsymRow = r + 1;
          }
          const rowEl = document.createElement('div');
          if (r === 0) rowEl.className = 'binary-row-highlight';
          rowEl.textContent = 'Row ' + (r + 1) + ': ' + rowStr;
          rowsReadout.appendChild(rowEl);
        }

        const row1Str = bits.slice(0, 8).join('');
        if (litCount === 0) {
          symmetryBanner.className = 'widget-feedback';
          symmetryBanner.textContent =
            'All 64 bits are 0 (Dark). Click squares on the 8×8 grid to draw in 1s (White)!';
        } else if (firstAsymRow === -1) {
          symmetryBanner.className = 'widget-feedback success';
          symmetryBanner.textContent =
            '✅ Symmetrical Design! Row 1 binary code to read aloud: ' + row1Str;
        } else {
          symmetryBanner.className = 'widget-feedback';
          symmetryBanner.textContent =
            'Row 1 binary code: ' +
            row1Str +
            ' (Note: Row ' +
            firstAsymRow +
            ' is not left-right symmetrical yet).';
        }
      }

      syncBinaryGrid();
      container.appendChild(controls);
      container.appendChild(scrollWrap);
      container.appendChild(symmetryBanner);
      container.appendChild(rowsReadout);
    },

    /* ---------- Day 7: Debug the Sleigh Autopilot (Block-Code Sequence Sorter) ---------- */
    'block-sorter': function (container) {
      const correctBlocks = [
        { id: 1, text: '🟢 WHEN Start Flag triggered' },
        { id: 2, text: '🧭 POINT sleigh towards Portree (West)' },
        { id: 3, text: '🔁 REPEAT 3 times: GLIDE forward across snowy valley' },
        { id: 4, text: '🏔️ IF icy cliff ahead THEN fly UP over mountain pass' },
        { id: 5, text: '🎁 DISPLAY "Parcels safely delivered! Great work!"' }
      ];

      let currentOrder = [
        correctBlocks[2],
        correctBlocks[0],
        correctBlocks[4],
        correctBlocks[1],
        correctBlocks[3]
      ];

      const intro = document.createElement('p');
      intro.style.marginTop = '0';
      intro.textContent =
        'Use the ↑ and ↓ buttons to order the visual code blocks from Step 1 to Step 5, then click Run Sleigh Program:';

      const listEl = document.createElement('ol');
      listEl.className = 'block-list';

      const feedback = document.createElement('div');
      feedback.className = 'widget-feedback';
      feedback.setAttribute('aria-live', 'polite');
      feedback.textContent = 'Ready to test! Arrange the blocks and press Run Sleigh Program.';

      function renderBlocks(focusBlockId, focusDirection) {
        listEl.innerHTML = '';
        currentOrder.forEach(function (blk, idx) {
          const li = document.createElement('li');
          li.className = 'code-block-item';

          const label = document.createElement('span');
          label.textContent = 'Step ' + (idx + 1) + ': ' + blk.text;

          const moveGroup = document.createElement('div');
          moveGroup.className = 'block-move-btns';

          const upBtn = document.createElement('button');
          upBtn.type = 'button';
          upBtn.className = 'block-move-btn';
          upBtn.textContent = '↑';
          upBtn.disabled = idx === 0;
          upBtn.setAttribute('aria-label', 'Move "' + blk.text + '" up');
          upBtn.dataset.move = 'up-' + blk.id;
          upBtn.addEventListener('click', function () {
            const temp = currentOrder[idx - 1];
            currentOrder[idx - 1] = currentOrder[idx];
            currentOrder[idx] = temp;
            renderBlocks(blk.id, 'up');
          });

          const downBtn = document.createElement('button');
          downBtn.type = 'button';
          downBtn.className = 'block-move-btn';
          downBtn.textContent = '↓';
          downBtn.disabled = idx === currentOrder.length - 1;
          downBtn.setAttribute('aria-label', 'Move "' + blk.text + '" down');
          downBtn.dataset.move = 'down-' + blk.id;
          downBtn.addEventListener('click', function () {
            const temp = currentOrder[idx + 1];
            currentOrder[idx + 1] = currentOrder[idx];
            currentOrder[idx] = temp;
            renderBlocks(blk.id, 'down');
          });

          moveGroup.appendChild(upBtn);
          moveGroup.appendChild(downBtn);
          li.appendChild(label);
          li.appendChild(moveGroup);
          listEl.appendChild(li);
        });

        if (focusBlockId) {
          const targetBtn =
            listEl.querySelector('[data-move="' + focusDirection + '-' + focusBlockId + '"]:not(:disabled)') ||
            listEl.querySelector('[data-move="up-' + focusBlockId + '"]:not(:disabled)') ||
            listEl.querySelector('[data-move="down-' + focusBlockId + '"]:not(:disabled)');
          if (targetBtn) targetBtn.focus();
        }
      }

      const actions = document.createElement('div');
      actions.className = 'widget-controls-row';

      const runBtn = document.createElement('button');
      runBtn.type = 'button';
      runBtn.className = 'widget-btn active';
      runBtn.textContent = '▶️ Run Sleigh Program';
      runBtn.addEventListener('click', function () {
        let firstWrongIndex = -1;
        for (let i = 0; i < correctBlocks.length; i++) {
          if (currentOrder[i].id !== correctBlocks[i].id) {
            firstWrongIndex = i;
            break;
          }
        }

        if (firstWrongIndex === -1) {
          feedback.className = 'widget-feedback success';
          feedback.textContent =
            '🌟 Great work! Start trigger ran first, the sleigh pointed West, glided across the snowy valley, cleared the icy cliff, and delivered the parcels in Portree!';
        } else {
          feedback.className = 'widget-feedback';
          if (firstWrongIndex === 0) {
            feedback.textContent =
              '🐞 Bug at Step 1: Every program needs its Start trigger block right at the top!';
          } else {
            feedback.textContent =
              '🐞 Almost there! Steps 1 to ' +
              firstWrongIndex +
              ' look spot-on, but check Step ' +
              (firstWrongIndex + 1) +
              ' — what needs to happen before that instruction runs?';
          }
        }
      });

      const shuffleBtn = document.createElement('button');
      shuffleBtn.type = 'button';
      shuffleBtn.className = 'widget-btn';
      shuffleBtn.textContent = '🔀 Shuffle Blocks';
      shuffleBtn.addEventListener('click', function () {
        currentOrder = [
          correctBlocks[3],
          correctBlocks[2],
          correctBlocks[0],
          correctBlocks[4],
          correctBlocks[1]
        ];
        feedback.className = 'widget-feedback';
        feedback.textContent = 'Blocks reshuffled! Put them back into logical order.';
        renderBlocks();
      });

      actions.appendChild(runBtn);
      actions.appendChild(shuffleBtn);
      renderBlocks();

      container.appendChild(intro);
      container.appendChild(listEl);
      container.appendChild(actions);
      container.appendChild(feedback);
    },

    /* ---------- Day 9: North Pole Breaking News (Teleprompter & Headline Scroller) ---------- */
    'teleprompter': function (container) {
      const HEADLINES = [
        {
          btnLabel: '🏔️ Cairngorms Weather',
          script: [
            'BREAKING WEATHER: CAIRNGORMS SNOW WATCH!',
            '',
            'Good morning everyone, and welcome to our live 30-second winter weather desk.',
            'Fresh powdery snow is falling across Aviemore and Braemar, with crisp minus-three temperatures overnight.',
            'Clear starry skies stretching from Shetland down to the Borders mean top visibility for sleigh test flights tonight.',
            'Wrap up warm in your cosiest tartan scarf—and back to the classroom studio!'
          ].join('\n')
        },
        {
          btnLabel: '🦌 North Pole Sleigh Radar',
          script: [
            'BREAKING NEWS: NORTH POLE FLIGHT DECK!',
            '',
            'Live from Runway One at the North Pole! Engineers have just completed the final sleigh safety inspection.',
            'Nine reindeer passed their high-altitude fog-lamp check with flying colours, aided by tailwinds heading south towards Scotland.',
            'Workshop elves report parcel loading is ninety-nine percent complete with zero lost gift tags.',
            'Stay tuned for further updates on the hour!'
          ].join('\n')
        },
        {
          btnLabel: '❄️ Highland Frost Alert',
          script: [
            'BREAKING BULLETIN: GLENCOE FROST REPORT!',
            '',
            'Hello from our Highland mobile weather station! Sparkling hoar frost has transformed trees across Glencoe this morning.',
            'Gritters have been busy salting icy mountain passes since dawn so school buses and parcel vans travel safely.',
            'Remember to tread carefully on frosty playground paths today—reporting live, thank you for watching!'
          ].join('\n')
        }
      ];

      let activeHeadline = 0;
      let pxPerSec = 22;
      let fontSizeRem = 1.2;
      let isPlaying = false;
      let rafId = null;
      let lastTs = null;
      let elapsedSec = 0;
      let scrollPos = 0;

      const headlineRow = document.createElement('div');
      headlineRow.className = 'widget-controls-row';

      const headlineBtns = HEADLINES.map(function (hl, idx) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'widget-btn';
        b.setAttribute('aria-pressed', String(idx === 0));
        b.textContent = hl.btnLabel;
        b.addEventListener('click', function () {
          activeHeadline = idx;
          headlineBtns.forEach(function (hb, hIdx) {
            hb.setAttribute('aria-pressed', String(hIdx === activeHeadline));
          });
          scriptInput.value = hl.script;
          scriptView.textContent = hl.script;
          rewindPrompter();
        });
        headlineRow.appendChild(b);
        return b;
      });

      const controls = document.createElement('div');
      controls.className = 'widget-controls-row';

      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'widget-btn active';
      playBtn.setAttribute('aria-pressed', 'false');
      playBtn.textContent = '🔴 Start 30s Teleprompter';

      const rewindBtn = document.createElement('button');
      rewindBtn.type = 'button';
      rewindBtn.className = 'widget-btn';
      rewindBtn.textContent = '⏮️ Rewind';

      const speedLabel = document.createElement('label');
      speedLabel.htmlFor = 'prompter-speed-slider';
      speedLabel.style.fontWeight = '700';
      speedLabel.style.fontSize = '0.9rem';
      speedLabel.textContent = 'Speed (22 px/s):';

      const speedSlider = document.createElement('input');
      speedSlider.id = 'prompter-speed-slider';
      speedSlider.type = 'range';
      speedSlider.className = 'cipher-range';
      speedSlider.style.maxWidth = '160px';
      speedSlider.min = '10';
      speedSlider.max = '42';
      speedSlider.value = '22';
      speedSlider.setAttribute('aria-label', 'Teleprompter scroll speed');
      speedSlider.addEventListener('input', function () {
        pxPerSec = Number(speedSlider.value);
        speedLabel.textContent = 'Speed (' + pxPerSec + ' px/s):';
      });

      const fontDownBtn = document.createElement('button');
      fontDownBtn.type = 'button';
      fontDownBtn.className = 'widget-btn';
      fontDownBtn.setAttribute('aria-label', 'Decrease teleprompter text size');
      fontDownBtn.textContent = 'A−';
      fontDownBtn.addEventListener('click', function () {
        fontSizeRem = Math.max(0.95, +(fontSizeRem - 0.15).toFixed(2));
        scriptView.style.fontSize = fontSizeRem + 'rem';
      });

      const fontUpBtn = document.createElement('button');
      fontUpBtn.type = 'button';
      fontUpBtn.className = 'widget-btn';
      fontUpBtn.setAttribute('aria-label', 'Increase teleprompter text size');
      fontUpBtn.textContent = 'A+';
      fontUpBtn.addEventListener('click', function () {
        fontSizeRem = Math.min(1.75, +(fontSizeRem + 0.15).toFixed(2));
        scriptView.style.fontSize = fontSizeRem + 'rem';
      });

      controls.appendChild(playBtn);
      controls.appendChild(rewindBtn);
      controls.appendChild(speedLabel);
      controls.appendChild(speedSlider);
      controls.appendChild(fontDownBtn);
      controls.appendChild(fontUpBtn);

      const monitor = document.createElement('div');
      monitor.className = 'prompter-monitor';

      const statusBar = document.createElement('div');
      statusBar.className = 'prompter-statusbar';

      const onAirBadge = document.createElement('span');
      onAirBadge.className = 'on-air-pill';
      onAirBadge.textContent = '● STANDBY';

      const timerSpan = document.createElement('span');
      timerSpan.style.color = 'var(--gold-bright)';
      timerSpan.textContent = '⏱️ 00.0s / 30.0s';

      statusBar.appendChild(onAirBadge);
      statusBar.appendChild(timerSpan);

      const eyeline = document.createElement('div');
      eyeline.className = 'prompter-eyeline';
      eyeline.setAttribute('aria-hidden', 'true');
      eyeline.innerHTML = '<span>▶</span><span>READ ALONG HERE</span><span>◀</span>';

      const viewport = document.createElement('div');
      viewport.className = 'prompter-viewport';

      const scriptView = document.createElement('p');
      scriptView.className = 'prompter-script-view';
      scriptView.style.fontSize = fontSizeRem + 'rem';
      scriptView.textContent = HEADLINES[0].script;

      viewport.appendChild(scriptView);
      monitor.appendChild(statusBar);
      monitor.appendChild(eyeline);
      monitor.appendChild(viewport);

      const editorLabel = document.createElement('label');
      editorLabel.htmlFor = 'north-pole-script-input';
      editorLabel.style.display = 'block';
      editorLabel.style.fontWeight = '700';
      editorLabel.style.marginBottom = '0.35rem';
      editorLabel.textContent = 'Edit Your Live News Script:';

      const scriptInput = document.createElement('textarea');
      scriptInput.id = 'north-pole-script-input';
      scriptInput.className = 'prompter-textarea';
      scriptInput.value = HEADLINES[0].script;
      scriptInput.addEventListener('input', function () {
        scriptView.textContent = scriptInput.value || 'Enter your winter bulletin below…';
      });

      function stopScrolling(finished) {
        isPlaying = false;
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        lastTs = null;
        playBtn.setAttribute('aria-pressed', 'false');
        playBtn.textContent = finished ? '🔴 Broadcast Again' : '🔴 Resume Teleprompter';
        onAirBadge.classList.remove('live');
        onAirBadge.textContent = finished ? '🎬 30s BROADCAST COMPLETE' : '● PAUSED';
      }

      function rewindPrompter() {
        stopScrolling(false);
        elapsedSec = 0;
        scrollPos = 0;
        viewport.scrollTop = 0;
        playBtn.textContent = '🔴 Start 30s Teleprompter';
        onAirBadge.textContent = '● STANDBY';
        timerSpan.textContent = '⏱️ 00.0s / 30.0s';
      }

      function stepFrame(ts) {
        if (!isPlaying) return;
        if (lastTs === null) lastTs = ts;
        const dt = (ts - lastTs) / 1000;
        lastTs = ts;

        elapsedSec = Math.min(30, elapsedSec + dt);
        scrollPos += pxPerSec * dt;
        viewport.scrollTop = scrollPos;

        timerSpan.textContent = '⏱️ ' + elapsedSec.toFixed(1).padStart(4, '0') + 's / 30.0s';

        const maxScroll = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
        if (elapsedSec >= 30 || (maxScroll > 0 && scrollPos >= maxScroll + 12)) {
          stopScrolling(true);
          return;
        }

        rafId = window.requestAnimationFrame(stepFrame);
      }

      playBtn.addEventListener('click', function () {
        if (isPlaying) {
          stopScrolling(false);
          return;
        }
        if (elapsedSec >= 30) {
          elapsedSec = 0;
          scrollPos = 0;
          viewport.scrollTop = 0;
        }
        isPlaying = true;
        lastTs = null;
        playBtn.setAttribute('aria-pressed', 'true');
        playBtn.textContent = '⏸️ Pause Scroller';
        onAirBadge.classList.add('live');
        onAirBadge.textContent = '● ON AIR — LIVE';
        rafId = window.requestAnimationFrame(stepFrame);
      });

      rewindBtn.addEventListener('click', rewindPrompter);

      container.appendChild(headlineRow);
      container.appendChild(controls);
      container.appendChild(monitor);
      container.appendChild(editorLabel);
      container.appendChild(scriptInput);

      return function cleanup() {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        isPlaying = false;
      };
    },

    /* ---------- Day 10: 5x5 Wearable LED Badge Matrix ---------- */
    'led-badge-sim': function (container) {
      const leds = new Array(25).fill(0);

      const starPattern = [
        0, 0, 1, 0, 0,
        0, 1, 1, 1, 0,
        1, 1, 1, 1, 1,
        0, 1, 1, 1, 0,
        0, 1, 0, 1, 0
      ];

      const heartPattern = [
        0, 1, 0, 1, 0,
        1, 1, 1, 1, 1,
        1, 1, 1, 1, 1,
        0, 1, 1, 1, 0,
        0, 0, 1, 0, 0
      ];

      const treePattern = [
        0, 0, 1, 0, 0,
        0, 1, 1, 1, 0,
        1, 1, 1, 1, 1,
        0, 0, 1, 0, 0,
        0, 1, 1, 1, 0
      ];

      treePattern.forEach(function (v, i) {
        leds[i] = v;
      });

      const controls = document.createElement('div');
      controls.className = 'widget-controls-row';

      const treeBtn = document.createElement('button');
      treeBtn.type = 'button';
      treeBtn.className = 'widget-btn';
      treeBtn.textContent = '🎄 Pine Tree';

      const clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'widget-btn';
      clearBtn.textContent = '🧹 Clear LEDs';

      controls.appendChild(treeBtn);
      controls.appendChild(clearBtn);

      const board = document.createElement('div');
      board.className = 'microbit-board';

      const btnA = document.createElement('button');
      btnA.type = 'button';
      btnA.className = 'mb-hw-btn';
      btnA.textContent = 'A';
      btnA.setAttribute('aria-label', 'Input Button A: Show Festive Star');

      const matrix = document.createElement('div');
      matrix.className = 'microbit-leds';

      const ledBtns = [];
      for (let i = 0; i < 25; i++) {
        const r = Math.floor(i / 5) + 1;
        const c = (i % 5) + 1;
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'mb-led';
        cell.setAttribute('aria-label', 'LED Row ' + r + ' Column ' + c);
        cell.addEventListener('click', function () {
          leds[i] = leds[i] ? 0 : 1;
          syncLeds('Custom 5×5 icon (' + countLit() + ' / 25 LEDs lit).');
        });
        ledBtns.push(cell);
        matrix.appendChild(cell);
      }

      const btnB = document.createElement('button');
      btnB.type = 'button';
      btnB.className = 'mb-hw-btn';
      btnB.textContent = 'B';
      btnB.setAttribute('aria-label', 'Input Button B: Show Glowing Heart');

      board.appendChild(btnA);
      board.appendChild(matrix);
      board.appendChild(btnB);

      const readout = document.createElement('div');
      readout.className = 'widget-feedback';
      readout.setAttribute('aria-live', 'polite');

      function countLit() {
        return leds.reduce(function (acc, v) {
          return acc + v;
        }, 0);
      }

      function syncLeds(msg) {
        for (let i = 0; i < 25; i++) {
          ledBtns[i].setAttribute('aria-pressed', String(Boolean(leds[i])));
        }
        if (msg) readout.textContent = msg;
      }

      btnA.addEventListener('click', function () {
        starPattern.forEach(function (v, i) {
          leds[i] = v;
        });
        syncLeds('Input A triggered → Output: Festive Star!');
      });

      btnB.addEventListener('click', function () {
        heartPattern.forEach(function (v, i) {
          leds[i] = v;
        });
        syncLeds('Input B triggered → Output: Kindness Heart!');
      });

      treeBtn.addEventListener('click', function () {
        treePattern.forEach(function (v, i) {
          leds[i] = v;
        });
        syncLeds('Preset loaded: Festive Pine Tree (' + countLit() + ' LEDs lit).');
      });

      clearBtn.addEventListener('click', function () {
        leds.fill(0);
        syncLeds('All 25 LEDs switched OFF — click any square to paint your own 5×5 badge!');
      });

      syncLeds('Click Input A, Input B, or tap individual LEDs to design your 5×5 badge!');
      container.appendChild(controls);
      container.appendChild(board);
      container.appendChild(readout);
    },

    /* ---------- Day 13: Cyber Resilience Scenario Quiz ---------- */
    'cyber-quiz': function (container) {
      const questions = [
        {
          q: '1. Your close friend forgets their class login details and asks to borrow your school username and password just for 5 minutes. What should you do?',
          options: [
            'Share it quietly because they are your best friend.',
            'Keep your password private and ask the teacher to help reset their login.',
            'Write your password on the board so nobody forgets.'
          ],
          correct: 1,
          explain:
            'Spot on! Passwords are like toothbrushes—never share them, even with close friends. A teacher can safely help reset a forgotten school login.'
        },
        {
          q: '2. A glittery pop-up says: "WINNER! Click here & enter your home address for 50,000 FREE Winter Game Coins!" What is your safest move?',
          options: [
            'Close the pop-up without clicking links and tell a trusted adult.',
            'Type a parent’s details quickly before the timer hits zero.',
            'Forward the link to everyone in your class chat.'
          ],
          correct: 0,
          explain:
            'Exactly! Urgent countdown timers and "free prize" pop-ups are classic phishing tricks designed to steal personal details.'
        },
        {
          q: '3. You take a funny snowy photo of a classmate at breaktime. Before sharing or posting it anywhere, what must you do?',
          options: [
            'Post it straight away while it is still funny.',
            'Add stickers over their jumper crest only.',
            'Ask their permission first—and respect it immediately if they say no.'
          ],
          correct: 2,
          explain:
            'Great digital citizenship! Everyone has the right to choose whether photos of them are shared.'
        },
        {
          q: '4. Someone posts an unkind comment in an online game chat that makes you or a friend feel upset. What works best?',
          options: [
            'Send ten angry messages back to win the argument.',
            'Don’t reply, save evidence if needed, use block/report tools, and tell a trusted adult.',
            'Keep it completely secret and worry on your own.'
          ],
          correct: 1,
          explain:
            'Brilliant! Pausing, not retaliating, blocking/reporting, and speaking to a trusted adult keeps you safe and supported.'
        }
      ];

      let qIdx = 0;
      let score = 0;
      let answered = false;

      const wrap = document.createElement('div');

      function renderQuestion() {
        wrap.innerHTML = '';
        if (qIdx >= questions.length) {
          const doneBox = document.createElement('div');
          doneBox.className = 'widget-feedback success';
          doneBox.innerHTML =
            '<strong>🛡️ Cyber Shield Complete! You scored ' +
            score +
            ' / ' +
            questions.length +
            '.</strong> You are ready to stay kind, sharp, and cyber-resilient online!';

          const retryBtn = document.createElement('button');
          retryBtn.type = 'button';
          retryBtn.className = 'widget-btn';
          retryBtn.style.marginTop = '0.75rem';
          retryBtn.textContent = '🔄 Replay Cyber Quiz';
          retryBtn.addEventListener('click', function () {
            qIdx = 0;
            score = 0;
            answered = false;
            renderQuestion();
          });

          wrap.appendChild(doneBox);
          wrap.appendChild(retryBtn);
          return;
        }

        const item = questions[qIdx];
        const qTitle = document.createElement('p');
        qTitle.style.margin = '0';
        qTitle.style.fontWeight = '700';
        qTitle.textContent = item.q;

        const optsDiv = document.createElement('div');
        optsDiv.className = 'quiz-options';

        const expBox = document.createElement('div');
        expBox.className = 'widget-feedback';
        expBox.hidden = true;
        expBox.setAttribute('aria-live', 'polite');

        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'widget-btn active';
        nextBtn.style.marginTop = '0.75rem';
        nextBtn.hidden = true;
        nextBtn.textContent =
          qIdx === questions.length - 1 ? 'See Final Cyber Score →' : 'Next Scenario →';
        nextBtn.addEventListener('click', function () {
          qIdx++;
          answered = false;
          renderQuestion();
        });

        const optBtns = item.options.map(function (optText, idx) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'quiz-option-btn';
          b.textContent = optText;
          b.addEventListener('click', function () {
            if (answered) return;
            answered = true;
            const isRight = idx === item.correct;
            if (isRight) score++;

            optBtns.forEach(function (ob, oIdx) {
              ob.disabled = true;
              if (oIdx === item.correct) ob.classList.add('correct');
              else if (oIdx === idx) ob.classList.add('wrong');
            });

            expBox.hidden = false;
            expBox.className = isRight ? 'widget-feedback success' : 'widget-feedback';
            expBox.textContent = (isRight ? '✅ Correct! ' : '💡 Good to know: ') + item.explain;
            nextBtn.hidden = false;
            nextBtn.focus();
          });
          optsDiv.appendChild(b);
          return b;
        });

        wrap.appendChild(qTitle);
        wrap.appendChild(optsDiv);
        wrap.appendChild(expBox);
        wrap.appendChild(nextBtn);
      }

      renderQuestion();
      container.appendChild(wrap);
    },

    /* ---------- Day 15: Sleigh-Bell Shake Algorithm (Tool-Agnostic Virtual LED Shake Simulator) ---------- */
    'shake-simulator': function (container) {
      const FESTIVE_ICONS = [
        {
          name: 'Sleigh Bell',
          notes: [1046.5, 1318.5, 1567.98],
          leds: [
            0, 0, 1, 0, 0,
            0, 1, 1, 1, 0,
            0, 1, 1, 1, 0,
            1, 1, 1, 1, 1,
            0, 0, 1, 0, 0
          ]
        },
        {
          name: 'Crystal Snowflake',
          notes: [1174.66, 1396.91, 1760.0],
          leds: [
            1, 0, 1, 0, 1,
            0, 1, 1, 1, 0,
            1, 1, 0, 1, 1,
            0, 1, 1, 1, 0,
            1, 0, 1, 0, 1
          ]
        },
        {
          name: 'Festive Star',
          notes: [987.77, 1318.5, 1975.53],
          leds: [
            0, 0, 1, 0, 0,
            1, 1, 1, 1, 1,
            0, 1, 1, 1, 0,
            1, 0, 1, 0, 1,
            0, 0, 0, 0, 0
          ]
        },
        {
          name: 'Winter Pine Tree',
          notes: [880.0, 1108.73, 1318.5],
          leds: [
            0, 0, 1, 0, 0,
            0, 1, 1, 1, 0,
            1, 1, 1, 1, 1,
            0, 0, 1, 0, 0,
            0, 1, 1, 1, 0
          ]
        }
      ];

      let shakeCount = 0;
      let iconIdx = 0;
      let soundOn = true;
      const leds = FESTIVE_ICONS[0].leds.slice();
      let animTimers = [];
      let audioCtx = null;

      function clearAnimTimers() {
        animTimers.forEach(function (id) {
          window.clearTimeout(id);
        });
        animTimers = [];
      }

      function playChime(freqs) {
        if (!soundOn) return;
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        try {
          if (!audioCtx) audioCtx = new Ctx();
          if (audioCtx.state === 'suspended') audioCtx.resume();
          const now = audioCtx.currentTime;
          freqs.forEach(function (freq, i) {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + i * 0.065);
            gain.gain.setValueAtTime(0.001, now + i * 0.065);
            gain.gain.exponentialRampToValueAtTime(0.1, now + i * 0.065 + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.065 + 0.18);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now + i * 0.065);
            osc.stop(now + i * 0.065 + 0.19);
          });
        } catch (_err) {
          // Ignore audio restrictions cleanly
        }
      }

      const controls = document.createElement('div');
      controls.className = 'widget-controls-row';

      const shakeBtn = document.createElement('button');
      shakeBtn.type = 'button';
      shakeBtn.className = 'shake-action-btn';
      shakeBtn.textContent = '📳 Shake Simulator!';

      const soundBtn = document.createElement('button');
      soundBtn.type = 'button';
      soundBtn.className = 'widget-btn';
      soundBtn.setAttribute('aria-pressed', 'true');
      soundBtn.textContent = '🔊 Chime: On';

      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'widget-btn';
      resetBtn.textContent = '🔄 Reset Counter (0)';

      controls.appendChild(shakeBtn);
      controls.appendChild(soundBtn);
      controls.appendChild(resetBtn);

      const board = document.createElement('div');
      board.className = 'microbit-board';

      const matrix = document.createElement('div');
      matrix.className = 'microbit-leds';

      const ledBtns = [];
      for (let i = 0; i < 25; i++) {
        const r = Math.floor(i / 5) + 1;
        const c = (i % 5) + 1;
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'mb-led';
        cell.setAttribute('aria-label', 'LED Row ' + r + ' Column ' + c);
        cell.addEventListener('click', function () {
          leds[i] = leds[i] ? 0 : 1;
          renderLeds();
        });
        ledBtns.push(cell);
        matrix.appendChild(cell);
      }

      board.appendChild(matrix);

      // Live Input -> Process -> Output Inspector for Quick Challenge diagramming
      const ipoGrid = document.createElement('div');
      ipoGrid.className = 'ipo-strip';

      const inCard = document.createElement('div');
      inCard.className = 'ipo-card';
      const procCard = document.createElement('div');
      procCard.className = 'ipo-card';
      const outCard = document.createElement('div');
      outCard.className = 'ipo-card';

      ipoGrid.appendChild(inCard);
      ipoGrid.appendChild(procCard);
      ipoGrid.appendChild(outCard);

      const statusBox = document.createElement('div');
      statusBox.className = 'widget-feedback';
      statusBox.setAttribute('aria-live', 'polite');

      function renderLeds() {
        for (let i = 0; i < 25; i++) {
          ledBtns[i].setAttribute('aria-pressed', String(Boolean(leds[i])));
        }
      }

      function updateIPO(iconName, triggered) {
        inCard.innerHTML =
          '<strong>1. INPUT</strong>' +
          (triggered ? 'Motion / Shake event detected!' : 'Waiting for Shake Simulator click…');
        procCard.innerHTML =
          '<strong>2. PROCESS</strong>Shake Count = ' +
          shakeCount +
          ' • Select "' +
          iconName +
          '"';
        outCard.innerHTML =
          '<strong>3. OUTPUT</strong>5×5 "' +
          iconName +
          '" LEDs' +
          (soundOn ? ' + Sleigh-Bell Chime' : ' (Chime muted)');
      }

      shakeBtn.addEventListener('click', function () {
        clearAnimTimers();
        shakeCount += 1;
        iconIdx = (shakeCount - 1) % FESTIVE_ICONS.length;
        const chosen = FESTIVE_ICONS[iconIdx];

        board.classList.remove('mb-shaking');
        void board.offsetWidth;
        board.classList.add('mb-shaking');
        playChime(chosen.notes);

        // Quick 2-frame snow sparkle before revealing the festive icon
        for (let f = 0; f < 3; f++) {
          const tid = window.setTimeout(function () {
            if (f < 2) {
              for (let i = 0; i < 25; i++) {
                leds[i] = Math.random() > 0.55 ? 1 : 0;
              }
            } else {
              chosen.leds.forEach(function (v, idx) {
                leds[idx] = v;
              });
              statusBox.className = 'widget-feedback success';
              statusBox.textContent =
                '🔔 Shake #' +
                shakeCount +
                ' processed! Displayed "' +
                chosen.name +
                '" on the 5×5 LED matrix.';
            }
            renderLeds();
          }, f * 120);
          animTimers.push(tid);
        }

        updateIPO(chosen.name, true);
      });

      soundBtn.addEventListener('click', function () {
        soundOn = !soundOn;
        soundBtn.setAttribute('aria-pressed', String(soundOn));
        soundBtn.textContent = soundOn ? '🔊 Chime: On' : '🔇 Chime: Off';
        updateIPO(FESTIVE_ICONS[iconIdx].name, shakeCount > 0);
      });

      resetBtn.addEventListener('click', function () {
        clearAnimTimers();
        shakeCount = 0;
        iconIdx = 0;
        FESTIVE_ICONS[0].leds.forEach(function (v, i) {
          leds[i] = v;
        });
        renderLeds();
        updateIPO(FESTIVE_ICONS[0].name, false);
        statusBox.className = 'widget-feedback';
        statusBox.textContent =
          'Counter reset to 0! Click "Shake Simulator!" to test Input → Process → Output.';
      });

      renderLeds();
      updateIPO(FESTIVE_ICONS[0].name, false);
      statusBox.textContent =
        'Click "Shake Simulator!" above to trigger festive LED icons and sleigh-bell chimes!';

      container.appendChild(controls);
      container.appendChild(board);
      container.appendChild(ipoGrid);
      container.appendChild(statusBox);

      return function cleanup() {
        clearAnimTimers();
        if (audioCtx && typeof audioCtx.close === 'function') {
          audioCtx.close().catch(function () {});
          audioCtx = null;
        }
      };
    },

    /* ---------- Day 16: Binary Baubles Counter ---------- */
    'binary-baubles': function (container) {
      const placeValues = [16, 8, 4, 2, 1];
      const bits = [0, 0, 0, 0, 0];
      const solvedTargets = new Set();

      const promptP = document.createElement('p');
      promptP.style.marginTop = '0';
      promptP.textContent =
        'Tap the five festive baubles to switch bits between 0 (OFF) and 1 (ON). Challenge: light up 12, 24, and 25!';

      const row = document.createElement('div');
      row.className = 'baubles-row';

      const totalBox = document.createElement('div');
      totalBox.className = 'binary-total-box';
      totalBox.setAttribute('aria-live', 'polite');

      const questBox = document.createElement('div');
      questBox.className = 'widget-feedback';

      const baubleBtns = placeValues.map(function (val, idx) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'bauble-btn';
        b.setAttribute('aria-pressed', 'false');

        const bitSpan = document.createElement('span');
        bitSpan.className = 'bauble-bit';
        bitSpan.textContent = '0';

        const valSpan = document.createElement('span');
        valSpan.className = 'bauble-val';
        valSpan.textContent = '+' + val;

        b.appendChild(bitSpan);
        b.appendChild(valSpan);

        b.addEventListener('click', function () {
          bits[idx] = bits[idx] ? 0 : 1;
          syncBaubles();
        });

        row.appendChild(b);
        return { btn: b, bitSpan: bitSpan, val: val };
      });

      function syncBaubles() {
        let sum = 0;
        baubleBtns.forEach(function (item, idx) {
          const on = Boolean(bits[idx]);
          if (on) sum += item.val;
          item.bitSpan.textContent = on ? '1' : '0';
          item.btn.setAttribute('aria-pressed', String(on));
          item.btn.setAttribute(
            'aria-label',
            item.val + ' bauble: ' + (on ? 'ON (1)' : 'OFF (0)')
          );
        });

        const binStr = bits.join('');
        totalBox.textContent = 'Binary ' + binStr + ' = Decimal ' + sum;

        if ([12, 24, 25].indexOf(sum) !== -1) {
          solvedTargets.add(sum);
        }

        const check = function (n) {
          return solvedTargets.has(n) ? '✅ ' + n : '⬜ ' + n;
        };

        questBox.className =
          solvedTargets.size === 3 ? 'widget-feedback success' : 'widget-feedback';
        questBox.textContent =
          'Target Numbers Found: ' +
          check(12) +
          '  •  ' +
          check(24) +
          '  •  ' +
          check(25) +
          (solvedTargets.size === 3
            ? ' — All three festive binary targets cracked!'
            : '');
      }

      syncBaubles();
      container.appendChild(promptP);
      container.appendChild(row);
      container.appendChild(totalBox);
      container.appendChild(questBox);
    },

    /* ---------- Day 19: Code a Pentatonic Winter Chime (8-Step Sequencer) ---------- */
    'melody-maker': function (container) {
      const notes = [
        { name: 'A5', freq: 880.0 },
        { name: 'G5', freq: 783.99 },
        { name: 'E5', freq: 659.25 },
        { name: 'D5', freq: 587.33 },
        { name: 'C5', freq: 523.25 }
      ];

      const grid = [
        [0, 0, 0, 0, 1, 0, 0, 1],
        [0, 0, 0, 1, 0, 1, 0, 0],
        [0, 1, 1, 0, 0, 0, 1, 0],
        [0, 0, 0, 0, 0, 0, 0, 0],
        [1, 0, 0, 0, 0, 0, 0, 0]
      ];

      let audioCtx = null;
      let timerId = null;
      let stepIdx = 0;

      function ensureAudio() {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        if (!audioCtx) {
          audioCtx = new Ctx();
        }
        if (audioCtx.state === 'suspended') {
          audioCtx.resume();
        }
        return audioCtx;
      }

      function playTone(freq) {
        const ctx = ensureAudio();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.14, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
      }

      const controls = document.createElement('div');
      controls.className = 'widget-controls-row';

      const playBtn = document.createElement('button');
      playBtn.type = 'button';
      playBtn.className = 'widget-btn active';
      playBtn.setAttribute('aria-pressed', 'false');
      playBtn.textContent = '▶️ Play Loop';

      const clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'widget-btn';
      clearBtn.textContent = '🧹 Clear Notes';

      controls.appendChild(playBtn);
      controls.appendChild(clearBtn);

      const scrollWrap = document.createElement('div');
      scrollWrap.className = 'seq-scroll';

      const seqGrid = document.createElement('div');
      seqGrid.className = 'seq-grid';

      const cellRefs = [];
      notes.forEach(function (note, r) {
        const lbl = document.createElement('span');
        lbl.className = 'seq-note-label';
        lbl.textContent = note.name;
        seqGrid.appendChild(lbl);

        cellRefs[r] = [];
        for (let c = 0; c < 8; c++) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'seq-cell';
          btn.setAttribute('aria-pressed', String(Boolean(grid[r][c])));
          btn.setAttribute(
            'aria-label',
            'Note ' + note.name + ', Beat ' + (c + 1)
          );
          btn.addEventListener('click', function () {
            grid[r][c] = grid[r][c] ? 0 : 1;
            btn.setAttribute('aria-pressed', String(Boolean(grid[r][c])));
            if (grid[r][c]) {
              playTone(note.freq);
            }
          });
          cellRefs[r][c] = btn;
          seqGrid.appendChild(btn);
        }
      });

      scrollWrap.appendChild(seqGrid);

      function clearColumnHighlight() {
        for (let r = 0; r < notes.length; r++) {
          for (let c = 0; c < 8; c++) {
            cellRefs[r][c].classList.remove('playing-col');
          }
        }
      }

      function stopSequencer() {
        if (timerId) {
          window.clearInterval(timerId);
          timerId = null;
        }
        clearColumnHighlight();
        playBtn.setAttribute('aria-pressed', 'false');
        playBtn.textContent = '▶️ Play Loop';
      }

      playBtn.addEventListener('click', function () {
        if (timerId) {
          stopSequencer();
          return;
        }
        stepIdx = 0;
        playBtn.setAttribute('aria-pressed', 'true');
        playBtn.textContent = '⏹️ Stop Loop';

        const runStep = function () {
          clearColumnHighlight();
          for (let r = 0; r < notes.length; r++) {
            cellRefs[r][stepIdx].classList.add('playing-col');
            if (grid[r][stepIdx]) {
              playTone(notes[r].freq);
            }
          }
          stepIdx = (stepIdx + 1) % 8;
        };

        runStep();
        timerId = window.setInterval(runStep, 280);
      });

      clearBtn.addEventListener('click', function () {
        stopSequencer();
        for (let r = 0; r < notes.length; r++) {
          for (let c = 0; c < 8; c++) {
            grid[r][c] = 0;
            cellRefs[r][c].setAttribute('aria-pressed', 'false');
          }
        }
      });

      container.appendChild(controls);
      container.appendChild(scrollWrap);

      return function cleanup() {
        stopSequencer();
        if (audioCtx && typeof audioCtx.close === 'function') {
          audioCtx.close().catch(function () {});
          audioCtx = null;
        }
      };
    },

    /* ---------- Day 22: "Spot the AI Elf" 3-Round Human vs. AI Detective Card Flip ---------- */
    'spot-ai-elf': function (container) {
      const rounds = [
        {
          title: 'Round 1 of 3: Scottish Winter Trip Diary',
          blurbA: {
            heading: '📄 Holiday Blurb A',
            text: '“On 32nd December, our class boarded the high-speed Inverness Underground Subway straight up to the tropical summit of Ben Nevis to feed wild penguins beside the lighthouse.”'
          },
          blurbB: {
            heading: '📄 Holiday Blurb B',
            text: '“Frost crunched under our wellies on the path above Fort William. Mum poured warm soup from a dented flask while mist drifted slowly across Loch Linnhe below us.”'
          },
          clues: [
            {
              front: '🔄 Flip Clue Card 1: Calendar Check',
              back: 'December only has 31 days—"32nd December" is a classic AI hallucination!'
            },
            {
              front: '🔄 Flip Clue Card 2: Scottish Geography',
              back: 'Inverness has no underground subway up Ben Nevis (Glasgow has Scotland’s Subway!), and wild penguins live in the Southern Hemisphere.'
            },
            {
              front: '🔄 Flip Clue Card 3: Real Sensory Detail',
              back: 'Blurb B accurately places Fort William beside Loch Linnhe with grounded, believable human details.'
            }
          ],
          aiBlurb: 'A',
          debrief:
            'Blurb A was written by the AI Elf! AI models predict fluent-sounding words without truly understanding calendars or real Scottish maps.'
        },
        {
          title: 'Round 2 of 3: Festive Baking Instructions',
          blurbA: {
            heading: '📄 Holiday Blurb A',
            text: '“Rub cold butter into flour with your fingertips until it looks like breadcrumbs, stir in a handful of dried cranberries, and bake for 12 minutes until golden on top.”'
          },
          blurbB: {
            heading: '📄 Holiday Blurb B',
            text: '“Welcome to this joyful culinary winter tapestry! Place three fresh snowballs into a 400°C oven for four hours until delightfully crispy, then garnish with festive synergy.”'
          },
          clues: [
            {
              front: '🔄 Flip Clue Card 1: Science & Physics',
              back: 'Real snowballs melt into water inside a hot oven—they never bake "crispy"!'
            },
            {
              front: '🔄 Flip Clue Card 2: Generic AI Buzzwords',
              back: 'Phrases like "joyful culinary winter tapestry" and "festive synergy" are tell-tale robotic filler patterns.'
            },
            {
              front: '🔄 Flip Clue Card 3: Practical Accuracy',
              back: 'Blurb A gives realistic temperatures, timings (12 mins), and physical baking steps.'
            }
          ],
          aiBlurb: 'B',
          debrief:
            'Blurb B was written by the AI Elf! Over-the-top generic buzzwords ("tapestry", "synergy") mixed with impossible kitchen physics gave it away.'
        },
        {
          title: 'Round 3 of 3: School Winter Concert Review',
          blurbA: {
            heading: '📄 Holiday Blurb A',
            text: '“Primary 5 practised all week for our school winter concert, and even though Calum’s tinsel hat slipped over his eyes during the final song, everyone clapped along in time!”'
          },
          blurbB: {
            heading: '📄 Holiday Blurb B',
            text: '“The annual Winter Extravaganza showcased harmonious melodies as pupils strummed traditional 14-string Highland bagpipe-guitars across the bustling auditorium.”'
          },
          clues: [
            {
              front: '🔄 Flip Clue Card 1: Invented Instruments',
              back: 'There is no such traditional Scottish instrument as a "14-string Highland bagpipe-guitar"!'
            },
            {
              front: '🔄 Flip Clue Card 2: Vague vs. Specific Memory',
              back: 'Blurb A recalls a genuine, funny human moment in the school hall; Blurb B uses stiff, generic brochure language.'
            },
            {
              front: '🔄 Flip Clue Card 3: Fact-Check Habit',
              back: 'Whenever text sounds polished yet invents strange facts, always verify with a trusted human source!'
            }
          ],
          aiBlurb: 'B',
          debrief:
            'Blurb B was the AI Elf! Spotting invented facts ("bagpipe-guitars") and generic phrasing shows sharp Second Level critical literacy (TCH 2-02a).'
        }
      ];

      let roundIdx = 0;
      let score = 0;

      const wrap = document.createElement('div');

      function renderRound() {
        wrap.innerHTML = '';

        if (roundIdx >= rounds.length) {
          const finalBox = document.createElement('div');
          finalBox.className = 'widget-feedback success';
          finalBox.innerHTML =
            '<strong>🕵️ Detective Game Complete: ' +
            score +
            ' / ' +
            rounds.length +
            ' AI Elves Spotted!</strong> Always fact-check dates, geography, physical logic, and generic buzzwords.';

          const restartBtn = document.createElement('button');
          restartBtn.type = 'button';
          restartBtn.className = 'widget-btn';
          restartBtn.style.marginTop = '0.75rem';
          restartBtn.textContent = '🔄 Play All 3 Rounds Again';
          restartBtn.addEventListener('click', function () {
            roundIdx = 0;
            score = 0;
            renderRound();
          });

          wrap.appendChild(finalBox);
          wrap.appendChild(restartBtn);
          return;
        }

        const current = rounds[roundIdx];
        const flippedClues = new Set();
        let decided = false;

        const headerRow = document.createElement('div');
        headerRow.style.display = 'flex';
        headerRow.style.flexWrap = 'wrap';
        headerRow.style.justifyContent = 'space-between';
        headerRow.style.alignItems = 'center';
        headerRow.style.gap = '0.5rem';

        const roundHeading = document.createElement('h4');
        roundHeading.className = 'widget-subtitle';
        roundHeading.style.margin = '0';
        roundHeading.textContent = current.title;

        const clueCounter = document.createElement('span');
        clueCounter.className = 'widget-tag';
        clueCounter.textContent = 'Clue Cards Flipped: 0 / 3';

        headerRow.appendChild(roundHeading);
        headerRow.appendChild(clueCounter);

        const blurbsGrid = document.createElement('div');
        blurbsGrid.className = 'elf-exhibits-grid';

        ['blurbA', 'blurbB'].forEach(function (key) {
          const card = document.createElement('div');
          card.className = 'elf-exhibit-card';
          const h = document.createElement('h4');
          h.textContent = current[key].heading;
          const p = document.createElement('p');
          p.textContent = current[key].text;
          card.appendChild(h);
          card.appendChild(p);
          blurbsGrid.appendChild(card);
        });

        const cluePrompt = document.createElement('p');
        cluePrompt.style.margin = '0.55rem 0 0.35rem';
        cluePrompt.style.fontWeight = '700';
        cluePrompt.style.fontSize = '0.92rem';
        cluePrompt.textContent = 'Flip the 3 Detective Clue Cards to inspect the evidence:';

        const cluesGrid = document.createElement('div');
        cluesGrid.className = 'clue-cards-grid';

        current.clues.forEach(function (clue, cIdx) {
          const cBtn = document.createElement('button');
          cBtn.type = 'button';
          cBtn.className = 'flip-clue-btn';
          cBtn.setAttribute('aria-pressed', 'false');

          const frontSpan = document.createElement('span');
          frontSpan.className = 'clue-front-label';
          frontSpan.textContent = clue.front;

          const backSpan = document.createElement('span');
          backSpan.className = 'clue-back-text';
          backSpan.hidden = true;
          backSpan.textContent = clue.back;

          cBtn.appendChild(frontSpan);
          cBtn.appendChild(backSpan);

          cBtn.addEventListener('click', function () {
            const willFlipOpen = backSpan.hidden;
            backSpan.hidden = !willFlipOpen;
            cBtn.classList.toggle('is-flipped', willFlipOpen);
            cBtn.setAttribute('aria-pressed', String(willFlipOpen));
            frontSpan.textContent = willFlipOpen
              ? '🔍 Clue ' + (cIdx + 1) + ' Revealed'
              : clue.front;
            flippedClues.add(cIdx);
            clueCounter.textContent = 'Clue Cards Flipped: ' + flippedClues.size + ' / 3';
          });

          cluesGrid.appendChild(cBtn);
        });

        const verdictPrompt = document.createElement('p');
        verdictPrompt.style.margin = '0.65rem 0 0.25rem';
        verdictPrompt.style.fontWeight = '700';
        verdictPrompt.style.fontSize = '0.92rem';
        verdictPrompt.textContent = 'Which holiday blurb was generated by the AI Elf?';

        const verdictRow = document.createElement('div');
        verdictRow.className = 'verdict-row';

        const debriefBox = document.createElement('div');
        debriefBox.className = 'widget-feedback';
        debriefBox.hidden = true;
        debriefBox.setAttribute('aria-live', 'polite');

        const nextRoundBtn = document.createElement('button');
        nextRoundBtn.type = 'button';
        nextRoundBtn.className = 'widget-btn active';
        nextRoundBtn.style.marginTop = '0.75rem';
        nextRoundBtn.hidden = true;
        nextRoundBtn.textContent =
          roundIdx === rounds.length - 1 ? 'See Final Detective Score →' : 'Next Round →';
        nextRoundBtn.addEventListener('click', function () {
          roundIdx++;
          renderRound();
        });

        const choices = [
          { code: 'A', text: '🤖 Holiday Blurb A is AI' },
          { code: 'B', text: '🤖 Holiday Blurb B is AI' }
        ];

        const vBtns = choices.map(function (choice) {
          const vb = document.createElement('button');
          vb.type = 'button';
          vb.className = 'verdict-btn';
          vb.textContent = choice.text;
          vb.addEventListener('click', function () {
            if (decided) return;
            decided = true;
            const isCorrect = choice.code === current.aiBlurb;
            if (isCorrect) score++;

            vBtns.forEach(function (btnEl, idx) {
              btnEl.disabled = true;
              const code = choices[idx].code;
              if (code === current.aiBlurb) btnEl.classList.add('correct');
              else if (code === choice.code) btnEl.classList.add('wrong');
            });

            debriefBox.hidden = false;
            debriefBox.className = isCorrect ? 'widget-feedback success' : 'widget-feedback';
            debriefBox.textContent =
              (isCorrect ? '🎯 Spot on! ' : '🕵️ Detective Debrief: ') + current.debrief;
            nextRoundBtn.hidden = false;
            nextRoundBtn.focus();
          });
          verdictRow.appendChild(vb);
          return vb;
        });

        wrap.appendChild(headerRow);
        wrap.appendChild(blurbsGrid);
        wrap.appendChild(cluePrompt);
        wrap.appendChild(cluesGrid);
        wrap.appendChild(verdictPrompt);
        wrap.appendChild(verdictRow);
        wrap.appendChild(debriefBox);
        wrap.appendChild(nextRoundBtn);
      }

      renderRound();
      container.appendChild(wrap);
    }
  };

  /* ---------- Wire Up Global Event Listeners ---------- */
  function bindEvents() {
    dom.grid.addEventListener('keydown', handleGridKeydown);

    if (dom.filterBar) {
      dom.filterBar.addEventListener('click', function (e) {
        const chip = e.target.closest('.filter-chip');
        if (!chip) return;
        const selectedMod = chip.dataset.modality || 'all';
        state.activeModality = selectedMod;
        updateFilterBarCountsAndState();
        renderCalendarGrid();
      });
    }

    dom.fontToggle.addEventListener('click', function () {
      state.dyslexicFont = !state.dyslexicFont;
      writeLocalJSON(STORAGE_KEYS.dyslexic, state.dyslexicFont);
      applyFontPreference();
      showToast(
        state.dyslexicFont
          ? 'OpenDyslexic dyslexia-friendly font enabled.'
          : 'Standard sans-serif font enabled.'
      );
    });

    dom.snowToggle.addEventListener('click', function () {
      state.snowEnabled = !state.snowEnabled;
      writeLocalJSON(STORAGE_KEYS.snow, state.snowEnabled);
      applySnowPreference();
      showToast(state.snowEnabled ? 'Snowfall turned on.' : 'Snowfall paused.');
    });

    dom.resetProgressBtn.addEventListener('click', function () {
      openResetModal(dom.resetProgressBtn);
    });

    dom.resetCloseBtn.addEventListener('click', closeResetModal);
    dom.cancelResetBtn.addEventListener('click', closeResetModal);
    dom.confirmResetBtn.addEventListener('click', confirmResetProgress);
    dom.resetBackdrop.addEventListener('click', function (e) {
      if (e.target === dom.resetBackdrop) closeResetModal();
    });

    // Challenge modal listeners
    dom.modalCloseBtn.addEventListener('click', closeChallengeModal);
    dom.modalDoneCloseBtn.addEventListener('click', closeChallengeModal);
    dom.readAloudBtn.addEventListener('click', toggleReadAloud);
    dom.completeBtn.addEventListener('click', toggleDayComplete);
    dom.modalBackdrop.addEventListener('click', function (e) {
      if (e.target === dom.modalBackdrop) closeChallengeModal();
    });

    // Teacher Preview Mode & PIN Dialog listeners
    dom.teacherModeBtn.addEventListener('click', function () {
      if (state.teacherPreview) {
        setTeacherPreview(false);
      } else {
        openPinModal(dom.teacherModeBtn);
      }
    });

    dom.exitTeacherBannerBtn.addEventListener('click', function () {
      setTeacherPreview(false);
      dom.teacherModeBtn.focus();
    });

    dom.pinCloseBtn.addEventListener('click', closePinModal);
    dom.pinCancelBtn.addEventListener('click', closePinModal);
    dom.pinBackdrop.addEventListener('click', function (e) {
      if (e.target === dom.pinBackdrop) closePinModal();
    });

    dom.pinForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const entered = dom.pinInput.value.trim();
      if (entered === TEACHER_PIN) {
        dom.pinError.hidden = true;
        closePinModal();
        setTeacherPreview(true);
      } else {
        dom.pinError.hidden = false;
        dom.pinInput.select();
      }
    });

    // Escape & Tab Focus Trap handling across open modals
    document.addEventListener('keydown', function (e) {
      if (!dom.pinBackdrop.hidden) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closePinModal();
        } else {
          trapFocusInDialog(e, dom.pinDialog);
        }
        return;
      }

      if (!dom.resetBackdrop.hidden) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeResetModal();
        } else {
          trapFocusInDialog(e, dom.resetDialog);
        }
        return;
      }

      if (!dom.modalBackdrop.hidden) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeChallengeModal();
        } else {
          trapFocusInDialog(e, dom.modalDialog);
        }
      }
    });
  }

  /* ---------- Initialisation ---------- */
  async function init() {
    injectExtraWidgetStyles();

    const savedOpened = readLocalJSON(STORAGE_KEYS.opened, []);
    const savedCompleted = readLocalJSON(STORAGE_KEYS.completed, []);
    if (Array.isArray(savedOpened)) {
      savedOpened.forEach(function (d) {
        state.openedDoors.add(Number(d));
      });
    }
    if (Array.isArray(savedCompleted)) {
      savedCompleted.forEach(function (d) {
        state.completedDays.add(Number(d));
      });
    }

    state.dyslexicFont = Boolean(readLocalJSON(STORAGE_KEYS.dyslexic, false));

    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const savedSnow = readLocalJSON(STORAGE_KEYS.snow, !prefersReducedMotion);
    state.snowEnabled = Boolean(savedSnow);

    state.teacherPreview = readSessionBool(STORAGE_KEYS.teacherSession);

    snowController.init();
    applyFontPreference();
    applySnowPreference();
    bindEvents();

    if ('speechSynthesis' in window && window.speechSynthesis.getVoices) {
      window.speechSynthesis.getVoices();
    }

    try {
      const response = await window.fetch('./challenges.json');
      if (!response.ok) {
        throw new Error('HTTP ' + response.status);
      }
      const data = await response.json();
      state.challenges = Array.isArray(data) ? data : [];
      updateHeaderAndFooterStatus();
      updateFilterBarCountsAndState();
      renderCalendarGrid();
    } catch (err) {
      dom.dateStatusText.textContent = 'Unable to load challenges.json.';
      dom.grid.innerHTML =
        '<div class="task-card" style="grid-column: 1 / -1; text-align: center;">' +
        '<h3>Unable to load challenges.json</h3>' +
        '<p>If you opened <code>index.html</code> directly from a folder, run a quick local web server (e.g. <code>python3 -m http.server 8000</code>) or host on GitHub Pages so your browser can load <code>./challenges.json</code>.</p>' +
        '</div>';
      console.error('Failed to load challenges.json:', err);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
