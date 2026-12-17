import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lesson = readFileSync(new URL('../content/03 - Data Engineering/01 - Database Design/02-database-fundamentals.html', import.meta.url), 'utf8');
const diagram = (kind) => lesson.match(new RegExp(`<svg[^>]*data-diagram-kind="${kind}"[^>]*>[\\s\\S]*?</svg>`))?.[0] || '';

test('diagnosis graph preserves the directed relationships in slide 10', () => {
  const svg = diagram('diagnosis-support');
  const nodes = [...svg.matchAll(/data-node-id="([^"]+)"/g)].map((m) => m[1]);
  const edges = [...svg.matchAll(/data-from="([^"]+)" data-to="([^"]+)"/g)].map((m) => `${m[1]}->${m[2]}`);
  assert.deepEqual(new Set(nodes), new Set(['users', 'diagnosis', 'update', 'engine', 'cases', 'knowledge', 'analyst']));
  assert.deepEqual(new Set(edges), new Set([
    'users->diagnosis', 'diagnosis->users', 'diagnosis->engine', 'engine->diagnosis',
    'users->update', 'update->knowledge', 'knowledge->engine', 'diagnosis->cases', 'cases->analyst',
  ]));
  assert.ok(!edges.includes('engine->knowledge'), 'Rules must flow from the knowledge base into the engine');
  assert.ok(!edges.includes('engine->cases'), 'Session Information originates at Diagnosis Interface in the slide');
});

test('three-schema uses peer external views and labels mappings on edges', () => {
  const svg = diagram('three-schema-fundamentals');
  const edges = [...svg.matchAll(/data-from="([^"]+)" data-to="([^"]+)" data-direction="([^"]+)"/g)].map((m) => [m[1], m[2], m[3]]);
  assert.deepEqual(edges, [
    ['external-a', 'conceptual', 'both'], ['external-n', 'conceptual', 'both'],
    ['conceptual', 'internal', 'both'], ['internal', 'stored', 'none'],
  ]);
  assert.equal([...svg.matchAll(/data-node-id="[^"]*mapping[^"]*"/g)].length, 0);
});
