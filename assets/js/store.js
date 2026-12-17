const KEYS = {
  theme: 'studyblog:theme',
  focusMode: 'studyblog:focusMode',
  sidebarCollapsed: 'studyblog:sidebarCollapsed',
  completedLessons: 'studyblog:completedLessons',
  lastLesson: 'studyblog:lastLesson',
  pomodoroConfig: 'studyblog:pomodoroConfig',
  pomodoroLogs: 'studyblog:pomodoroLogs',
  musicState: 'studyblog:musicState',
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const store = {
  getTheme() {
    const val = localStorage.getItem(KEYS.theme);
    return ['light', 'sepia', 'dark'].includes(val) ? val : 'light';
  },
  setTheme(theme) {
    localStorage.setItem(KEYS.theme, theme);
  },

  getFocusMode() {
    return localStorage.getItem(KEYS.focusMode) === 'true';
  },
  setFocusMode(enabled) {
    localStorage.setItem(KEYS.focusMode, String(Boolean(enabled)));
  },

  getSidebarCollapsed() {
    return localStorage.getItem(KEYS.sidebarCollapsed) === 'true';
  },
  setSidebarCollapsed(collapsed) {
    localStorage.setItem(KEYS.sidebarCollapsed, String(Boolean(collapsed)));
  },

  getCompletedLessons() {
    const arr = readJson(KEYS.completedLessons, []);
    return new Set(Array.isArray(arr) ? arr : []);
  },
  toggleLessonCompleted(lessonId) {
    const set = this.getCompletedLessons();
    if (set.has(lessonId)) {
      set.delete(lessonId);
    } else {
      set.add(lessonId);
    }
    writeJson(KEYS.completedLessons, [...set]);
    return set.has(lessonId);
  },

  getLastLesson() {
    return localStorage.getItem(KEYS.lastLesson) || '';
  },
  setLastLesson(lessonId) {
    if (lessonId) localStorage.setItem(KEYS.lastLesson, lessonId);
  },

  getPomodoroConfig() {
    return readJson(KEYS.pomodoroConfig, {
      preset: '30-5',
      focusMin: 30,
      breakMin: 5,
      autoAdvance: true,
    });
  },
  setPomodoroConfig(config) {
    writeJson(KEYS.pomodoroConfig, config);
  },

  getPomodoroLogs() {
    const logs = readJson(KEYS.pomodoroLogs, []);
    return Array.isArray(logs) ? logs : [];
  },
  addPomodoroLog({ subjectId, subjectTitle, minutes }) {
    if (!minutes || minutes <= 0) return;
    const logs = this.getPomodoroLogs();
    logs.push({
      date: getTodayKey(),
      subjectId: subjectId || 'general',
      subjectTitle: subjectTitle || 'Học chung',
      minutes,
      ts: Date.now(),
    });
    // Keep last 400 logs so storage stays compact
    writeJson(KEYS.pomodoroLogs, logs.slice(-400));
  },

  getMusicState() {
    const saved = readJson(KEYS.musicState, {});
    return {
      genre: 'all',
      shuffle: false,
      volume: 0.65,
      favorites: [],
      ...(saved && typeof saved === 'object' ? saved : {}),
    };
  },
  setMusicState(nextState) {
    writeJson(KEYS.musicState, nextState);
  },
};
