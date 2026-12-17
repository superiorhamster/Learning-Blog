import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { buildIndexTree, blockingLayout, singleLevelCost, multilevelCost } from '../assets/js/indexing-models.js';
import { attributeClosure } from '../assets/js/lesson-widgets.js';
import { knowledgeChapters } from '../scripts/notable/knowledge.mjs';
import { sourceCoverage } from '../scripts/notable/coverage.mjs';
import { notableChapters, getNotablePages } from '../scripts/notable-concepts.mjs';
import { renderNotable, contentHash } from '../scripts/build-notable.mjs';

const root = new URL('../', import.meta.url);
const read = file => fs.readFileSync(new URL(file, root));

test('each Data Engineering chapter has one cheatsheet with valid lesson references and a static PDF', () => {
  const manifest = JSON.parse(read('data/content-manifest.json'));
  const chapters = manifest.subjects.find(subject => subject.id === 'data-engineering').chapters;
  assert.equal(chapters.length, notableChapters.length);
  for (const chapter of notableChapters) {
    const c = chapters.find(c => c.id === `data-engineering/${chapter.slug}`);
    const notable = c.lessons.filter(l => l.id.endsWith('/notable-concepts'));
    assert.equal(notable.length, 1, chapter.number);
    const html = read(notable[0].src).toString();
    const sheet = renderNotable(chapter);
    assert.ok(html.includes(sheet), `HTML is stale for chapter ${chapter.number}`);
    for (const page of chapter.pages) for (const card of page.columns.flat()) {
      assert.ok(c.lessons.some(l => l.id === `${c.id}/${card.lesson}`), `${chapter.number}: ${card.lesson}`);
    }
    const download = html.match(/class="notable-download" href="([^"]+)" download="([^"]+)"/);
    assert.ok(download, `Missing direct download: ${chapter.number}`);
    const pdfPath = path.posix.normalize(path.posix.join(notable[0].dir, download[1]));
    assert.equal(pdfPath, `output/pdf/${download[2]}`);
    assert.equal(read(pdfPath).subarray(0, 5).toString(), '%PDF-');
  }
});

test('prebuilt PDFs match the current sheets, shared styles and recorded artifacts', () => {
  const index = JSON.parse(read('output/pdf/notable-index.json'));
  const styles = read('assets/css/tokens.css').toString() + read('assets/css/notable.css').toString();
  assert.equal(index.length, notableChapters.length);
  for (const chapter of notableChapters) {
    const record = index.find(item => item.chapter === chapter.number);
    assert.ok(record);
    assert.equal(record.pages, getNotablePages(chapter).length);
    assert.equal(record.sourceHash, contentHash(styles + renderNotable(chapter)), `Rebuild PDF for chapter ${chapter.number}`);
    assert.equal(record.pdfHash, contentHash(read(`output/pdf/${record.file}`)));
  }
});

test('note-page pagination preserves every authored card in order without dropping or repeating content', () => {
  for (const chapter of notableChapters) {
    const authored = chapter.pages.flatMap(group => group.columns.flat());
    assert.equal(new Set(authored.map(c => c.title)).size, authored.length);
    const pages = getNotablePages(chapter);
    const identity = c => [c.title, c.lesson, c.slides, c.html];
    assert.deepEqual(pages.flatMap(p => p.cards).map(identity), authored.map(identity));
    let offset = 0;
    for (const page of pages) {
      assert.equal(page.start, offset);
      assert.ok(page.cards.length > 0 && page.cards.length <= 3);
      offset += page.cards.length;
    }
  }
  assert.throws(() => getNotablePages({ ...notableChapters[0], pages: [{ title: 'Empty', columns: [[]] }] }), /Sai phân trang/);
});

const cardsFor = number => getNotablePages(notableChapters.find(c => c.number === number)).flatMap(p => p.cards);

test('source competencies resolve to general methods, with no orphaned guides', () => {
  for (const chapter of notableChapters) {
    const cards = cardsFor(chapter.number).filter(c => c.kind !== 'knowledge');
    const ids = new Set(cards.map(c => c.id));
    const covered = new Set();
    assert.equal(ids.size, cards.length);
    for (const item of sourceCoverage.filter(r => r.chapter === chapter.number)) {
      assert.ok(item.source.trim());
      assert.match(item.slides, /^\d+(–\d+)?$/);
      for (const id of item.methods) {
        assert.ok(ids.has(id), chapter.number + '/' + id);
        covered.add(id);
      }
    }
    assert.deepEqual([...covered].sort(), [...ids].sort());
    for (const c of cards) {
      for (const f of ['recognize', 'given', 'steps', 'branches', 'check']) assert.ok(c.method[f]?.length, c.id + '/' + f);
      assert.ok(c.method.steps.length >= 2, c.id);
      assert.doesNotMatch(c.title, /Câu\s*\d|Review|SSN|TEACH|CAR_SALE|REFRIG/);
      assert.doesNotMatch(c.html, /Ví dụ số|12345|30[.,]000|\b(?:BAB|DAD|CAD|Paris|IntelliKidz)\b/i);
    }
    const file = read('content/03 - Data Engineering/' + chapter.dir + '/' + chapter.file).toString();
    assert.ok(!file.includes('notable-original'));
  }
});

