import { getTodayKey, store } from './store.js';

function formatClock(totalSeconds) {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function playGentleChime() {
  window.dispatchEvent(new CustomEvent('pomodoro:chime'));
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const notes = [587.33, 880]; // D5 -> A5 warm bell chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.22;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.16, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.95);
    });
    setTimeout(() => ctx.close().catch(() => {}), 1600);
  } catch {
    // Ignore audio context restriction if triggered without gesture
  }
}

export function createPomodoroController() {
  const baseTitle = document.title;
  const chipBtn = document.getElementById('pomo-chip-btn');
  const chipTimeEl = document.getElementById('pomo-chip-time');
  const displayEl = document.getElementById('pomo-timer-display');
  const phaseBadgeEl = document.getElementById('pomo-phase-badge');
  const subjectContextEl = document.getElementById('pomo-subject-context');
  const startBtn = document.getElementById('pomo-start-btn');
  const resetBtn = document.getElementById('pomo-reset-btn');
  const skipBtn = document.getElementById('pomo-skip-btn');
  const autoAdvanceEl = document.getElementById('pomo-auto-advance');
  const customRowEl = document.getElementById('pomo-custom-row');
  const customFocusInput = document.getElementById('pomo-custom-focus');
  const customBreakInput = document.getElementById('pomo-custom-break');
  const applyCustomBtn = document.getElementById('pomo-apply-custom');
  const todayTotalEl = document.getElementById('pomo-today-total');
  const statsListEl = document.getElementById('pomo-stats-list');
  const presetBtns = [...document.querySelectorAll('[data-pomo-preset]')];

  let config = store.getPomodoroConfig();
  let phase = 'focus'; // 'focus' | 'break'
  let remainingSeconds = config.focusMin * 60;
  let running = false;
  let endTimestamp = 0;
  let tickInterval = null;
  let activeSubject = { id: 'general', title: 'Chưa chọn môn' };

  function syncPresetUi() {
    for (const btn of presetBtns) {
      btn.classList.toggle('is-active', btn.dataset.pomoPreset === config.preset);
    }
    customRowEl.hidden = config.preset !== 'custom';
    customFocusInput.value = String(config.focusMin);
    customBreakInput.value = String(config.breakMin);
    autoAdvanceEl.checked = config.autoAdvance !== false;
  }

  function renderStats() {
    const logs = store.getPomodoroLogs();
    const today = getTodayKey();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    const minDateKey = `${sevenDaysAgo.getFullYear()}-${String(sevenDaysAgo.getMonth() + 1).padStart(2, '0')}-${String(sevenDaysAgo.getDate()).padStart(2, '0')}`;

    let todayMinutes = 0;
    const bySubject = new Map();

    for (const log of logs) {
      if (log.date === today) todayMinutes += log.minutes;
      if (log.date >= minDateKey) {
        const key = log.subjectTitle || 'Học chung';
        bySubject.set(key, (bySubject.get(key) || 0) + log.minutes);
      }
    }

    todayTotalEl.textContent = `Hôm nay: ${todayMinutes}p`;
    statsListEl.innerHTML = '';

    if (bySubject.size === 0) {
      const empty = document.createElement('div');
      empty.style.fontSize = '0.78rem';
      empty.style.color = 'var(--ink-muted)';
      empty.textContent = 'Hoàn thành một phiên học để ghi nhận thống kê 7 ngày theo môn.';
      statsListEl.appendChild(empty);
      return;
    }

    const sorted = [...bySubject.entries()].sort((a, b) => b[1] - a[1]);
    const maxMin = sorted[0][1] || 1;

    for (const [subjectTitle, minutes] of sorted.slice(0, 5)) {
      const row = document.createElement('div');
      row.className = 'stat-row';

      const top = document.createElement('div');
      top.className = 'stat-row-top';
      const nameSpan = document.createElement('span');
      nameSpan.textContent = subjectTitle;
      const valSpan = document.createElement('span');
      valSpan.className = 'chip-mono';
      valSpan.textContent = `${minutes} phút`;
      top.append(nameSpan, valSpan);

      const track = document.createElement('div');
      track.className = 'stat-bar-track';
      const fill = document.createElement('div');
      fill.className = 'stat-bar-fill';
      fill.style.width = `${Math.max(8, Math.round((minutes / maxMin) * 100))}%`;
      track.appendChild(fill);

      row.append(top, track);
      statsListEl.appendChild(row);
    }
  }

  function renderDisplay() {
    const formatted = formatClock(remainingSeconds);
    chipTimeEl.textContent = formatted;
    displayEl.textContent = formatted;
    phaseBadgeEl.textContent = phase === 'focus' ? `Phiên học (${config.focusMin}p)` : `Nghỉ ngơi (${config.breakMin}p)`;
    startBtn.textContent = running ? 'Tạm dừng' : 'Bắt đầu';
    chipBtn.classList.toggle('is-active', running);

    if (running) {
      document.title = `[${formatted}] ${phase === 'focus' ? 'Học' : 'Nghỉ'} · StudyBlog`;
    } else {
      document.title = baseTitle;
    }
  }

  function stopTicker() {
    running = false;
    if (tickInterval) {
      clearInterval(tickInterval);
      tickInterval = null;
    }
  }

  function finishPhase({ logFocus = true } = {}) {
    stopTicker();
    if (phase === 'focus' && logFocus) {
      store.addPomodoroLog({
        subjectId: activeSubject.id,
        subjectTitle: activeSubject.title,
        minutes: config.focusMin,
      });
      renderStats();
    }
    playGentleChime();
    phase = phase === 'focus' ? 'break' : 'focus';
    remainingSeconds = (phase === 'focus' ? config.focusMin : config.breakMin) * 60;
    renderDisplay();

    if (config.autoAdvance) {
      startTimer();
    }
  }

  function startTimer() {
    if (running) return;
    running = true;
    endTimestamp = Date.now() + remainingSeconds * 1000;
    renderDisplay();

    tickInterval = setInterval(() => {
      const nextRemaining = Math.ceil((endTimestamp - Date.now()) / 1000);
      if (nextRemaining <= 0) {
        remainingSeconds = 0;
        renderDisplay();
        finishPhase({ logFocus: true });
      } else {
        remainingSeconds = nextRemaining;
        renderDisplay();
      }
    }, 250);
  }

  function resetTimer() {
    stopTicker();
    phase = 'focus';
    remainingSeconds = config.focusMin * 60;
    renderDisplay();
  }

  function applyPreset(presetKey, customFocus, customBreak) {
    if (presetKey === '30-5') {
      config = { ...config, preset: '30-5', focusMin: 30, breakMin: 5 };
    } else if (presetKey === '60-10') {
      config = { ...config, preset: '60-10', focusMin: 60, breakMin: 10 };
    } else {
      const f = Math.min(180, Math.max(1, Number.parseInt(customFocus ?? config.focusMin, 10) || 45));
      const b = Math.min(60, Math.max(1, Number.parseInt(customBreak ?? config.breakMin, 10) || 10));
      config = { ...config, preset: 'custom', focusMin: f, breakMin: b };
    }
    store.setPomodoroConfig(config);
    syncPresetUi();
    resetTimer();
  }

  for (const btn of presetBtns) {
    btn.addEventListener('click', () => {
      const preset = btn.dataset.pomoPreset;
      if (preset === 'custom') {
        config = { ...config, preset: 'custom' };
        store.setPomodoroConfig(config);
        syncPresetUi();
      } else {
        applyPreset(preset);
      }
    });
  }

  applyCustomBtn?.addEventListener('click', () => {
    applyPreset('custom', customFocusInput.value, customBreakInput.value);
  });

  startBtn?.addEventListener('click', () => {
    if (running) {
      remainingSeconds = Math.max(0, Math.ceil((endTimestamp - Date.now()) / 1000));
      stopTicker();
      renderDisplay();
    } else {
      startTimer();
    }
  });

  resetBtn?.addEventListener('click', resetTimer);

  skipBtn?.addEventListener('click', () => {
    finishPhase({ logFocus: false });
  });

  autoAdvanceEl?.addEventListener('change', () => {
    config = { ...config, autoAdvance: autoAdvanceEl.checked };
    store.setPomodoroConfig(config);
  });

  syncPresetUi();
  renderDisplay();
  renderStats();

  return {
    setSubject(subject) {
      if (!subject) return;
      activeSubject = { id: subject.id, title: subject.title };
      subjectContextEl.textContent = `Môn: ${subject.title}`;
    },
  };
}
