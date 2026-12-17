import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createHash } from 'node:crypto';
import { notableChapters, getNotablePages } from './notable-concepts.mjs';

const run = promisify(execFile);
const root = fileURLToPath(new URL('../', import.meta.url));
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export const contentHash = text => createHash('sha256').update(text).digest('hex');

export function renderNotable(chapter) {
  const pages = getNotablePages(chapter);
  return `<div class="notable-sheet" data-notable-chapter="${esc(chapter.number)}">${pages.map((page, i) => `
<section class="notable-page" data-content-kind="${esc(page.kind)}" aria-label="Trang ${i + 1}: ${esc(page.title)}">
  <header class="notable-masthead"><span>STUDYBLOG / DATA ENGINEERING</span><span>CHEATSHEET · ${i + 1} / ${pages.length}</span></header>
  <div class="notable-page-body">
    <div class="notable-content">
      <div class="notable-title"><span class="notable-chapter-number">${esc(chapter.number)}</span><div><p class="notable-eyebrow">NOTABLE CONCEPTS</p><p class="notable-subject">${esc(chapter.title)}</p><h2>${page.kind === 'knowledge' ? 'Kiến thức' : 'Dạng bài'} · ${esc(page.title)} · ${i + 1}/${pages.length}</h2></div></div>
      <div class="notable-cards">${page.cards.map((card, j) => `<section class="notable-card" data-card-kind="${card.kind || 'method'}" data-guide-id="${esc(card.id)}"><h3><span>${String(page.start + j + 1).padStart(2, '0')}</span> ${esc(card.title)}</h3>${card.html}<p class="notable-ref"><a href="#data-engineering/${chapter.slug}/${card.lesson}">Bài liên quan</a> · Slide ${esc(card.slides)}</p></section>`).join('')}</div>
      <p class="notable-source-note">${chapter.limitation ? esc(chapter.limitation) : 'Kiến thức, bảng tra cứu và hướng dẫn giải tổng quát theo bài học và slide.'}</p>
    </div>
    <aside class="notable-notes" aria-label="Vùng trống để ghi chú tay"><p class="notable-notes-label">GHI CHÚ TAY</p><div class="notable-note-lines" aria-hidden="true"></div></aside>
  </div>
  <footer class="notable-page-footer"><span>CHƯƠNG ${esc(chapter.number)} · NOTABLE CONCEPTS</span><b>${i + 1} / ${pages.length}</b></footer>
</section>`).join('')}</div>`;
}

// This script is embedded only in the temporary build document. It rejects clipping
// and content entering the handwriting area before a new PDF is published.
const layoutCheck = `<script>
document.fonts.ready.then(() => {
  const errors = [];
  for (const page of document.querySelectorAll('.notable-page')) {
    const n = page.getAttribute('aria-label');
    const content = page.querySelector('.notable-content');
    const notes = page.querySelector('.notable-notes');
    const footer = page.querySelector('.notable-page-footer');
    const cr = content.getBoundingClientRect(), nr = notes.getBoundingClientRect(), fr = footer.getBoundingClientRect();
    if (fr.bottom > page.getBoundingClientRect().bottom - 30) errors.push(n + ': footer outside page margin');
    if (cr.bottom > fr.top - 6) errors.push(n + ': content/footer overlap ' + Math.round(cr.bottom - fr.top) + 'px');
    if (cr.right > nr.left - 4) errors.push(n + ': content enters notes');
    if (nr.bottom > fr.top - 6) errors.push(n + ': notes/footer overlap');
    for (const el of content.querySelectorAll('.notable-card, td, th, .notable-formula')) {
      if (el.scrollWidth > el.clientWidth + 2) errors.push(n + ': horizontal overflow');
    }
  }
  const out = document.createElement('output'); out.id = 'notable-layout-result';
  out.textContent = JSON.stringify(errors); out.hidden = true; document.body.append(out);
});
</script>`;

async function findChrome() {
  if (process.env.CHROME_BIN) return process.env.CHROME_BIN;
  const cache = path.join(os.homedir(), '.cache/ms-playwright');
  for (const dir of (await fs.readdir(cache).catch(() => [])).sort().reverse()) {
    if (!dir.startsWith('chromium_headless_shell-')) continue;
    const bin = path.join(cache, dir, 'chrome-headless-shell-linux64/chrome-headless-shell');
    if (await fs.access(bin).then(() => true, () => false)) return bin;
  }
  for (const bin of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) {
    if (await fs.access(bin).then(() => true, () => false)) return bin;
  }
  throw new Error('Cần Chromium để tạo PDF. Đặt CHROME_BIN tới executable có sẵn.');
}

