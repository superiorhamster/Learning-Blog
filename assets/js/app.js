import { clearLessonCache, loadAndRenderLesson } from './content-loader.js';
import { rerenderMermaidForTheme } from './diagram-renderer.js';
import { initLightbox } from './lightbox.js';
import { createMusicPlayer } from './music-player.js';
import { createPomodoroController } from './pomodoro.js';
import { createSearchModal } from './search.js';
import { store } from './store.js';

const THEMES = ['light', 'sepia', 'dark'];
const THEME_ICONS = {
  light: '☀',
  sepia: '▤',
  dark: '☾',
};
const THEME_LABELS = {
  light: 'Giao diện Sáng',
  sepia: 'Giao diện Giấy đọc sách',
  dark: 'Giao diện Tối',
};

let contentManifest = { subjects: [] };
let activeSubject = null;
let activeChapter = null;
let activeLesson = null;
let completedSet = store.getCompletedLessons();
let pomodoroCtrl = null;
let musicCtrl = null;
let searchCtrl = null;
const expandedChapters = new Set();

const subjectTabsEl = document.getElementById('subject-tabs');
const sidebarTitleEl = document.getElementById('sidebar-subject-title');
const sidebarDescEl = document.getElementById('sidebar-subject-desc');
const chapterListEl = document.getElementById('chapter-list');
const sidebarProgressEl = document.getElementById('sidebar-progress-summary');
const breadcrumbEl = document.getElementById('lesson-breadcrumb');
const articleEl = document.getElementById('lesson-article');
const tocListEl = document.getElementById('toc-list');
const footerNavEl = document.getElementById('lesson-footer-nav');
const markDoneBtn = document.getElementById('mark-done-btn');
const focusModeBtn = document.getElementById('focus-mode-btn');
const themeToggleBtn = document.getElementById('theme-toggle-btn');
const sidebarToggleBtn = document.getElementById('sidebar-toggle-btn');
const sidebarBackdrop = document.getElementById('sidebar-backdrop');
const exportDialog = document.getElementById('export-dialog');
const exportForm = document.getElementById('export-form');
let exportTarget = null;

function openExport(scope, target) {
  exportTarget = { scope, id: target.id };
  document.getElementById('export-scope-label').textContent = `${scope === 'subject' ? 'Môn' : scope === 'chapter' ? 'Chương' : 'Part'}: ${target.title}`;
  document.getElementById('export-include-slides').checked = false;
  exportDialog.showModal();
}

exportForm.addEventListener('submit', (event) => {
  if (event.submitter?.value !== 'export' || !exportTarget) return;
  const params = new URLSearchParams({ ...exportTarget, slides: String(document.getElementById('export-include-slides').checked) });
  const printWindow = window.open(`print.html?${params}`, '_blank');
  if (!printWindow) {
    event.preventDefault();
    document.getElementById('export-scope-label').textContent = 'Trình duyệt đã chặn cửa sổ in. Hãy cho phép cửa sổ bật lên rồi thử lại.';
  }
});
document.getElementById('export-lesson-btn').addEventListener('click', () => activeLesson && openExport('lesson', activeLesson));
document.getElementById('export-subject-btn').addEventListener('click', () => activeSubject && openExport('subject', activeSubject));

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  store.setTheme(theme);
  themeToggleBtn.textContent = THEME_ICONS[theme] || '☀';
  themeToggleBtn.title = `${THEME_LABELS[theme]} (bấm để đổi)`;
}

function applyFocusMode(enabled) {
  document.body.dataset.focus = String(Boolean(enabled));
  store.setFocusMode(enabled);
  focusModeBtn.classList.toggle('is-done', Boolean(enabled));
}

function applySidebarCollapsed(collapsed) {
  document.body.dataset.sidebarCollapsed = String(Boolean(collapsed));
  store.setSidebarCollapsed(collapsed);
}

function closeMobileSidebar() {
  delete document.body.dataset.mobileSidebar;
}

