import { openLightbox } from './lightbox.js';

const scriptPromises = new Map();
const cssLoaded = new Set();

function loadCssOnce(href) {
  if (cssLoaded.has(href)) return;
  cssLoaded.add(href);
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  document.head.appendChild(link);
}

function loadScriptOnce(src) {
  if (scriptPromises.has(src)) return scriptPromises.get(src);
  const promise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromises.delete(src);
      reject(new Error(`Failed to load ${src}`));
    };
    document.head.appendChild(script);
  });
  scriptPromises.set(src, promise);
  return promise;
}

let mermaidModulePromise = null;
async function loadMermaid() {
  if (!mermaidModulePromise) {
    mermaidModulePromise = import('https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs')
      .then((mod) => mod.default)
      .catch((err) => {
        mermaidModulePromise = null;
        throw err;
      });
  }
  return mermaidModulePromise;
}

function getMermaidTheme(appTheme) {
  if (appTheme === 'dark') return 'dark';
  if (appTheme === 'sepia') return 'neutral';
  return 'default';
}

function wrapDiagramFrame(container, title, bodyNode) {
  const frame = document.createElement('div');
  frame.className = 'diagram-frame';

  const header = document.createElement('div');
  header.className = 'diagram-frame-header';

  const titleEl = document.createElement('span');
  titleEl.className = 'diagram-frame-title';
  titleEl.textContent = title;

  const zoomBtn = document.createElement('button');
  zoomBtn.type = 'button';
  zoomBtn.className = 'diagram-zoom-btn';
  zoomBtn.textContent = '⤢ Phóng to';

  header.append(titleEl, zoomBtn);

  const body = document.createElement('div');
  body.className = 'diagram-body';
  if (bodyNode) body.appendChild(bodyNode);

  const triggerLightbox = () => {
    const svg = body.querySelector('.geDiagramContainer > svg, .geDiagramContainer svg') || body.querySelector('svg');
    const target = svg || body.firstElementChild;
    if (target) openLightbox(target, title);
  };

  zoomBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    triggerLightbox();
  });
  body.addEventListener('click', (event) => {
    if (event.target.closest('.geDiagramContainer') && event.target.closest('a, button')) return;
    triggerLightbox();
  });

  frame.append(header, body);
  container.replaceWith(frame);
  return { frame, body };
}

function createFallbackNotice(message, rawXml = '') {
  const box = document.createElement('div');
  box.className = 'diagram-fallback';
  box.textContent = message;
  if (rawXml) {
    const pre = document.createElement('pre');
    const code = document.createElement('code');
    code.textContent = rawXml.slice(0, 1200) + (rawXml.length > 1200 ? '\n...' : '');
    pre.appendChild(code);
    box.appendChild(pre);
  }
  return box;
}

/**
 * Render Mermaid blocks found inside the article.
 */
async function renderMermaidBlocks(articleEl, appTheme) {
  const candidates = [];

  for (const pre of articleEl.querySelectorAll('pre.mermaid, div.mermaid')) {
    if (!pre.dataset.mermaidSrc) {
      pre.dataset.mermaidSrc = pre.textContent.trim();
    }
    candidates.push(pre);
  }

  for (const code of articleEl.querySelectorAll('pre > code.language-mermaid')) {
    const pre = code.parentElement;
    if (!pre.dataset.mermaidSrc) {
      pre.dataset.mermaidSrc = code.textContent.trim();
    }
    pre.classList.add('mermaid');
    candidates.push(pre);
  }

  if (candidates.length === 0) return;

  try {
    const mermaid = await loadMermaid();
    mermaid.initialize({
      startOnLoad: false,
      theme: getMermaidTheme(appTheme),
      securityLevel: 'loose',
    });

    for (let i = 0; i < candidates.length; i += 1) {
      const node = candidates[i];
      const source = node.dataset.mermaidSrc || '';
      const title = node.dataset.title || 'Biểu đồ Mermaid';
      const { body } = wrapDiagramFrame(node, title);
      body.dataset.mermaidSrc = source;
      body.dataset.diagramTitle = title;

      const renderId = `mermaid-svg-${Date.now()}-${i}`;
      const { svg } = await mermaid.render(renderId, source);
      body.innerHTML = svg;
      body.querySelector('svg')?.setAttribute('data-diagram-theme', 'auto');
    }
  } catch (err) {
    for (const node of candidates) {
      const source = node.dataset.mermaidSrc || node.textContent;
      const { body } = wrapDiagramFrame(node, 'Biểu đồ Mermaid (Chưa tải được renderer)');
      body.replaceChildren(createFallbackNotice(`Không thể nạp Mermaid: ${err.message}`, source));
    }
  }
}

