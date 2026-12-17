import assert from 'node:assert/strict';
import test from 'node:test';
import { blockingLayout, singleLevelCost, multilevelCost, bloomExample, bloomProbability, bitmapQuery, buildIndexTree } from '../assets/js/indexing-models.js';

test('blocking calculations preserve the source example and handle oversized records', () => {
  assert.deepEqual(blockingLayout(512, 150, 30000), { bfr: 3, unspanned: 10000, spanned: 8790, unused: 62 });
  assert.equal(blockingLayout(512, 600, 1).unspanned, null);
  assert.equal(blockingLayout(512, 600, 1).spanned, 2);
  assert.equal(blockingLayout(512, 150, 0).unspanned, 0);
  assert.equal(blockingLayout(0, 150, 1), null);
});

test('single and multilevel index costs match the stated block-access models', () => {
  const parameters = { block: 512, record: 150, count: 30000, value: 9, pointer: 6, distinct: 125 };
  const primary = singleLevelCost({ ...parameters, kind: 'primary' });
  assert.equal(primary.indexBlocks, 295); assert.equal(primary.firstCost, 10);
  assert.equal(singleLevelCost({ ...parameters, kind: 'secondary' }).firstCost, 11);
  const clustering = singleLevelCost({ ...parameters, kind: 'clustering', value: 4 });
  assert.equal(clustering.entries, 125); assert.equal(clustering.firstCost, 3); assert.equal(clustering.groupCost, 82);
  assert.deepEqual(multilevelCost(938, 32), { levels: [938, 30, 1], total: 969, cost: 4 });
  assert.equal(multilevelCost(938, 1), null);
  assert.equal(multilevelCost(0, 32), null);
  assert.equal(singleLevelCost({ ...parameters, kind: 'clustering', distinct: 40000 }), null);
});

test('B-tree order 3 promotes the median and keeps all source keys at equal leaf depth', () => {
  const values = [8, 5, 1, 7, 3, 12, 9, 6]; const tree = buildIndexTree(values, 3);
  assert.deepEqual(tree.keys, [5, 8]);
  assert.deepEqual(tree.children.map((n) => n.keys), [[1, 3], [6, 7], [9, 12]]);
  const keys = []; const depths = new Set();
  const visit = (n, depth) => { keys.push(...n.keys); assert.ok(n.keys.length <= 2); if (n.leaf) depths.add(depth); else { assert.equal(n.children.length, n.keys.length + 1); n.children.forEach((c) => visit(c, depth + 1)); } };
  visit(tree, 0);
  assert.equal(depths.size, 1); assert.deepEqual(keys.sort((a, b) => a - b), [...values].sort((a, b) => a - b));
});

test('B+-tree uses upper bounds of left children and matches every leaf snapshot in the source', () => {
  const values = [23, 65, 37, 60, 46, 92, 48, 71, 56, 59, 18, 21, 10, 74, 78, 15, 16];
  const expected = [
    [[23]], [[23, 65]], [[23, 37, 65]], [[23, 37], [60, 65]], [[23, 37], [46, 60, 65]],
    [[23, 37], [46, 60], [65, 92]], [[23, 37], [46, 48, 60], [65, 92]], [[23, 37], [46, 48, 60], [65, 71, 92]],
    [[23, 37], [46, 48], [56, 60], [65, 71, 92]], [[23, 37], [46, 48], [56, 59, 60], [65, 71, 92]],
    [[18, 23, 37], [46, 48], [56, 59, 60], [65, 71, 92]], [[18, 21], [23, 37], [46, 48], [56, 59, 60], [65, 71, 92]],
    [[10, 18, 21], [23, 37], [46, 48], [56, 59, 60], [65, 71, 92]], [[10, 18, 21], [23, 37], [46, 48], [56, 59, 60], [65, 71], [74, 92]],
    [[10, 18, 21], [23, 37], [46, 48], [56, 59, 60], [65, 71], [74, 78, 92]],
    [[10, 15], [18, 21], [23, 37], [46, 48], [56, 59, 60], [65, 71], [74, 78, 92]],
    [[10, 15], [16, 18, 21], [23, 37], [46, 48], [56, 59, 60], [65, 71], [74, 78, 92]],
  ];
  for (let step = 1; step <= values.length; step++) {
    const tree = buildIndexTree(values.slice(0, step), 4, 3); const leaves = []; const depths = new Set();
    const max = (n) => n.leaf ? n.keys.at(-1) : max(n.children.at(-1));
    const visit = (n, depth) => {
      if (n.leaf) { leaves.push(n.keys); depths.add(depth); assert.ok(n.keys.length <= 3); }
      else { assert.ok(n.children.length <= 4); assert.deepEqual(n.keys, n.children.slice(0, -1).map(max)); n.children.forEach((c) => visit(c, depth + 1)); }
    };
    visit(tree, 0); assert.equal(depths.size, 1); assert.deepEqual(leaves, expected[step - 1]);
  }
  assert.deepEqual(buildIndexTree(values, 4, 3).keys, [37]);
});

test('Bloom example distinguishes false positive, true negative and true positive', () => {
  assert.deepEqual(bloomExample(3, 5).bits, [1, 0, 0, 0, 0, 1, 1, 0, 1, 1]);
  assert.equal(bloomExample(3, 5).classification, 'False Positive');
  assert.equal(bloomExample(3, 13).classification, 'True Negative');
  assert.equal(bloomExample(3, 9).classification, 'True Positive');
  assert.ok(bloomExample(0, 9).bits.every((n) => n === 0));
  const probability = bloomProbability(100, 1000, 5);
  assert.ok(Math.abs(probability.slide - 0.00952) < 0.00001);
  assert.notEqual(probability.slide, probability.independent);
  assert.equal(bloomProbability(100, 4, 5), null);
  assert.equal(bloomProbability(0, 1000, 5).slide, 0);
});

test('bitmap query combines OR and AND without treating blank status as single', () => {
  const result = bitmapQuery('F', ['single', 'divorced']);
  assert.equal(result.result.join(''), '0000011'); assert.equal(result.count, 2);
  assert.deepEqual(result.rows.map((r) => r[0]), [6, 7]);
  assert.equal(bitmapQuery('M', ['single']).count, 0);
  assert.equal(bitmapQuery('F', []).count, 3);
  assert.equal(bitmapQuery('any', ['divorced']).count, 0);
});