function flattenLessons() {
  const list = [];
  for (const subject of contentManifest.subjects || []) {
    for (const chapter of subject.chapters || []) {
      for (const lesson of chapter.lessons || []) {
        list.push({ subject, chapter, lesson });
      }
    }
  }
  return list;
}

function findTargetFromId(targetId) {
  if (!targetId) return null;
  const parts = targetId.split('/').filter(Boolean);
  const subjects = contentManifest.subjects || [];
  if (subjects.length === 0) return null;

  const subject = subjects.find((s) => s.slug === parts[0]) || subjects[0];
  const chapter =
    (subject.chapters || []).find((c) => c.slug === parts[1]) ||
    subject.chapters?.[0] ||
    null;
  const lesson =
    (chapter?.lessons || []).find((l) => l.slug === parts[2]) ||
    chapter?.lessons?.[0] ||
    null;

  return { subject, chapter, lesson };
}

function renderSubjectTabs() {
  subjectTabsEl.innerHTML = '';
  for (const subject of contentManifest.subjects || []) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.role = 'tab';
    btn.className = 'subject-tab';
    btn.setAttribute('aria-selected', String(activeSubject?.id === subject.id));

    if (subject.icon) {
      const iconSpan = document.createElement('span');
      iconSpan.className = 'subject-tab-icon';
      iconSpan.textContent = subject.icon;
      btn.appendChild(iconSpan);
    }

    const labelSpan = document.createElement('span');
    labelSpan.textContent = subject.title;
    btn.appendChild(labelSpan);

    btn.addEventListener('click', () => {
      const firstChapter = subject.chapters?.[0] || null;
      const firstLesson = firstChapter?.lessons?.[0] || null;
      selectRoute({ subject, chapter: firstChapter, lesson: firstLesson });
    });

    subjectTabsEl.appendChild(btn);
  }
}

function createNavigationIcon(kind) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.6');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('navigation-icon');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', kind === 'folder'
    ? 'M3 7V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7Z'
    : 'M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8l-5-5Zm0 0v5h5M8 12h8M8 16h6');
  svg.appendChild(path);
  return svg;
}

