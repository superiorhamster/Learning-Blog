import { enhanceArticleContent } from './diagram-renderer.js';
import { openLightbox } from './lightbox.js';

const lessonHtmlCache = new Map();
let activeLessonStyleEls = [];

export function clearLessonCache() {
  lessonHtmlCache.clear();
}

export function encodePathSegments(relPath) {
  return relPath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

export function resolveRelativeUrl(baseDir, rawPath) {
  if (!rawPath) return rawPath;
  if (/^(https?:|mailto:|tel:|data:|blob:|#|\/)/i.test(rawPath)) {
    return rawPath;
  }
  const suffixIdx = rawPath.search(/[?#]/);
  const pathPart = suffixIdx === -1 ? rawPath : rawPath.slice(0, suffixIdx);
  const suffix = suffixIdx === -1 ? '' : rawPath.slice(suffixIdx);
  const cleanRel = pathPart.replace(/^\.\//, '');
  const baseSegments = baseDir ? baseDir.split('/').filter(Boolean) : [];
  const relSegments = cleanRel.split('/');

  for (const seg of relSegments) {
    if (seg === '.' || seg === '') continue;
    if (seg === '..') {
      baseSegments.pop();
    } else {
      baseSegments.push(seg);
    }
  }
  return baseSegments.map((s) => encodeURIComponent(s)).join('/') + suffix;
}

/** Fetch and prepare a lesson without mutating the persistent reader shell. */
export async function prepareLessonFragment(lesson) {
  const encodedSrc = encodePathSegments(lesson.src);
  let htmlText = lessonHtmlCache.get(encodedSrc);
  if (!htmlText) {
    const res = await fetch(encodedSrc);
    if (!res.ok) throw new Error(`Không tải được bài học (${res.status})`);
    htmlText = await res.text();
    lessonHtmlCache.set(encodedSrc, htmlText);
  }
  const doc = new DOMParser().parseFromString(htmlText, 'text/html');
  const styles = [...doc.querySelectorAll('style')].map((style) => style.textContent);
  doc.querySelectorAll('style').forEach((style) => style.remove());
  const fragment = document.createDocumentFragment();
  for (const child of [...doc.body.childNodes]) fragment.appendChild(document.importNode(child, true));
  for (const node of fragment.querySelectorAll('img[src], source[src]')) {
    node.setAttribute('src', resolveRelativeUrl(lesson.dir, node.getAttribute('src')));
  }
  for (const link of fragment.querySelectorAll('a[download][href]')) {
    link.setAttribute('href', resolveRelativeUrl(lesson.dir, link.getAttribute('href')));
  }
  for (const node of fragment.querySelectorAll('div.drawio[data-src], drawio-diagram[src]')) {
    const attr = node.hasAttribute('data-src') ? 'data-src' : 'src';
    node.setAttribute(attr, resolveRelativeUrl(lesson.dir, node.getAttribute(attr)));
  }
  return { fragment, styles };
}

function getHeadingLabel(heading) {
  const clone = heading.cloneNode(true);
  clone.querySelectorAll('.katex-mathml').forEach((node) => node.remove());
  return clone.textContent.replace(/\s+/g, ' ').trim();
}

function wrapTables(articleEl) {
  for (const table of [...articleEl.querySelectorAll('table')]) {
    if (table.closest('.lesson-table-scroll')) continue;
    const wrapper = document.createElement('div');
    wrapper.className = 'lesson-table-scroll';
    table.parentNode.insertBefore(wrapper, table);
    wrapper.appendChild(table);
  }
}

function buildToc(articleEl, tocListEl) {
  tocListEl.innerHTML = '';
  const headings = [...articleEl.querySelectorAll('h2, h3')];
  if (headings.length === 0) {
    const emptyLi = document.createElement('li');
    emptyLi.className = 'toc-link';
    emptyLi.textContent = 'Không có mục lục con';
    tocListEl.appendChild(emptyLi);
    return;
  }

  const usedIds = new Set();
  const links = [];

  for (let i = 0; i < headings.length; i += 1) {
    const h = headings[i];
    let id = h.id || `sec-${i + 1}`;
    while (usedIds.has(id)) id += '-';
    usedIds.add(id);
    h.id = id;

    const li = document.createElement('li');
    const a = document.createElement('a');
    a.className = 'toc-link';
    a.dataset.level = h.tagName === 'H3' ? '3' : '2';
    a.href = `#toc-${id}`;
    a.textContent = getHeadingLabel(h);
    a.addEventListener('click', (event) => {
      event.preventDefault();
      h.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    li.appendChild(a);
    tocListEl.appendChild(li);
    links.push({ heading: h, link: a });
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          for (const item of links) {
            item.link.classList.toggle('is-active', item.heading === entry.target);
          }
        }
      }
    },
    { rootMargin: '-90px 0px -65% 0px', threshold: 0.1 },
  );

  for (const { heading } of links) {
    observer.observe(heading);
  }
}

export async function loadAndRenderLesson({ lesson, articleEl, tocListEl, appTheme }) {
  for (const oldStyle of activeLessonStyleEls) {
    oldStyle.remove();
  }
  activeLessonStyleEls = [];

  articleEl.innerHTML = '<div class="empty-state">Đang tải bài học...</div>';

  const encodedSrc = encodePathSegments(lesson.src);
  let htmlText = lessonHtmlCache.get(encodedSrc);

  if (!htmlText) {
    const res = await fetch(encodedSrc);
    if (!res.ok) {
      throw new Error(`Không tải được bài học (${res.status})`);
    }
    htmlText = await res.text();
    lessonHtmlCache.set(encodedSrc, htmlText);
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlText, 'text/html');

  // Preserve inline styles authored in full HTML or fragments
  for (const styleTag of doc.querySelectorAll('style')) {
    const clonedStyle = document.createElement('style');
    clonedStyle.textContent = styleTag.textContent;
    document.head.appendChild(clonedStyle);
    activeLessonStyleEls.push(clonedStyle);
    styleTag.remove();
  }

  const fragment = document.createDocumentFragment();
  for (const child of [...doc.body.childNodes]) {
    fragment.appendChild(document.importNode(child, true));
  }

  // Rewrite relative asset URLs based on the lesson's folder
  for (const link of fragment.querySelectorAll('a[download][href]')) {
    link.setAttribute('href', resolveRelativeUrl(lesson.dir, link.getAttribute('href')));
  }
  for (const img of fragment.querySelectorAll('img[src], source[src]')) {
    const raw = img.getAttribute('src');
    img.setAttribute('src', resolveRelativeUrl(lesson.dir, raw));
    if (img.tagName === 'IMG') {
      img.loading = 'lazy';
      img.addEventListener('click', () => {
        openLightbox(img, img.getAttribute('alt') || lesson.title);
      });
    }
  }

  for (const drawioEl of fragment.querySelectorAll('div.drawio[data-src], drawio-diagram[src]')) {
    const attr = drawioEl.hasAttribute('data-src') ? 'data-src' : 'src';
    const raw = drawioEl.getAttribute(attr);
    drawioEl.setAttribute(attr, resolveRelativeUrl(lesson.dir, raw));
  }

  articleEl.replaceChildren(fragment);
  wrapTables(articleEl);

  await enhanceArticleContent(articleEl, appTheme);
  buildToc(articleEl, tocListEl);
}
