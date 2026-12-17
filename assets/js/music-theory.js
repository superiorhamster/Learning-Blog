/**
 * Pure music theory, chord progression presets, and deterministic pattern generator
 * for StudyBlog's Web Audio procedural synthesizer.
 * Zero DOM or AudioContext dependencies so it can be unit-tested in Node.
 */

export const STEPS_PER_BAR = 16;

export const SYNTH_STYLES = {
  lofi: {
    id: 'lofi',
    name: 'Lofi Chill',
    shortName: 'Lofi Chill',
    bpm: 76,
    swing: 0.56,
    description: 'Rhodes ấm · Vinyl nhẹ · Beat chậm',
    progressions: [
      {
        name: 'Dm9 – G13 – Cmaj9 – Am7',
        chords: [
          { symbol: 'Dm9', root: 38, voicing: [50, 53, 57, 60, 64], scale: [62, 64, 65, 69, 72, 74, 76] },
          { symbol: 'G13', root: 43, voicing: [53, 57, 59, 64], scale: [62, 64, 67, 69, 71, 74, 76] },
          { symbol: 'Cmaj9', root: 36, voicing: [48, 52, 55, 59, 62], scale: [60, 62, 64, 67, 69, 72, 74] },
          { symbol: 'Am7', root: 45, voicing: [52, 55, 60, 64, 67], scale: [60, 64, 67, 69, 72, 76] },
        ],
      },
      {
        name: 'Fmaj7 – Em7 – Dm7 – Cmaj7',
        chords: [
          { symbol: 'Fmaj7', root: 41, voicing: [53, 57, 60, 64], scale: [60, 62, 64, 65, 69, 72, 76] },
          { symbol: 'Em7', root: 40, voicing: [52, 55, 59, 62], scale: [62, 64, 67, 71, 74, 76] },
          { symbol: 'Dm7', root: 38, voicing: [50, 53, 57, 60], scale: [60, 62, 65, 69, 72, 74] },
          { symbol: 'Cmaj7', root: 36, voicing: [48, 52, 55, 59], scale: [60, 64, 67, 69, 71, 72] },
        ],
      },
      {
        name: 'Em7 – A7 – Dmaj7 – Bm7',
        chords: [
          { symbol: 'Em7', root: 40, voicing: [52, 55, 59, 62], scale: [62, 64, 66, 69, 71, 74] },
          { symbol: 'A7', root: 45, voicing: [52, 55, 57, 61], scale: [61, 64, 66, 69, 73, 74] },
          { symbol: 'Dmaj7', root: 38, voicing: [50, 54, 57, 61], scale: [62, 64, 66, 69, 73, 74] },
          { symbol: 'Bm7', root: 47, voicing: [54, 57, 59, 62], scale: [62, 66, 69, 71, 74, 78] },
        ],
      },
      {
        name: 'Fm9 – Bb13 – Ebmaj9 – Cm7',
        chords: [
          { symbol: 'Fm9', root: 41, voicing: [53, 56, 60, 63, 67], scale: [63, 65, 67, 68, 72, 75] },
          { symbol: 'Bb13', root: 46, voicing: [56, 60, 62, 67], scale: [63, 65, 67, 70, 72, 74] },
          { symbol: 'Ebmaj9', root: 39, voicing: [51, 55, 58, 62, 65], scale: [63, 65, 67, 70, 72, 75] },
          { symbol: 'Cm7', root: 36, voicing: [51, 55, 58, 63], scale: [60, 63, 67, 70, 72, 75] },
        ],
      },
    ],
  },

  jazz: {
    id: 'jazz',
    name: 'Study Jazz',
    shortName: 'Study Jazz',
    bpm: 92,
    swing: 0.62,
    description: 'Hợp âm ii-V-I · Walking bass · Ride swing',
    progressions: [
      {
        name: 'Dm9 – G13 – Cmaj9 – A7alt',
        chords: [
          { symbol: 'Dm9', root: 38, third: 41, fifth: 45, seventh: 48, voicing: [53, 57, 60, 64], scale: [62, 64, 65, 69, 71, 72, 76] },
          { symbol: 'G13', root: 43, third: 47, fifth: 50, seventh: 41, voicing: [53, 57, 59, 64], scale: [62, 64, 65, 67, 71, 74, 76] },
          { symbol: 'Cmaj9', root: 36, third: 40, fifth: 43, seventh: 47, voicing: [52, 55, 59, 62], scale: [60, 62, 64, 67, 69, 71, 74] },
          { symbol: 'A7alt', root: 45, third: 49, fifth: 52, seventh: 43, voicing: [55, 58, 61, 65], scale: [61, 64, 65, 67, 70, 73] },
        ],
      },
      {
        name: 'Gm9 – C13 – Fmaj9 – D7b9',
        chords: [
          { symbol: 'Gm9', root: 43, third: 46, fifth: 50, seventh: 41, voicing: [53, 57, 58, 62], scale: [62, 65, 67, 69, 70, 74] },
          { symbol: 'C13', root: 36, third: 40, fifth: 43, seventh: 46, voicing: [52, 57, 58, 62], scale: [60, 62, 64, 67, 69, 70, 74] },
          { symbol: 'Fmaj9', root: 41, third: 45, fifth: 48, seventh: 40, voicing: [52, 55, 57, 60], scale: [60, 62, 64, 65, 69, 72] },
          { symbol: 'D7b9', root: 38, third: 42, fifth: 45, seventh: 48, voicing: [54, 57, 60, 63], scale: [62, 63, 66, 69, 72, 75] },
        ],
      },
      {
        name: 'Am9 – D13 – Gmaj9 – Em7',
        chords: [
          { symbol: 'Am9', root: 45, third: 48, fifth: 52, seventh: 43, voicing: [55, 59, 60, 64], scale: [64, 67, 69, 71, 72, 76] },
          { symbol: 'D13', root: 38, third: 42, fifth: 45, seventh: 48, voicing: [54, 59, 60, 64], scale: [62, 64, 66, 69, 71, 72, 76] },
          { symbol: 'Gmaj9', root: 43, third: 47, fifth: 50, seventh: 42, voicing: [54, 57, 59, 62], scale: [62, 64, 66, 67, 71, 74] },
          { symbol: 'Em7', root: 40, third: 43, fifth: 47, seventh: 50, voicing: [55, 59, 62, 66], scale: [62, 64, 67, 71, 74, 76] },
        ],
      },
      {
        name: 'Cm9 – F13 – Bbmaj9 – G7alt',
        chords: [
          { symbol: 'Cm9', root: 36, third: 39, fifth: 43, seventh: 46, voicing: [51, 55, 58, 62], scale: [60, 62, 63, 67, 70, 74] },
          { symbol: 'F13', root: 41, third: 45, fifth: 48, seventh: 39, voicing: [51, 55, 57, 62], scale: [62, 63, 65, 69, 72, 74] },
          { symbol: 'Bbmaj9', root: 46, third: 38, fifth: 41, seventh: 45, voicing: [53, 57, 58, 62], scale: [62, 65, 67, 69, 70, 74] },
          { symbol: 'G7alt', root: 43, third: 47, fifth: 50, seventh: 41, voicing: [53, 56, 59, 63], scale: [63, 65, 67, 68, 71, 75] },
        ],
      },
    ],
  },

  'ambient-piano': {
    id: 'ambient-piano',
    name: 'Piano / Ambient',
    shortName: 'Piano Ambient',
    bpm: 64,
    swing: 0.5,
    description: 'Pad êm dịu · Felt piano thưa · Không trống',
    progressions: [
      {
        name: 'Cmaj9 – Gsus4 – Am9 – Fmaj9',
        chords: [
          { symbol: 'Cmaj9', root: 36, voicing: [48, 55, 59, 62, 64], scale: [60, 62, 64, 67, 71, 72, 74, 76] },
          { symbol: 'Gsus4', root: 43, voicing: [50, 55, 60, 62, 67], scale: [62, 64, 67, 69, 72, 74, 79] },
          { symbol: 'Am9', root: 45, voicing: [52, 59, 60, 64, 67], scale: [60, 64, 67, 69, 71, 72, 76] },
          { symbol: 'Fmaj9', root: 41, voicing: [48, 53, 57, 60, 64], scale: [60, 62, 64, 65, 69, 72, 76] },
        ],
      },
      {
        name: 'Dmaj9 – Aadd9 – Bm7 – Gmaj9',
        chords: [
          { symbol: 'Dmaj9', root: 38, voicing: [50, 57, 61, 64, 66], scale: [62, 64, 66, 69, 73, 74, 78] },
          { symbol: 'Aadd9', root: 45, voicing: [52, 57, 59, 64, 69], scale: [61, 64, 66, 69, 71, 76] },
          { symbol: 'Bm7', root: 47, voicing: [54, 59, 62, 66, 69], scale: [62, 66, 69, 71, 73, 74] },
          { symbol: 'Gmaj9', root: 43, voicing: [50, 55, 59, 62, 66], scale: [62, 66, 67, 71, 74, 78] },
        ],
      },
      {
        name: 'Fmaj9 – C/E – Dm9 – Bbmaj7#11',
        chords: [
          { symbol: 'Fmaj9', root: 41, voicing: [48, 53, 57, 60, 64], scale: [60, 62, 64, 65, 69, 72, 76] },
          { symbol: 'C/E', root: 40, voicing: [48, 52, 55, 60, 62], scale: [60, 62, 64, 67, 72, 74] },
          { symbol: 'Dm9', root: 38, voicing: [50, 53, 57, 60, 64], scale: [60, 62, 65, 69, 72, 74, 76] },
          { symbol: 'Bbmaj7#11', root: 46, voicing: [50, 53, 57, 60, 64], scale: [60, 62, 64, 65, 69, 70, 74] },
        ],
      },
    ],
  },

  'soft-synth': {
    id: 'soft-synth',
    name: 'Soft Synth',
    shortName: 'Soft Synth',
    bpm: 96,
    swing: 0.5,
    description: 'Arpeggio ấm · Sub-bass · Nhịp tập trung',
    progressions: [
      {
        name: 'Am9 – Fmaj7 – Cmaj9 – G6',
        chords: [
          { symbol: 'Am9', root: 33, voicing: [57, 60, 64, 67, 71], scale: [64, 67, 69, 71, 72, 76] },
          { symbol: 'Fmaj7', root: 41, voicing: [53, 57, 60, 64, 69], scale: [60, 64, 65, 69, 72, 76] },
          { symbol: 'Cmaj9', root: 36, voicing: [52, 55, 59, 62, 67], scale: [60, 62, 64, 67, 71, 74] },
          { symbol: 'G6', root: 43, voicing: [55, 59, 62, 64, 67], scale: [62, 64, 67, 71, 74, 76] },
        ],
      },
      {
        name: 'Em9 – Cmaj7 – Gmaj9 – D6',
        chords: [
          { symbol: 'Em9', root: 40, voicing: [55, 59, 62, 66, 67], scale: [62, 64, 66, 67, 71, 74] },
          { symbol: 'Cmaj7', root: 36, voicing: [52, 55, 59, 64, 67], scale: [60, 64, 67, 71, 72, 76] },
          { symbol: 'Gmaj9', root: 43, voicing: [55, 59, 62, 66, 69], scale: [62, 66, 67, 69, 71, 74] },
          { symbol: 'D6', root: 38, voicing: [54, 57, 59, 62, 66], scale: [62, 64, 66, 69, 71, 74] },
        ],
      },
      {
        name: 'Dm9 – Bbmaj7 – Fmaj7 – Csus4',
        chords: [
          { symbol: 'Dm9', root: 38, voicing: [53, 57, 60, 64, 69], scale: [60, 62, 65, 69, 72, 74] },
          { symbol: 'Bbmaj7', root: 34, voicing: [53, 57, 58, 62, 65], scale: [62, 65, 67, 69, 70, 74] },
          { symbol: 'Fmaj7', root: 41, voicing: [53, 57, 60, 64, 69], scale: [60, 62, 64, 65, 69, 72] },
          { symbol: 'Csus4', root: 36, voicing: [53, 55, 60, 62, 67], scale: [60, 62, 65, 67, 72, 74] },
        ],
      },
    ],
  },
};