function renderChapterSidebar() {
  const scrollTop = chapterListEl.closest('.sidebar').scrollTop;
  const focusedLessonId = document.activeElement?.dataset.lessonId;
  chapterListEl.innerHTML = '';
  if (!activeSubject) {
    sidebarTitleEl.textContent = 'Chưa có môn học';
    sidebarDescEl.textContent = 'Hãy thêm thư mục môn học vào content/ và chạy npm run scan.';
    sidebarProgressEl.textContent = '0/0 bài đã học';
    return;
  }

  sidebarTitleEl.textContent = activeSubject.title;
  sidebarDescEl.textContent = activeSubject.description || '';

  let totalSubjectLessons = 0;
  let doneSubjectLessons = 0;

  for (const [index, chapter] of (activeSubject.chapters || []).entries()) {
    const lessons = chapter.lessons || [];
    const doneInChapter = lessons.filter((l) => completedSet.has(l.id)).length;
    totalSubjectLessons += lessons.length;
    doneSubjectLessons += doneInChapter;

    const li = document.createElement('li');
    li.className = 'chapter-tree-node';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chapter-btn';
    btn.classList.toggle('is-active', activeChapter?.id === chapter.id);
    btn.title = chapter.title;
    const isExpanded = expandedChapters.has(chapter.id);
    btn.setAttribute('aria-expanded', String(isExpanded));
    const childrenId = `chapter-lessons-${index}`;
    btn.setAttribute('aria-controls', childrenId);

    const chevron = document.createElement('span');
    chevron.className = 'chapter-chevron';
    chevron.setAttribute('aria-hidden', 'true');
    chevron.textContent = '›';

    const titleSpan = document.createElement('span');
    titleSpan.className = 'chapter-title';
    titleSpan.textContent = chapter.title;

    const countSpan = document.createElement('span');
    countSpan.className = 'chapter-count';
    countSpan.textContent = `${doneInChapter}/${lessons.length}`;

    btn.append(chevron, createNavigationIcon('folder'), titleSpan, countSpan);
    const lessonList = document.createElement('ul');
    lessonList.id = childrenId;
    lessonList.className = 'chapter-lessons';
    lessonList.hidden = !isExpanded;

    btn.addEventListener('click', () => {
      const willExpand = lessonList.hidden;
      lessonList.hidden = !willExpand;
      btn.setAttribute('aria-expanded', String(willExpand));
      if (willExpand) expandedChapters.add(chapter.id);
      else expandedChapters.delete(chapter.id);
    });

    for (const lesson of lessons) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.className = 'sidebar-lesson';
      link.href = `#${lesson.id}`;
      link.dataset.lessonId = lesson.id;
      link.title = lesson.title;
      if (activeLesson?.id === lesson.id) link.setAttribute('aria-current', 'page');

      const label = document.createElement('span');
      label.className = 'sidebar-lesson-title';
      label.textContent = lesson.title;
      link.append(createNavigationIcon('file'), label);

      if (completedSet.has(lesson.id)) {
        const done = document.createElement('span');
        done.className = 'lesson-done-marker';
        done.textContent = '✓';
        done.setAttribute('aria-label', 'Đã học');
        link.appendChild(done);
      }

      link.addEventListener('click', (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        selectRoute({ subject: activeSubject, chapter, lesson });
        closeMobileSidebar();
      });
      const lessonRow = document.createElement('div');
      lessonRow.className = 'lesson-export-row';
      const exportPart = document.createElement('button');
      exportPart.type = 'button';
      exportPart.className = 'export-icon-btn';
      exportPart.textContent = '⎙';
      exportPart.title = `Xuất PDF ${lesson.title}`;
      exportPart.setAttribute('aria-label', exportPart.title);
      exportPart.addEventListener('click', () => openExport('lesson', lesson));
      lessonRow.append(link, exportPart);
      item.appendChild(lessonRow);
      lessonList.appendChild(item);
    }

    if (!lessons.length) {
      const empty = document.createElement('li');
      empty.className = 'chapter-empty';
      empty.textContent = 'Chưa có bài học';
      lessonList.appendChild(empty);
    }

    const chapterRow = document.createElement('div');
    chapterRow.className = 'chapter-export-row';
    const exportBtn = document.createElement('button');
    exportBtn.type = 'button';
    exportBtn.className = 'export-icon-btn';
    exportBtn.textContent = '⎙';
    exportBtn.title = `Xuất PDF ${chapter.title}`;
    exportBtn.setAttribute('aria-label', exportBtn.title);
    exportBtn.addEventListener('click', () => openExport('chapter', chapter));
    chapterRow.append(btn, exportBtn);
    li.append(chapterRow, lessonList);
    chapterListEl.appendChild(li);
  }

  sidebarProgressEl.textContent = `${doneSubjectLessons}/${totalSubjectLessons} bài đã học`;
  chapterListEl.closest('.sidebar').scrollTop = scrollTop;
  if (focusedLessonId) {
    [...chapterListEl.querySelectorAll('.sidebar-lesson')]
      .find((link) => link.dataset.lessonId === focusedLessonId)?.focus({ preventScroll: true });
  }
}

function updateMarkDoneButton() {
  if (!activeLesson) {
    markDoneBtn.hidden = true;
    return;
  }
  markDoneBtn.hidden = false;
  const isDone = completedSet.has(activeLesson.id);
  markDoneBtn.classList.toggle('is-done', isDone);
  markDoneBtn.textContent = isDone ? '✓ Đã học xong' : '✓ Đánh dấu đã học';
}

