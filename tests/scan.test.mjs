import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createDevServer } from '../scripts/dev-server.mjs';
import { scanContent, scanMusic } from '../scripts/scan.mjs';

function makeTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'studyblog-test-'));
}

test('scanContent handles 3-level hierarchy, numeric prefixes, ASCII slugs with <h1>, _meta.json, and folder lessons', () => {
  const tmp = makeTempDir();
  try {
    const contentDir = path.join(tmp, 'content');

    // Subject 1: Vietnamese with _meta.json
    const ch1 = path.join(contentDir, '01 - Giải Tích', '01 - Giới Hạn');
    fs.mkdirSync(ch1, { recursive: true });
    fs.writeFileSync(
      path.join(contentDir, '01 - Giải Tích', '_meta.json'),
      JSON.stringify({ title: 'Giải Tích 1', icon: '∫', order: 2 }),
    );
    fs.writeFileSync(path.join(ch1, '01 - Khái Niệm Cơ Bản.html'), '<h1>Khái Niệm</h1>');
    fs.writeFileSync(
      path.join(ch1, '02-tinh-lien-tuc.html'),
      '<h1>Tính Liên Tục Của Hàm Số</h1><p>Nội dung</p>',
    );

    // Folder-based lesson with index.html
    const folderLesson = path.join(ch1, '03 - Bài Tập Tổng Hợp');
    fs.mkdirSync(folderLesson, { recursive: true });
    fs.writeFileSync(path.join(folderLesson, 'index.html'), '<h1>Bài Tập</h1>');

    // Subject 2: Explicit lower order in _meta.json
    const s2ch1 = path.join(contentDir, '02 - Cấu Trúc Dữ Liệu', '01 - Danh Sách');
    fs.mkdirSync(s2ch1, { recursive: true });
    fs.writeFileSync(
      path.join(contentDir, '02 - Cấu Trúc Dữ Liệu', '_meta.json'),
      JSON.stringify({ order: 1 }),
    );
    fs.writeFileSync(path.join(s2ch1, '01 - Array.html'), '<p>Array</p>');

    const manifest = scanContent(contentDir);
    assert.equal(manifest.subjects.length, 2);

    // Order 1 comes before Order 2
    assert.equal(manifest.subjects[0].title, 'Cấu Trúc Dữ Liệu');
    assert.equal(manifest.subjects[1].title, 'Giải Tích 1');
    assert.equal(manifest.subjects[1].icon, '∫');

    const lessons = manifest.subjects[1].chapters[0].lessons;
    assert.equal(lessons.length, 3);
    assert.equal(lessons[0].title, 'Khái Niệm Cơ Bản');
    assert.equal(lessons[1].title, 'Tính Liên Tục Của Hàm Số');
    assert.equal(lessons[2].title, 'Bài Tập Tổng Hợp');
    assert.match(lessons[2].src, /index\.html$/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('scanMusic discovers default & custom genres and supported audio files', () => {
  const tmp = makeTempDir();
  try {
    const musicDir = path.join(tmp, 'music');
    fs.mkdirSync(path.join(musicDir, 'lofi'), { recursive: true });
    fs.mkdirSync(path.join(musicDir, 'jazz'), { recursive: true });
    fs.mkdirSync(path.join(musicDir, 'nhac-co-dien'), { recursive: true });

    fs.writeFileSync(path.join(musicDir, 'lofi', '01 - rainy_cafe.mp3'), Buffer.alloc(128));
    fs.writeFileSync(path.join(musicDir, 'jazz', 'midnight-sax.opus'), Buffer.alloc(64));
    fs.writeFileSync(path.join(musicDir, 'nhac-co-dien', 'clair_de_lune.m4a'), Buffer.alloc(256));
    fs.writeFileSync(path.join(musicDir, 'lofi', 'notes.txt'), 'ignore me');

    const musicManifest = scanMusic(musicDir);
    assert.equal(musicManifest.genres.length, 3);
    assert.equal(musicManifest.tracks.length, 3);

    const lofiGenre = musicManifest.genres.find((g) => g.id === 'lofi');
    assert.equal(lofiGenre.name, 'Lofi');
    assert.equal(lofiGenre.count, 1);

    const lofiTrack = musicManifest.tracks.find((t) => t.genreId === 'lofi');
    assert.equal(lofiTrack.title, 'rainy cafe');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('dev-server serves UTF-8 Vietnamese paths and 206 Partial Content for audio Range requests', async () => {
  const tmp = makeTempDir();
  const contentDir = path.join(tmp, 'content', '01 - Môn Học', '01 - Chương Một');
  const musicDir = path.join(tmp, 'music', 'lofi');
  fs.mkdirSync(contentDir, { recursive: true });
  fs.mkdirSync(musicDir, { recursive: true });

  fs.writeFileSync(path.join(tmp, 'index.html'), '<h1>StudyBlog</h1>');
  fs.writeFileSync(path.join(tmp, 'slide.pdf'), '%PDF-1.4\n');
  fs.writeFileSync(path.join(contentDir, '01 - Bài Một.html'), '<h1>Bài Một Tiếng Việt</h1>');
  const fakeAudio = Buffer.from('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  fs.writeFileSync(path.join(musicDir, 'track.mp3'), fakeAudio);

  const app = createDevServer({ rootDir: tmp, port: 0, watch: false });
  const server = await app.start();
  const { port } = server.address();

  try {
    const htmlUrl = `http://127.0.0.1:${port}/${encodeURIComponent('content')}/${encodeURIComponent('01 - Môn Học')}/${encodeURIComponent('01 - Chương Một')}/${encodeURIComponent('01 - Bài Một.html')}`;
    const htmlRes = await fetch(htmlUrl);
    assert.equal(htmlRes.status, 200);
    assert.match(await htmlRes.text(), /Bài Một Tiếng Việt/);

    const pdfRes = await fetch(`http://127.0.0.1:${port}/slide.pdf`);
    assert.equal(pdfRes.headers.get('content-type'), 'application/pdf');

    const audioUrl = `http://127.0.0.1:${port}/music/lofi/track.mp3`;
    const rangeRes = await fetch(audioUrl, { headers: { Range: 'bytes=0-15' } });
    assert.equal(rangeRes.status, 206);
    assert.equal(rangeRes.headers.get('accept-ranges'), 'bytes');
    assert.equal(rangeRes.headers.get('content-range'), `bytes 0-15/${fakeAudio.length}`);
    const body = await rangeRes.text();
    assert.equal(body, '0123456789ABCDEF');
  } finally {
    await app.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