test('closure and minimality procedures work on unseen and reordered dependencies', () => {
  const f = [['P', 'Q'], ['QR', 'S'], ['S', 'P'], ['R', 'T']];
  const cl = s => attributeClosure(s, f).attributes;
  const keys = ['PR', 'QR', 'RS'];
  for (const key of keys) {
    assert.deepEqual(cl(key), [...'PQRST']);
    for (const a of key) assert.ok(cl(key.replace(a, '')).length < 5);
  }
  assert.deepEqual(attributeClosure('PR', [...f].reverse()).attributes, cl('PR'));
  // Repeated scans must discover P -> Q after S -> P supplied the missing P.
  assert.deepEqual(cl('RS'), [...'PQRST']);
  assert.deepEqual(attributeClosure('', [['', 'P'], ['P', 'Q']]).attributes, ['P', 'Q']);
});

test('general block and index equations retain rounding and separate data/index I/O', () => {
  const { bfr, unspanned, unused } = blockingLayout(4096, 275, 1217);
  assert.equal(bfr, 14);
  assert.equal(unspanned, 87);
  assert.equal(unused, 246);
  const primary = singleLevelCost({kind:'primary', block:4096, record:275, count:1217, value:12, pointer:8});
  assert.equal(primary.entries, 87);
  assert.equal(primary.indexBfr, 204);
  const levels = multilevelCost(4100, 16);
  assert.deepEqual(levels.levels, [4100, 257, 17, 2, 1]);
  assert.equal(levels.cost, 6);
});

test('B/B+ insertion rules generalize beyond the slide sequences', () => {
  const inputs = [Array.from({length:41}, (_,i) => i*3+2), Array.from({length:37}, (_,i) => (i*17)%37)];
  for (const input of inputs) for (const p of [3,4,5]) for (const leaf of [null,2,3,4]) {
    const tree = buildIndexTree(input, p, leaf);
    const entries = [], depths = new Set();
    const max = n => n.leaf ? n.keys.at(-1) : max(n.children.at(-1));
    function visit(n, depth) {
      assert.deepEqual([...n.keys].sort((a,b)=>a-b), n.keys);
      if (n.leaf) {
        depths.add(depth); entries.push(...n.keys);
        assert.ok(n.keys.length <= (leaf ?? p-1));
        if (depth) assert.ok(n.keys.length >= (leaf ? Math.ceil(leaf/2) : Math.ceil(p/2)-1));
      } else {
        assert.equal(n.children.length, n.keys.length+1);
        assert.ok(n.children.length <= p);
        assert.ok(n.children.length >= (depth ? Math.ceil(p/2) : 2));
        if (leaf) assert.deepEqual(n.keys, n.children.slice(0,-1).map(max));
        else entries.push(...n.keys);
        n.children.forEach(c=>visit(c,depth+1));
      }
    }
    visit(tree,0);
    assert.equal(depths.size,1);
    assert.deepEqual(entries.sort((a,b)=>a-b), [...input].sort((a,b)=>a-b));
  }
});

// The knowledge reference and general methods are separate required layers.
test('all five sheets retain the earlier knowledge reference alongside every method', () => {
  const originalCounts = [15, 15, 16, 18, 15];
  for (const [i, chapter] of notableChapters.entries()) {
    const pages = getNotablePages(chapter);
    const knowledge = pages.filter(p => p.kind === 'knowledge').flatMap(p => p.cards);
    const methods = pages.filter(p => p.kind === 'method').flatMap(p => p.cards);
    const reference = knowledgeChapters.find(c => c.number === chapter.number).cards;
    assert.equal(reference.length, originalCounts[i]);
    assert.deepEqual(knowledge.map(c => c.id).sort(), reference.map(c => c.id).sort());
    assert.ok(knowledge.some(c => c.html.includes('<table>')), chapter.number);
    for (const c of reference) assert.equal(knowledge.find(k => k.id === c.id).html, c.html);
    assert.ok(methods.length > 0);
    assert.ok(methods.every(c => c.method && !c.kind));
    const rendered = renderNotable(chapter);
    assert.ok(rendered.includes('data-content-kind="knowledge"'));
    assert.ok(rendered.includes('data-content-kind="method"'));
    assert.equal(pages[0].kind, 'knowledge');
  }
});