function renderBreadcrumb() {
  breadcrumbEl.innerHTML = '';
  const parts = [activeSubject?.title, activeChapter?.title, activeLesson?.title].filter(Boolean);
  parts.forEach((text, index) => {
    if (index > 0) {
      const sep = document.createElement('span');
      sep.className = 'breadcrumb-sep';
      sep.textContent = '/';
      breadcrumbEl.appendChild(sep);
    }
    const span = document.createElement('span');
    span.textContent = text;
    breadcrumbEl.appendChild(span);
  });
}

function renderFooterNav() {
  footerNavEl.innerHTML = '';
  if (!activeLesson) return;

  const flat = flattenLessons();
  const idx = flat.findIndex((item) => item.lesson.id === activeLesson.id);
  if (idx === -1) return;

  const prev = flat[idx - 1];
  const next = flat[idx + 1];

  if (prev) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-card prev';
    btn.innerHTML = `<span class="nav-card-label">← Bài trước</span><span class="nav-card-title"></span>`;
    btn.querySelector('.nav-card-title').textContent = prev.lesson.title;
    btn.addEventListener('click', () => selectRoute(prev));
    footerNavEl.appendChild(btn);
  }

  if (next) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-card next';
    btn.innerHTML = `<span class="nav-card-label">Bài tiếp →</span><span class="nav-card-title"></span>`;
    btn.querySelector('.nav-card-title').textContent = next.lesson.title;
    btn.addEventListener('click', () => selectRoute(next));
    footerNavEl.appendChild(btn);
  }
}

async function selectRoute({ subject, chapter, lesson }, { updateHash = true } = {}) {
  if (chapter) expandedChapters.add(chapter.id);
  activeSubject = subject;
  activeChapter = chapter;
  activeLesson = lesson;

  pomodoroCtrl?.setSubject(subject);
  renderSubjectTabs();
  renderChapterSidebar();
  updateMarkDoneButton();
  renderBreadcrumb();
  renderFooterNav();

  if (lesson) {
    store.setLastLesson(lesson.id);
    if (updateHash) {
      const nextHash = `#${lesson.id}`;
      if (window.location.hash !== nextHash) {
        history.pushState(null, '', nextHash);
      }
    }
    try {
      await loadAndRenderLesson({
        lesson,
        articleEl,
        tocListEl,
        appTheme: document.documentElement.dataset.theme,
      });
      window.scrollTo({ top: 0, behavior: 'auto' });
    } catch (err) {
      articleEl.innerHTML = `<div class="empty-state">${err.message}</div>`;
    }
  } else {
    tocListEl.innerHTML = '';
    articleEl.innerHTML =
      '<div class="empty-state">Chương này chưa có bài học HTML nào. Hãy thêm file <code>.html</code> vào thư mục chương.</div>';
  }
}

function setupPopovers() {
  const configs = [
    { btnId: 'pomo-chip-btn', panelId: 'pomo-popover' },
    { btnId: 'music-chip-btn', panelId: 'music-popover' },
  ];

  function closeAll(exceptPanelId = null) {
    for (const { btnId, panelId } of configs) {
      if (panelId === exceptPanelId) continue;
      document.getElementById(panelId).hidden = true;
      document.getElementById(btnId).setAttribute('aria-expanded', 'false');
    }
  }

  for (const { btnId, panelId } of configs) {
    const btn = document.getElementById(btnId);
    const panel = document.getElementById(panelId);

    btn?.addEventListener('click', (event) => {
      event.stopPropagation();
      const willOpen = panel.hidden;
      closeAll(willOpen ? panelId : null);
      panel.hidden = !willOpen;
      btn.setAttribute('aria-expanded', String(willOpen));
    });
  }

  for (const closeBtn of document.querySelectorAll('[data-close-popover]')) {
    closeBtn.addEventListener('click', () => closeAll());
  }

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (
      !target.closest('.popover-panel') &&
      !target.closest('#pomo-chip-btn') &&
      !target.closest('#music-chip-btn')
    ) {
      closeAll();
    }
  });
}