export const SYNTH_GENRE_IDS = Object.keys(SYNTH_STYLES);

/**
 * Convert MIDI note number (0..127) to frequency in Hz (A4 = 69 -> 440 Hz).
 */
export function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Deterministic Mulberry32 PRNG for reproducible yet organic variation.
 */
export function createRng(seed = 1337) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getStyleMeta(genreId) {
  return SYNTH_STYLES[genreId] || SYNTH_STYLES.lofi;
}

export function getGenreProgressions(genreId) {
  return getStyleMeta(genreId).progressions;
}

export function getProgressionPreset(genreId, index = 0) {
  const list = getGenreProgressions(genreId);
  const safeIndex = ((index % list.length) + list.length) % list.length;
  return {
    index: safeIndex,
    total: list.length,
    preset: list[safeIndex],
  };
}

/**
 * Compute duration in seconds for a 16th-note step, applying swing across each quarter beat.
 * Steps 0..1 form the first 8th of a beat (length = swing * beatSec);
 * Steps 2..3 form the second 8th (length = (1 - swing) * beatSec).
 * Sum across any 4 consecutive steps always equals exactly 1 quarter beat.
 */
export function computeStepTimeSec({ bpm, swing = 0.5, stepIndex = 0 }) {
  const beatSec = 60 / bpm;
  const clampedSwing = Math.min(0.68, Math.max(0.5, swing));
  const subStep = ((stepIndex % 4) + 4) % 4;
  return subStep < 2 ? (beatSec * clampedSwing) / 2 : (beatSec * (1 - clampedSwing)) / 2;
}

