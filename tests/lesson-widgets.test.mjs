import assert from 'node:assert/strict';
import test from 'node:test';
import { aggregateRows, attributeClosure, naturalJoin, partitionCounts, hdfsStorage, mapReduceCharacters, executionTiming, mapReduceSizing, streamingWordCounts } from '../assets/js/lesson-widgets.js';

test('attribute closure reaches a fixed point and requires every determinant attribute', () => {
  const f = [['AB', 'C'], ['A', 'DE'], ['B', 'M'], ['M', 'GH'], ['D', 'IJ']];
  assert.deepEqual(attributeClosure('AB', f).attributes, [...'ABCDEGHIJM']);
  assert.deepEqual(attributeClosure('A', f).attributes, [...'ADEIJ']);
  assert.deepEqual(attributeClosure('', f).attributes, []);
  assert.deepEqual(attributeClosure('A', [['B', 'C'], ['A', 'B'], ['C', 'A']]).attributes, [...'ABC']);
});

test('TEACH joins distinguish the lossless and lossy decompositions', () => {
  const instructors = [{ I: 'John', C: 'Database' }, { I: 'Mark', C: 'Database' }];
  const lossy = naturalJoin([{ S: 'An', C: 'Database' }, { S: 'Bình', C: 'Database' }], instructors);
  const lossless = naturalJoin([{ S: 'An', I: 'John' }, { S: 'Bình', I: 'Mark' }], instructors);
  assert.equal(lossy.length, 4);
  assert.equal(lossless.length, 2);
  assert.ok(!lossless.some((r) => r.S === 'An' && r.I === 'Mark'));
  assert.equal(naturalJoin([], instructors).length, 0);
  assert.equal(naturalJoin([{ A: 1 }, { A: 1 }], [{ B: 2 }]).length, 1);
});

test('aggregation changes the best seller when the measure changes', () => {
  const rows = [{ type: 'Electronics', quantity: 9, value: 90 }, { type: 'Accessories', quantity: 5, value: 5 }, { type: 'Accessories', quantity: 8, value: 8 }];
  assert.deepEqual(aggregateRows(rows, 'type', 'quantity'), [{ name: 'Electronics', value: 9 }, { name: 'Accessories', value: 13 }]);
  assert.deepEqual(aggregateRows(rows, 'type', 'value'), [{ name: 'Electronics', value: 90 }, { name: 'Accessories', value: 13 }]);
  assert.deepEqual(aggregateRows([], 'type', 'value'), []);
});

test('partition pruning illustration handles both endpoints', () => {
  assert.deepEqual(partitionCounts(1), { total: 10000000, pruned: 1000000, reduction: 90 });
  assert.deepEqual(partitionCounts(10), { total: 10000000, pruned: 10000000, reduction: 0 });
  assert.equal(partitionCounts(25).pruned, 10000000);
});

test('HDFS storage keeps a partial last block without padding replicas to full blocks', () => {
  assert.deepEqual(hdfsStorage(500, 128, 3), { blocks: 4, replicas: 12, lastBlockMB: 116, storageMB: 1500 });
  assert.deepEqual(hdfsStorage(256, 128, 2), { blocks: 2, replicas: 4, lastBlockMB: 128, storageMB: 512 });
  assert.deepEqual(hdfsStorage(0, 128, 3), { blocks: 0, replicas: 0, lastBlockMB: 0, storageMB: 0 });
  assert.equal(hdfsStorage(1, 0, 3), null);
  assert.equal(hdfsStorage(-1, 128, 3), null);
  assert.equal(hdfsStorage(1, 128, 1.5), null);
});

test('MapReduce combiner reduces shuffle pairs without changing the character count', () => {
  const plain = mapReduceCharacters(['BAB', 'DAD', 'CAD']);
  const combined = mapReduceCharacters(['BAB', 'DAD', 'CAD'], true);
  assert.deepEqual(plain.output, [['A', 3], ['B', 2], ['C', 1], ['D', 3]]);
  assert.deepEqual(combined.output, plain.output);
  assert.equal(plain.pairs, 9);
  assert.equal(combined.pairs, 7);
  assert.deepEqual(mapReduceCharacters(['', '123', '']).output, []);
  assert.deepEqual(mapReduceCharacters(['a'.repeat(50)]).output, [['A', 40]]);
});

test('batch timing releases events only at a four-second boundary', () => {
  assert.deepEqual(executionTiming(0), { time: 0, batch: 0, pending: 0, stream: 0 });
  assert.deepEqual(executionTiming(3), { time: 3, batch: 0, pending: 3, stream: 3 });
  assert.deepEqual(executionTiming(4), { time: 4, batch: 4, pending: 0, stream: 4 });
  assert.deepEqual(executionTiming(12), { time: 12, batch: 12, pending: 0, stream: 12 });
});

test('MapReduce sizing uses binary TB and independent reducer heuristics', () => {
  assert.deepEqual(mapReduceSizing(10, 128, 10, 4), { maps: 81920, reducers095: 38, reducers175: 70 });
  assert.equal(mapReduceSizing(10, 0, 1, 1), null);
  assert.equal(mapReduceSizing(10, 128, 1.5, 1), null);
});

test('streaming word count accumulates each source batch exactly once', () => {
  assert.deepEqual(streamingWordCounts(0), []);
  assert.deepEqual(streamingWordCounts(1), [['cat', 1], ['dog', 3]]);
  assert.deepEqual(streamingWordCounts(2), [['cat', 2], ['dog', 3], ['owl', 1]]);
  assert.deepEqual(streamingWordCounts(3), [['cat', 2], ['dog', 4], ['owl', 2]]);
});
