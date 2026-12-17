import assert from 'node:assert/strict';
import test from 'node:test';
import {
  STEPS_PER_BAR,
  SYNTH_GENRE_IDS,
  SYNTH_STYLES,
  buildStepEvents,
  computeStepTimeSec,
  createRng,
  getProgressionPreset,
  midiToFreq,
} from '../assets/js/music-theory.js';

test('midiToFreq computes accurate 12-TET frequencies', () => {
  assert.equal(midiToFreq(69), 440);
  assert.equal(midiToFreq(81), 880);
  assert.ok(Math.abs(midiToFreq(60) - 261.625565) < 0.001);
});

test('all 4 requested genres are configured with valid BPM and multiple progressions', () => {
  assert.deepEqual(SYNTH_GENRE_IDS.sort(), ['ambient-piano', 'jazz', 'lofi', 'soft-synth']);
  for (const genreId of SYNTH_GENRE_IDS) {
    const style = SYNTH_STYLES[genreId];
    assert.ok(style.name.length > 0);
    assert.ok(style.bpm >= 55 && style.bpm <= 120, `Unexpected BPM for ${genreId}: ${style.bpm}`);
    assert.ok(style.progressions.length >= 3, `Expected >= 3 progressions for ${genreId}`);
    for (const prog of style.progressions) {
      assert.equal(prog.chords.length, 4);
    }
  }
});

test('getProgressionPreset wraps positive and negative indices safely', () => {
  const { index: wrappedNeg, total } = getProgressionPreset('lofi', -1);
  assert.equal(wrappedNeg, total - 1);
  const { index: wrappedPos } = getProgressionPreset('lofi', total + 1);
  assert.equal(wrappedPos, 1);
});

test('computeStepTimeSec preserves exact beat length while applying swing', () => {
  const straightTotal = [0, 1, 2, 3]
    .map((stepIndex) => computeStepTimeSec({ bpm: 120, swing: 0.5, stepIndex }))
    .reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(straightTotal - 0.5) < 1e-9);

  const swingDown = computeStepTimeSec({ bpm: 92, swing: 0.62, stepIndex: 0 });
  const swingUp = computeStepTimeSec({ bpm: 92, swing: 0.62, stepIndex: 2 });
  assert.ok(swingDown > swingUp, 'Swung downbeat 8th must be longer than upbeat 8th');

  const jazzBeatTotal = [0, 1, 2, 3]
    .map((stepIndex) => computeStepTimeSec({ bpm: 92, swing: 0.62, stepIndex }))
    .reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(jazzBeatTotal - 60 / 92) < 1e-9);
});

test('buildStepEvents produces characteristic layers per genre across a full 4-bar cycle', () => {
  const collectBarEvents = (genreId) => {
    const rng = createRng(42);
    const collected = { pad: [], chords: [], arp: [], bass: [], melody: [], drums: [] };
    for (let barIndex = 0; barIndex < 4; barIndex += 1) {
      for (let stepIndex = 0; stepIndex < STEPS_PER_BAR; stepIndex += 1) {
        const ev = buildStepEvents({ genreId, progressionIndex: 0, barIndex, stepIndex, rng });
        for (const key of Object.keys(collected)) {
          collected[key].push(...ev[key]);
        }
      }
    }
    return collected;
  };

  const lofi = collectBarEvents('lofi');
  assert.ok(lofi.chords.length >= 16);
  assert.ok(lofi.bass.length >= 8);
  assert.ok(lofi.drums.some((d) => d.kind === 'kick'));
  assert.ok(lofi.drums.some((d) => d.kind === 'snare'));

  const jazz = collectBarEvents('jazz');
  assert.equal(jazz.bass.length, 16, 'Walking bass should play 4 quarter notes per bar');
  assert.ok(jazz.drums.some((d) => d.kind === 'ride'));

  const ambient = collectBarEvents('ambient-piano');
  assert.equal(ambient.drums.length, 0, 'Ambient piano must stay drumless');
  assert.ok(ambient.pad.length >= 12);
  assert.ok(ambient.melody.length > 0);

  const softSynth = collectBarEvents('soft-synth');
  assert.equal(softSynth.arp.length, 32, 'Soft synth plays 8th-note arpeggios (8 per bar * 4 bars)');
  assert.ok(softSynth.bass.length >= 8);
});

test('createRng is deterministic for a fixed seed', () => {
  const a = createRng(2026);
  const b = createRng(2026);
  const seqA = [a(), a(), a(), a()];
  const seqB = [b(), b(), b(), b()];
  assert.deepEqual(seqA, seqB);
});