export async function rerenderMermaidForTheme(articleEl, appTheme) {
  const bodies = [...articleEl.querySelectorAll('.diagram-body[data-mermaid-src]')];
  if (bodies.length === 0) return;
  try {
    const mermaid = await loadMermaid();
    mermaid.initialize({
      startOnLoad: false,
      theme: getMermaidTheme(appTheme),
      securityLevel: 'loose',
    });
    for (let i = 0; i < bodies.length; i += 1) {
      const body = bodies[i];
      const renderId = `mermaid-re-${Date.now()}-${i}`;
      const { svg } = await mermaid.render(renderId, body.dataset.mermaidSrc);
      body.innerHTML = svg;
      body.querySelector('svg')?.setAttribute('data-diagram-theme', 'auto');
    }
  } catch {
    // Keep previously rendered SVG on offline theme toggle
  }
}

/**
 * Render draw.io XML diagrams (.drawio files, <script type="application/drawio-xml">, <template class="drawio">).
 */
async function renderDrawioBlocks(articleEl) {
  const tasks = [];

  for (const el of articleEl.querySelectorAll('div.drawio[data-src], drawio-diagram[src]')) {
    const src = el.getAttribute('data-src') || el.getAttribute('src');
    const title = el.getAttribute('data-title') || el.getAttribute('title') || 'Biểu đồ draw.io';
    tasks.push({ el, type: 'external', src, title });
  }

  for (const el of articleEl.querySelectorAll('script[type="application/drawio-xml"], template.drawio')) {
    const xml = el.tagName === 'TEMPLATE' ? el.innerHTML.trim() : el.textContent.trim();
    const title = el.getAttribute('data-title') || 'Biểu đồ draw.io';
    tasks.push({ el, type: 'inline', xml, title });
  }

  if (tasks.length === 0) return;

  const mxContainers = [];

  for (const task of tasks) {
    let xml = task.xml || '';
    if (task.type === 'external') {
      try {
        const res = await fetch(task.src);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        xml = await res.text();
      } catch (err) {
        const { body } = wrapDiagramFrame(task.el, task.title);
        body.replaceChildren(createFallbackNotice(`Không đọc được file ${task.src}: ${err.message}`));
        continue;
      }
    }

    const { body } = wrapDiagramFrame(task.el, task.title);
    const mxDiv = document.createElement('div');
    mxDiv.className = 'mxgraph';
    mxDiv.style.maxWidth = '100%';
    mxDiv.dataset.mxgraph = JSON.stringify({
      highlight: '#28595A',
      nav: true,
      resize: true,
      toolbar: 'zoom lightbox',
      xml,
    });
    body.appendChild(mxDiv);
    mxContainers.push({ body, mxDiv, xml });
  }

  if (mxContainers.length === 0) return;

  try {
    await loadScriptOnce('https://viewer.diagrams.net/js/viewer-static.min.js');
    if (window.GraphViewer) {
      window.GraphViewer.useResizeSensor = false;
      for (const { mxDiv } of mxContainers) {
        if (typeof window.GraphViewer.createViewerForElement === 'function') {
          window.GraphViewer.createViewerForElement(mxDiv);
        }
      }
      if (
        typeof window.GraphViewer.createViewerForElement !== 'function' &&
        typeof window.GraphViewer.processElements === 'function'
      ) {
        window.GraphViewer.processElements();
      }
    } else {
      throw new Error('GraphViewer không khả dụng');
    }
  } catch (err) {
    for (const { body, xml } of mxContainers) {
      body.replaceChildren(
        createFallbackNotice(
          `Không thể nạp draw.io viewer (${err.message}). Kiểm tra kết nối mạng để render XML.`,
          xml,
        ),
      );
    }
  }
}

