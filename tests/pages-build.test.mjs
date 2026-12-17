import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { buildPages } from '../scripts/build-pages.mjs';

function makeTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'studyblog-pages-test-'));
}

test('buildPages stages static site with underscore directories while excluding dev/source PDFs', async () => {
  const tmp = makeTempDir();
  try {
    // Minimal workspace fixture
    fs.writeFileSync(path.join(tmp, 'index.html'), '<h1>StudyBlog</h1>');
    fs.writeFileSync(path.join(tmp, 'print.html'), '<h1>Print</h1>');
    fs.writeFileSync(path.join(tmp, '404.html'), '<h1>404</h1>');
    fs.writeFileSync(path.join(tmp, 'package.json'), '{}');
    fs.writeFileSync(path.join(tmp, 'AGENTS.md'), '# Agents');

    fs.mkdirSync(path.join(tmp, 'assets', 'js'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'assets', 'js', 'app.js'), 'console.log("ok");');

    const figDir = path.join(tmp, 'content', '04 - Deep Learning', '01 - Intro', '_figures');
    fs.mkdirSync(figDir, { recursive: true });
    fs.writeFileSync(path.join(figDir, 'chart.png'), Buffer.from('PNG'));
    fs.writeFileSync(
      path.join(tmp, 'content', '04 - Deep Learning', '01 - Intro', '01-tong-quan.html'),
      '<h1>Tổng quan</h1><img src="./_figures/chart.png" />',
    );

    fs.mkdirSync(path.join(tmp, 'music', 'lofi'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'music', 'lofi', '.gitkeep'), '');

    fs.mkdirSync(path.join(tmp, 'output', 'pdf'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'output', 'pdf', 'sheet.pdf'), '%PDF-1.4\n');

    fs.mkdirSync(path.join(tmp, 'slides', '_pages', 'ch1'), { recursive: true });
    fs.mkdirSync(path.join(tmp, 'slides', 'deep-learning'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'slides', 'slide-export-index.json'), '{"version":1,"lessons":{}}');
    fs.writeFileSync(path.join(tmp, 'slides', '_pages', 'ch1', 'page-001.jpg'), Buffer.from('JPG'));
    fs.writeFileSync(path.join(tmp, 'slides', 'raw-source.pdf'), '%PDF-source');
    fs.writeFileSync(path.join(tmp, 'slides', 'deep-learning', 'deck.pdf'), '%PDF-deck');

    fs.mkdirSync(path.join(tmp, 'scripts'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'scripts', 'scan.mjs'), '// dev');
    fs.mkdirSync(path.join(tmp, 'tests'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'tests', 'sample.test.mjs'), '// test');

    const outDir = path.join(tmp, '_site');
    const result = buildPages({ rootDir: tmp, outDir, runScan: true });

    assert.equal(result.lessonCount, 1);
    assert.ok(fs.existsSync(path.join(outDir, '.nojekyll')));
    assert.ok(fs.existsSync(path.join(outDir, 'index.html')));
    assert.ok(fs.existsSync(path.join(outDir, 'print.html')));
    assert.ok(fs.existsSync(path.join(outDir, '404.html')));
    assert.ok(fs.existsSync(path.join(outDir, 'data', 'content-manifest.json')));
    assert.ok(fs.existsSync(path.join(outDir, 'content', '04 - Deep Learning', '01 - Intro', '_figures', 'chart.png')));
    assert.ok(fs.existsSync(path.join(outDir, 'output', 'pdf', 'sheet.pdf')));
    assert.ok(fs.existsSync(path.join(outDir, 'slides', 'slide-export-index.json')));
    assert.ok(fs.existsSync(path.join(outDir, 'slides', '_pages', 'ch1', 'page-001.jpg')));

    // Dev/source files must not be published into _site
    assert.equal(fs.existsSync(path.join(outDir, 'scripts')), false);
    assert.equal(fs.existsSync(path.join(outDir, 'tests')), false);
    assert.equal(fs.existsSync(path.join(outDir, 'package.json')), false);
    assert.equal(fs.existsSync(path.join(outDir, 'AGENTS.md')), false);
    assert.equal(fs.existsSync(path.join(outDir, 'slides', 'raw-source.pdf')), false);
    assert.equal(fs.existsSync(path.join(outDir, 'slides', 'deep-learning')), false);

    // Serve staged _site strictly under GitHub Pages project subpath /Learning-Blog/
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url, 'http://127.0.0.1');
      if (!reqUrl.pathname.startsWith('/Learning-Blog/')) {
        res.writeHead(404);
        res.end('Not under subpath');
        return;
      }
      const rel = decodeURIComponent(reqUrl.pathname.slice('/Learning-Blog/'.length)) || 'index.html';
      const target = path.resolve(outDir, rel);
      if (!target.startsWith(outDir) || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(fs.readFileSync(path.join(outDir, '404.html')));
        return;
      }
      res.writeHead(200);
      fs.createReadStream(target).pipe(res);
    });

    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    try {
      const rootRes = await fetch(`http://127.0.0.1:${port}/`);
      assert.equal(rootRes.status, 404);

      const appRes = await fetch(`http://127.0.0.1:${port}/Learning-Blog/`);
      assert.equal(appRes.status, 200);

      const figRes = await fetch(
        `http://127.0.0.1:${port}/Learning-Blog/content/04%20-%20Deep%20Learning/01%20-%20Intro/_figures/chart.png`,
      );
      assert.equal(figRes.status, 200);

      const slideImgRes = await fetch(
        `http://127.0.0.1:${port}/Learning-Blog/slides/_pages/ch1/page-001.jpg`,
      );
      assert.equal(slideImgRes.status, 200);

      const missingRes = await fetch(`http://127.0.0.1:${port}/Learning-Blog/does-not-exist`);
      assert.equal(missingRes.status, 404);
      assert.match(await missingRes.text(), /<h1>404<\/h1>/);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('resolveRelativeUrl handles relative figures, parent PDF paths, suffixes and external protocols', async () => {
  // Stub minimal browser globals required by content-loader.js top-level module
  globalThis.document = {
    head: { appendChild() {} },
    createElement() { return {}; },
    getElementById() { return null; },
  };
  const { resolveRelativeUrl } = await import('../assets/js/content-loader.js');

  assert.equal(
    resolveRelativeUrl('content/04 - Deep Learning/03 - Convolutional Neural Networks', './_figures/conv.png'),
    'content/04%20-%20Deep%20Learning/03%20-%20Convolutional%20Neural%20Networks/_figures/conv.png',
  );
  assert.equal(
    resolveRelativeUrl('content/03 - Data Engineering/01 - Database Design', '../../../output/pdf/sheet.pdf'),
    'output/pdf/sheet.pdf',
  );
  assert.equal(
    resolveRelativeUrl('content/01 - Test', './note.html?v=2#sec-1'),
    'content/01%20-%20Test/note.html?v=2#sec-1',
  );
  assert.equal(resolveRelativeUrl('content/01 - Test', 'mailto:test@example.com'), 'mailto:test@example.com');
  assert.equal(resolveRelativeUrl('content/01 - Test', 'https://example.com/a.png'), 'https://example.com/a.png');
});