async function build() {
  const htmlOnly = process.argv.includes('--html-only');
  const chrome = htmlOnly ? null : await findChrome();
  const out = path.join(root, 'output/pdf');
  await fs.mkdir(out, { recursive: true });
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'studyblog-notable-'));
  const pdfIndex = [];
  try {
    for (const chapter of notableChapters) {
      const dir = path.join(root, 'content/03 - Data Engineering', chapter.dir);
      const dest = path.join(dir, chapter.file);
      const pdfName = `data-engineering-chapter-${chapter.number}-notable-concepts.pdf`;
      const sheet = renderNotable(chapter);
      const pageCount = getNotablePages(chapter).length;
      await fs.writeFile(dest, `<h1>Notable Concepts</h1>
<p class="lead">Chương ${esc(chapter.number)} · ${esc(chapter.title)}. Kiến thức, công thức và bảng tra cứu đi cùng hướng dẫn giải theo dạng bài. Phần phải dành cho ghi chú tay.</p>
<div class="notable-actions"><a class="notable-download" href="../../../output/pdf/${pdfName}" download="${pdfName}">↓ Tải PDF cheatsheet · ${pageCount} trang A4</a><span>50% nội dung bên trái · 50% ghi tay nền trắng bên phải · Chữ nội dung 11px</span></div>
${chapter.limitation ? `<p class="callout warning">${esc(chapter.limitation)}</p>` : ''}
${sheet}
\n`);
      const sourcePath = path.join(dir, '_import-source.json');
      const source = JSON.parse(await fs.readFile(sourcePath, 'utf8'));
      source.notableConcepts = {
        type: 'Authored exam cheatsheet based on chapter lessons and original slides, retaining the knowledge reference alongside general problem-solving methods; not an additional recovered chat message.',
        lesson: chapter.file,
        sources: [...new Set(chapter.pages.flatMap(page => page.columns.flat().map(card => card.lesson)))],
        pdf: `../../../output/pdf/${pdfName}`,
        pages: pageCount,
        layout: 'Equal 50/50 columns: content on the left, monochrome white handwriting area on the right; body text 11px.',
        sourceLimitationsRemain: true,
        contentAudit: '../../../docs/notable-concepts-audit.md',
        report: '../../../docs/notable-concepts-cheatsheets.md',
        coverage: '../../../docs/notable-concepts-coverage.md',
        format: 'Knowledge reference plus general problem-solving methods. Method sections contain no worked examples or per-question answers.',
        knowledgeCards: chapter.pages.filter(p => p.kind === 'knowledge').flatMap(p => p.columns.flat()).length,
        methods: chapter.pages.filter(p => p.kind === 'method').flatMap(p => p.columns.flat()).length,
      };
      await fs.writeFile(sourcePath, `${JSON.stringify(source, null, 2)}\n`);
      if (!chrome) { console.log(`[notable] HTML Chương ${chapter.number}`); continue; }
      const css = await fs.readFile(path.join(root, 'assets/css/notable.css'), 'utf8');
      const tokens = await fs.readFile(path.join(root, 'assets/css/tokens.css'), 'utf8');
      const standalone = path.join(temp, `chapter-${chapter.number}.html`);
      const pdfSheet = sheet.replace(/href="#[^"]*"/g, ''); // Avoid file:// links to a temporary build path.
      const pdfCss = css.replace(/url\("([^\"]+)"\)/g, (_, relative) => `url("${pathToFileURL(path.resolve(root, 'assets/css', relative)).href}")`);
      await fs.writeFile(standalone, `<!doctype html><html lang="vi" data-theme="light"><head><meta charset="utf-8"><title>Notable Concepts · Chương ${chapter.number} · ${esc(chapter.title)}</title><style>${tokens}\n${pdfCss}</style></head><body class="notable-pdf">${pdfSheet}${layoutCheck}</body></html>`);
      const args = ['--no-sandbox', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files', '--virtual-time-budget=1500', `--user-data-dir=${path.join(temp, `profile-${chapter.number}`)}`];
      const { stdout } = await run(chrome, [...args, '--dump-dom', pathToFileURL(standalone).href], { timeout: 60000, maxBuffer: 4 * 1024 * 1024 });
      const result = stdout.match(/<output id="notable-layout-result"[^>]*>([\s\S]*?)<\/output>/)?.[1];
      if (result !== '[]') throw new Error(`Chương ${chapter.number}: kiểm tra bố cục chưa đạt: ${result || 'font/layout chưa sẵn sàng'}`);
      const pdfTemp = path.join(temp, pdfName);
      await run(chrome, [...args, `--print-to-pdf=${pdfTemp}`, pathToFileURL(standalone).href], { timeout: 60000, maxBuffer: 2 * 1024 * 1024 });
      const { stdout: info } = await run('pdfinfo', [pdfTemp]);
      const actualPages = Number(info.match(/^Pages:\s+(\d+)/m)?.[1]);
      if (actualPages !== pageCount) throw new Error(`Chương ${chapter.number}: PDF có ${actualPages} trang, dự kiến ${pageCount}.`);
      await fs.copyFile(pdfTemp, path.join(out, pdfName));
      pdfIndex.push({ chapter: chapter.number, file: pdfName, pages: pageCount, sourceHash: contentHash(tokens + css + sheet), pdfHash: contentHash(await fs.readFile(path.join(out, pdfName))) });
      console.log(`[notable] HTML + PDF Chương ${chapter.number}`);
    }
    if (!htmlOnly) await fs.writeFile(path.join(out, 'notable-index.json'), `${JSON.stringify(pdfIndex, null, 2)}\n`);
  } finally { await fs.rm(temp, { recursive: true, force: true }); }
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  build().catch(error => { console.error(error.message); process.exitCode = 1; });
}