/**
 * Wrap standalone inline <svg> XML diagrams in a clean zoomable frame.
 */
function enhanceInlineSvg(articleEl) {
  const svgs = [...articleEl.querySelectorAll('svg')].filter(
    (svg) => !svg.matches('.lesson-icon, .lesson-connector-svg') && !svg.closest('.diagram-frame') && !svg.closest('.katex'),
  );
  for (const svg of svgs) {
    const title = svg.getAttribute('aria-label') || svg.dataset.title || 'Biểu đồ SVG';
    const placeholder = document.createElement('div');
    svg.replaceWith(placeholder);
    wrapDiagramFrame(placeholder, title, svg);
  }
}

/**
 * Lazy-load Highlight.js only when non-mermaid <pre><code> blocks exist, plus add copy buttons.
 */
async function renderCodeBlocks(articleEl, appTheme) {
  const codeBlocks = [...articleEl.querySelectorAll('pre > code')].filter(
    (code) => !code.classList.contains('language-mermaid') && !code.closest('.mermaid'),
  );
  if (codeBlocks.length === 0) return;

  for (const code of codeBlocks) {
    const pre = code.parentElement;
    if (pre.parentElement?.classList.contains('code-block-wrap')) continue;
    const wrap = document.createElement('div');
    wrap.className = 'code-block-wrap';
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'copy-code-btn';
    copyBtn.textContent = 'Sao chép';
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.textContent || '');
        copyBtn.textContent = 'Đã chép ✓';
        setTimeout(() => {
          copyBtn.textContent = 'Sao chép';
        }, 1500);
      } catch {
        copyBtn.textContent = 'Không chép được';
      }
    });
    wrap.appendChild(copyBtn);
  }

  const hlCss =
    appTheme === 'dark'
      ? 'https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11/build/styles/github-dark.min.css'
      : 'https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11/build/styles/github.min.css';
  loadCssOnce(hlCss);

  try {
    await loadScriptOnce('https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11/build/highlight.min.js');
    if (window.hljs) {
      for (const code of codeBlocks) {
        if (!code.classList.contains('hljs')) {
          window.hljs.highlightElement(code);
        }
      }
    }
  } catch {
    // Plain monospace fallback already readable
  }
}

/**
 * Lazy-load KaTeX auto-render only when mathematical expressions are present.
 */
async function renderMathBlocks(articleEl) {
  const clone = articleEl.cloneNode(true);
  for (const skip of clone.querySelectorAll('pre, code, script, style, svg')) {
    skip.remove();
  }
  const text = clone.textContent || '';
  const hasMath =
    Boolean(articleEl.querySelector('.math')) ||
    /\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$[^$\n]+?\$/.test(text);

  if (!hasMath) return;

  loadCssOnce('https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css');
  try {
    await loadScriptOnce('https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js');
    await loadScriptOnce('https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js');
    if (typeof window.renderMathInElement === 'function') {
      window.renderMathInElement(articleEl, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '\\[', right: '\\]', display: true },
          { left: '$', right: '$', display: false },
          { left: '\\(', right: '\\)', display: false },
        ],
        ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'svg'],
        ignoredClasses: ['mermaid', 'mxgraph', 'diagram-fallback'],
        throwOnError: false,
      });
    }
  } catch {
    // Raw LaTeX stays visible if offline
  }
}

/**
 * Enhance all diagrams, code blocks, and math inside an article container.
 */
export async function enhanceArticleContent(articleEl, appTheme) {
  enhanceInlineSvg(articleEl);
  const widgets = articleEl.querySelector('[data-lesson-widget]')
    ? import('./lesson-widgets.js').then(({ initLessonWidgets }) => initLessonWidgets(articleEl))
    : Promise.resolve();
  await Promise.all([
    widgets,
    renderMermaidBlocks(articleEl, appTheme),
    renderDrawioBlocks(articleEl),
    renderCodeBlocks(articleEl, appTheme),
    renderMathBlocks(articleEl),
  ]);
}
