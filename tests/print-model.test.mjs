import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { selectExportLessons } from '../assets/js/print-model.js';

const manifest = { subjects: [{ id: 's', title: 'Môn', chapters: [
  { id: 's/a', title: 'Chương A', lessons: [{ id: 's/a/1', title: 'Một' }, { id: 's/a/2', title: 'Hai' }] },
  { id: 's/b', title: 'Chương B', lessons: [{ id: 's/b/3', title: 'Ba' }] },
] }] };

test('Part, chapter and subject exports preserve manifest order and chapter identity', () => {
  assert.deepEqual(selectExportLessons(manifest, 'lesson', 's/a/2').lessons.map(x => x.lesson.id), ['s/a/2']);
  assert.deepEqual(selectExportLessons(manifest, 'chapter', 's/a').lessons.map(x => x.lesson.id), ['s/a/1', 's/a/2']);
  const all = selectExportLessons(manifest, 'subject', 's');
  assert.deepEqual(all.lessons.map(x => [x.lesson.id, x.chapter.id]), [['s/a/1','s/a'], ['s/a/2','s/a'], ['s/b/3','s/b']]);
  assert.throws(() => selectExportLessons(manifest, 'chapter', 'missing'), /Không tìm thấy/);
});

test('mapped slide images are available as static files and retained in source order', () => {
  const index = JSON.parse(readFileSync(new URL('../slides/slide-export-index.json', import.meta.url), 'utf8'));
  for (const [id, entry] of Object.entries(index.lessons)) {
    assert.ok(Array.isArray(entry.missing), id);
    for (const slide of entry.slides) {
      assert.ok(Number.isInteger(slide.pdfPage) && slide.pdfPage > 0, id);
      assert.ok(existsSync(new URL(`../${slide.src}`, import.meta.url)), `${id}: ${slide.src}`);
    }
  }
  assert.equal(index.lessons['data-engineering/other-research-issues/reference-architecture'].slides[0].pdfPage, 12);
  assert.equal(index.lessons['deep-learning/foundation/problem-formulation'].slides.length, 16);
});