function pickFrom(arr, rng) {
  if (!arr || arr.length === 0) return null;
  return arr[Math.floor(rng() * arr.length)];
}

/**
 * Generate musical note & percussion events for a single 16th-note step.
 */
export function buildStepEvents({
  genreId,
  progressionIndex = 0,
  barIndex = 0,
  stepIndex = 0,
  rng = Math.random,
}) {
  const style = getStyleMeta(genreId);
  const { preset } = getProgressionPreset(style.id, progressionIndex);
  const chordIdx = ((barIndex % preset.chords.length) + preset.chords.length) % preset.chords.length;
  const nextChordIdx = (chordIdx + 1) % preset.chords.length;
  const chord = preset.chords[chordIdx];
  const nextChord = preset.chords[nextChordIdx];
  const step = ((stepIndex % STEPS_PER_BAR) + STEPS_PER_BAR) % STEPS_PER_BAR;

  const events = {
    pad: [],
    chords: [],
    arp: [],
    bass: [],
    melody: [],
    drums: [],
  };

  if (style.id === 'lofi') {
    // Warm strummed Rhodes chord at bar start + subtle re-voicing at beat 3
    if (step === 0) {
      chord.voicing.forEach((midi, idx) => {
        events.chords.push({
          midi,
          velocity: 0.42 + rng() * 0.1,
          delaySec: idx * 0.016,
          durationBeats: 2.6,
        });
      });
    } else if (step === 10 && rng() < 0.65) {
      chord.voicing.slice(1).forEach((midi, idx) => {
        events.chords.push({
          midi,
          velocity: 0.28 + rng() * 0.08,
          delaySec: idx * 0.012,
          durationBeats: 1.4,
        });
      });
    }

    // Mellow root/fifth bass
    if (step === 0) {
      events.bass.push({ midi: chord.root, velocity: 0.68, durationBeats: 1.8 });
    } else if (step === 10) {
      const bassNote = rng() < 0.7 ? chord.root + 7 : chord.root;
      events.bass.push({ midi: bassNote, velocity: 0.54, durationBeats: 1.2 });
    }

    // Sparse upper pentatonic melody
    if (step % 2 === 0 && rng() < (step === 0 || step === 8 ? 0.42 : 0.24)) {
      const midi = pickFrom(chord.scale, rng);
      if (midi != null) {
        events.melody.push({
          midi,
          velocity: 0.26 + rng() * 0.14,
          durationBeats: step % 4 === 0 ? 1.2 : 0.75,
        });
      }
    }

    // Dusty boom-bap brushed drums
    if (step === 0 || step === 10 || (step === 7 && rng() < 0.6)) {
      events.drums.push({ kind: 'kick', velocity: step === 0 ? 0.65 : 0.48 });
    }
    if (step === 4 || step === 12) {
      events.drums.push({ kind: 'snare', velocity: 0.42 + rng() * 0.08 });
    }
    if (step % 2 === 0) {
      events.drums.push({
        kind: 'hat',
        velocity: step % 4 === 0 ? 0.28 : 0.16 + rng() * 0.06,
      });
    }
    return events;
  }

  if (style.id === 'jazz') {
    // Syncopated jazz comping (Charleston + offbeat voicings)
    if (step === 0 || step === 6 || (step === 10 && rng() < 0.55)) {
      chord.voicing.forEach((midi, idx) => {
        events.chords.push({
          midi,
          velocity: step === 0 ? 0.4 + rng() * 0.08 : 0.3 + rng() * 0.08,
          delaySec: idx * 0.01,
          durationBeats: step === 0 ? 1.3 : 0.85,
        });
      });
    }

    // Quarter-note walking bass with chromatic approach into next bar's root
    if (step === 0) {
      events.bass.push({ midi: chord.root, velocity: 0.72, durationBeats: 0.92 });
    } else if (step === 4) {
      const beat2 = rng() < 0.55 ? chord.third : chord.fifth;
      events.bass.push({ midi: beat2 ?? chord.root + 3, velocity: 0.62, durationBeats: 0.92 });
    } else if (step === 8) {
      const beat3 = rng() < 0.6 ? chord.fifth : chord.seventh;
      events.bass.push({ midi: beat3 ?? chord.root + 7, velocity: 0.64, durationBeats: 0.92 });
    } else if (step === 12) {
      const approach = rng() < 0.55 ? nextChord.root - 1 : nextChord.root + 1;
      events.bass.push({ midi: approach, velocity: 0.6, durationBeats: 0.92 });
    }

    // Gentle Rhodes solo fills
    if (step % 2 === 0 && rng() < 0.32) {
      const midi = pickFrom(chord.scale, rng);
      if (midi != null) {
        events.melody.push({
          midi,
          velocity: 0.24 + rng() * 0.14,
          durationBeats: 0.65,
        });
      }
    }

    // Classic swing ride pattern + light feathered kick + brushed snare ghost
    if (step === 0 || step === 4 || step === 6 || step === 8 || step === 12 || step === 14) {
      const accent = step === 4 || step === 12 ? 0.34 : step === 6 || step === 14 ? 0.2 : 0.26;
      events.drums.push({ kind: 'ride', velocity: accent });
    }
    if (step === 0 || step === 8) {
      events.drums.push({ kind: 'kick', velocity: 0.28 });
    }
    if ((step === 4 || step === 12) && rng() < 0.65) {
      events.drums.push({ kind: 'snare', velocity: 0.18 + rng() * 0.06 });
    }
    return events;
  }

  if (style.id === 'ambient-piano') {
    // Lush crossfading pad at start of bar
    if (step === 0) {
      chord.voicing.slice(0, 4).forEach((midi) => {
        events.pad.push({
          midi,
          velocity: 0.26,
          durationBeats: 4.35,
        });
      });
      events.bass.push({ midi: chord.root, velocity: 0.42, durationBeats: 4.1 });
    }

    // Sparse felt-piano notes for calm reading
    const pianoChance = step === 0 ? 0.7 : step === 6 || step === 10 ? 0.45 : step % 4 === 0 ? 0.35 : 0.08;
    if (rng() < pianoChance) {
      const midi = pickFrom(chord.scale, rng);
      if (midi != null) {
        events.melody.push({
          midi,
          velocity: 0.32 + rng() * 0.18,
          durationBeats: 2.2,
        });
      }
    }
    return events;
  }

  // soft-synth
  if (step === 0) {
    events.bass.push({ midi: chord.root, velocity: 0.62, durationBeats: 2.0 });
  } else if (step === 8) {
    events.bass.push({ midi: chord.root, velocity: 0.52, durationBeats: 1.9 });
  }

  // Steady 8th-note warm lowpass arpeggio
  if (step % 2 === 0) {
    const arpIdx = (step / 2) % chord.voicing.length;
    const arpPattern = [0, 1, 2, 3, 4, 3, 2, 1];
    const voicedIdx = arpPattern[(step / 2) % arpPattern.length] % chord.voicing.length;
    const midi = chord.voicing[voicedIdx ?? arpIdx];
    events.arp.push({
      midi,
      velocity: step % 4 === 0 ? 0.4 : 0.29,
      durationBeats: 0.65,
    });
  }

  // Subtle sustained lead accent every 2 bars
  if (barIndex % 2 === 0 && step === 0 && rng() < 0.75) {
    const midi = pickFrom(chord.scale, rng);
    if (midi != null) {
      events.melody.push({ midi, velocity: 0.26, durationBeats: 2.8 });
    }
  }

  // Minimal soft focus pulse
  if (step === 0 || step === 8) {
    events.drums.push({ kind: 'kick', velocity: 0.42 });
  }
  if (step === 2 || step === 6 || step === 10 || step === 14) {
    events.drums.push({ kind: 'shaker', velocity: 0.15 + rng() * 0.05 });
  }

  return events;
}