async function fetchManifests() {
  const [contentRes, musicRes] = await Promise.all([
    fetch(`data/content-manifest.json?t=${Date.now()}`),
    fetch(`data/music-manifest.json?t=${Date.now()}`),
  ]);
  const nextContent = contentRes.ok ? await contentRes.json() : { subjects: [] };
  const nextMusic = musicRes.ok ? await musicRes.json() : { genres: [], tracks: [] };
  return { nextContent, nextMusic };
}

function setupLocalLiveReload() {
  if (!['localhost', '127.0.0.1'].includes(window.location.hostname)) return;
  try {
    const evtSource = new EventSource('/events');
    evtSource.addEventListener('reload', async () => {
      clearLessonCache();
      const { nextContent, nextMusic } = await fetchManifests();
      contentManifest = nextContent;
      searchCtrl?.updateManifest(contentManifest);
      musicCtrl?.updateManifest(nextMusic);

      const target = findTargetFromId(activeLesson?.id || store.getLastLesson());
      if (target) {
        await selectRoute(target, { updateHash: false });
      }
    });
  } catch {
    // Static preview without SSE
  }
}

async function bootstrap() {
  applyTheme(store.getTheme());
  applyFocusMode(store.getFocusMode());
  applySidebarCollapsed(store.getSidebarCollapsed());
  initLightbox();
  setupPopovers();

  const { nextContent, nextMusic } = await fetchManifests();
  contentManifest = nextContent;

  pomodoroCtrl = createPomodoroController();
  musicCtrl = createMusicPlayer(nextMusic);
  searchCtrl = createSearchModal({
    onSelectLesson: (lessonId) => {
      const target = findTargetFromId(lessonId);
      if (target) selectRoute(target);
    },
  });
  searchCtrl.updateManifest(contentManifest);

  themeToggleBtn?.addEventListener('click', () => {
    const current = document.documentElement.dataset.theme || 'light';
    const nextTheme = THEMES[(THEMES.indexOf(current) + 1) % THEMES.length];
    applyTheme(nextTheme);
    rerenderMermaidForTheme(articleEl, nextTheme);
  });

  focusModeBtn?.addEventListener('click', () => {
    const isFocused = document.body.dataset.focus === 'true';
    applyFocusMode(!isFocused);
  });

  sidebarToggleBtn?.addEventListener('click', () => {
    if (window.innerWidth <= 820) {
      const isOpen = document.body.dataset.mobileSidebar === 'open';
      if (isOpen) closeMobileSidebar();
      else document.body.dataset.mobileSidebar = 'open';
    } else {
      const collapsed = document.body.dataset.sidebarCollapsed === 'true';
      applySidebarCollapsed(!collapsed);
    }
  });

  sidebarBackdrop?.addEventListener('click', closeMobileSidebar);

  markDoneBtn?.addEventListener('click', () => {
    if (!activeLesson) return;
    store.toggleLessonCompleted(activeLesson.id);
    completedSet = store.getCompletedLessons();
    updateMarkDoneButton();
    renderChapterSidebar();
  });

  document.getElementById('brand-home')?.addEventListener('click', (event) => {
    event.preventDefault();
    const first = flattenLessons()[0];
    if (first) selectRoute(first);
  });

  window.addEventListener('hashchange', () => {
    const hashId = window.location.hash.replace(/^#\/?/, '');
    const target = findTargetFromId(hashId);
    if (target) selectRoute(target, { updateHash: false });
  });

  const initialId = window.location.hash.replace(/^#\/?/, '') || store.getLastLesson();
  const initialTarget = findTargetFromId(initialId) || flattenLessons()[0];
  if (initialTarget) {
    await selectRoute(initialTarget, { updateHash: !window.location.hash });
  } else {
    renderChapterSidebar();
    articleEl.innerHTML =
      '<div class="empty-state">Chưa có bài học nào trong <code>content/</code>. Hãy thêm bài và chạy <code>npm run scan</code>.</div>';
  }

  setupLocalLiveReload();
}

bootstrap();
