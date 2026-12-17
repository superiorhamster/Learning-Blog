import { prepareLessonFragment, encodePathSegments } from './content-loader.js';
import { enhanceArticleContent } from './diagram-renderer.js';
import { selectExportLessons } from './print-model.js';

const status = document.getElementById('print-status');
const warningsEl = document.getElementById('print-warnings');
const button = document.getElementById('print-button');
const content = document.getElementById('print-content');
const params = new URLSearchParams(location.search);
const warnings = [];
const warn = (message) => { warnings.push(message); warningsEl.hidden = false; warningsEl.textContent = warnings.join('\n'); };
const timeout = (p, ms, message) => Promise.race([p, new Promise((_, reject) => setTimeout(() => reject(new Error(message)), ms))]);

function prefixIds(root, prefix) {
  const mapping = new Map();
  root.querySelectorAll('[id]').forEach(el => { const old = el.id; const next = `${prefix}-${old}`; mapping.set(old, next); el.id = next; });
  root.querySelectorAll('*').forEach(el => {
    for (const attr of [...el.attributes]) {
      let value = attr.value;
      value = value.replace(/url\(#([^)]*)\)/g, (all, id) => mapping.has(id) ? `url(#${mapping.get(id)})` : all);
      if ((attr.name === 'href' || attr.name === 'xlink:href') && value.startsWith('#') && mapping.has(value.slice(1))) value = `#${mapping.get(value.slice(1))}`;
      if (['for','aria-labelledby','aria-describedby','aria-controls'].includes(attr.name)) value = value.split(/\s+/).map(id => mapping.get(id) || id).join(' ');
      if (value !== attr.value) el.setAttribute(attr.name, value);
    }
  });
}

async function waitImages(root, label) {
  await Promise.all([...root.querySelectorAll('img')].map(async img => {
    img.loading = 'eager';
    try { await timeout(img.decode(), 20000, 'quá thời gian tải'); }
    catch { warn(`${label}: không tải được ảnh ${img.getAttribute('alt') || img.src}.`); }
  }));
}

async function waitForDrawio(root) {
  const pending = [...root.querySelectorAll('.mxgraph')].filter(el => !el.querySelector('svg'));
  await Promise.all(pending.map(el => new Promise(resolve => {
    const observer = new MutationObserver(() => { if (el.querySelector('svg')) finish(); });
    const timer = setTimeout(finish, 12000);
    function finish() { clearTimeout(timer); observer.disconnect(); resolve(); }
    observer.observe(el, { childList: true, subtree: true });
    if (el.querySelector('svg')) finish();
  })));
}

async function waitForStylesheets() {
  const links = [...document.querySelectorAll('link[rel="stylesheet"]')];
  await Promise.all(links.map(link => {
    if (link.sheet) return Promise.resolve();
    return timeout(new Promise((resolve, reject) => {
      link.addEventListener('load', resolve, { once: true });
      link.addEventListener('error', () => reject(new Error('không tải được stylesheet')), { once: true });
    }), 12000, 'stylesheet chưa tải');
  }));
}

async function main() {
  const response = await fetch('data/content-manifest.json');
  if (!response.ok) throw new Error('Không tải được danh sách bài học.');
  const { title, lessons } = selectExportLessons(await response.json(), params.get('scope'), params.get('id'));
  if (!lessons.length) throw new Error('Không có bài học để xuất.');
  document.title = title;
  const cover = document.createElement('section');
  cover.className = 'notebook-cover';
  const brand = document.createElement('p'); brand.className = 'notebook-brand'; brand.textContent = 'STUDYBLOG · SỔ TAY HỌC TẬP';
  const coverTitle = document.createElement('h1'); coverTitle.textContent = title;
  const coverInfo = document.createElement('p'); coverInfo.className = 'notebook-cover-info';
  coverInfo.textContent = `${lessons.length} bài học · ${params.get('slides') === 'true' ? 'Kèm slide tham chiếu' : 'Tham chiếu slide trong bài'}`;
  cover.append(brand, coverTitle, coverInfo);
  const contents = document.createElement('nav'); contents.className = 'notebook-contents'; contents.setAttribute('aria-label', 'Mục lục sổ tay');
  const contentsTitle = document.createElement('h2'); contentsTitle.textContent = 'Mục lục'; contents.appendChild(contentsTitle);
  let lastChapter = null; let contentsList = null;
  for (const [i, entry] of lessons.entries()) {
    if (entry.chapter.id !== lastChapter) {
      lastChapter = entry.chapter.id;
      const heading = document.createElement('h3'); heading.textContent = entry.chapter.title; contents.appendChild(heading);
      contentsList = document.createElement('ol'); contents.appendChild(contentsList);
    }
    const item = document.createElement('li'); const link = document.createElement('a');
    link.href = `#notebook-lesson-${i}`; link.textContent = entry.lesson.title; item.appendChild(link); contentsList.appendChild(item);
  }
  content.append(cover, contents);
  let slideIndex = {};
  if (params.get('slides') === 'true') {
    try { const res = await fetch('slides/slide-export-index.json'); if (!res.ok) throw Error(); slideIndex = await res.json(); }
    catch { warn('Không tải được dữ liệu slide. Bạn vẫn có thể in nội dung bài.'); }
  }
  lastChapter = null;
  for (const [i, entry] of lessons.entries()) {
    const { lesson, chapter } = entry;
    if (params.get('scope') === 'subject' && chapter.id !== lastChapter) {
      const divider = document.createElement('div'); divider.className = 'notebook-chapter';
      const label = document.createElement('span'); label.textContent = 'CHƯƠNG';
      const heading = document.createElement('h2'); heading.textContent = chapter.title;
      divider.append(label, heading); content.appendChild(divider);
    }
    lastChapter = chapter.id;
    status.textContent = `Đang chuẩn bị ${i + 1}/${lessons.length}: ${lesson.title}`;
    const section = document.createElement('section');
    section.className = 'print-lesson prose';
    section.dataset.lessonId = lesson.id;
    section.id = `notebook-lesson-${i}`;
    content.appendChild(section);
    try {
      const { fragment, styles } = await prepareLessonFragment(lesson);
      prefixIds(fragment, `lesson-${i}`);
      // Lesson styles are scoped to their containing section in supporting browsers.
      for (const css of styles) { const tag = document.createElement('style'); tag.textContent = `@scope (.print-lesson[data-lesson-id="${CSS.escape(lesson.id)}"]) { ${css} }`; section.appendChild(tag); }
      section.appendChild(fragment);
      section.querySelectorAll('details').forEach(el => { el.open = true; });
      const mathSource = section.cloneNode(true);
      mathSource.querySelectorAll('pre, code, script, style, svg').forEach(el => el.remove());
      const hasMath = Boolean(section.querySelector('.math')) || /\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$[^$\n]+?\$/.test(mathSource.textContent || '');
      await timeout(enhanceArticleContent(section, 'light'), 45000, 'quá thời gian dựng sơ đồ');
      await waitForDrawio(section);
      await waitImages(section, lesson.title);
      const failed = section.querySelectorAll('.diagram-fallback, .katex-error').length;
      if (failed) warn(`${lesson.title}: ${failed} sơ đồ hoặc công thức chưa dựng được.`);
      if (hasMath && !section.querySelector('.katex')) warn(`${lesson.title}: công thức chưa dựng được; bản in có thể hiện mã LaTeX.`);
      if ([...section.querySelectorAll('.mxgraph')].some(el => !el.querySelector('svg'))) warn(`${lesson.title}: sơ đồ draw.io chưa sẵn sàng.`);
    } catch (err) { warn(`${lesson.title}: ${err.message}`); }
    if (params.get('slides') === 'true') {
      const entry = slideIndex.lessons?.[lesson.id];
      if (!entry) { warn(`${lesson.title}: chưa có ánh xạ slide.`); continue; }
      if (entry.missing?.length) warn(`${lesson.title}: chưa xác định được slide ${entry.missing.join(', ')}.`);
      for (const slide of entry.slides || []) {
        const figure = document.createElement('figure'); figure.className = 'print-slide';
        const label = `${slide.source || entry.source} — slide ${slide.number}`;
        const img = document.createElement('img'); img.alt = label; img.src = encodePathSegments(slide.src); img.loading = 'eager';
        const caption = document.createElement('figcaption'); caption.textContent = label;
        figure.append(img, caption); section.appendChild(figure); await waitImages(figure, lesson.title);
      }
    }
  }
  try { await waitForStylesheets(); } catch { warn('Một số kiểu chữ hoặc định dạng chưa tải; hãy kiểm tra bản xem trước.'); }
  try { await timeout(document.fonts.ready, 12000, 'font chưa tải'); } catch { warn('Một số phông chữ chưa tải; bản in có thể dùng phông dự phòng.'); }
  status.textContent = `Đã chuẩn bị ${lessons.length} bài.${warnings.length ? ' Hãy xem các cảnh báo trước khi in.' : ' Chọn In / Lưu thành PDF.'}`;
  button.disabled = false;
  button.addEventListener('click', () => window.print());
}
main().catch(err => { status.textContent = `Không thể chuẩn bị bản in: ${err.message}`; });
