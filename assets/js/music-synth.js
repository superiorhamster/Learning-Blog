import {
  STEPS_PER_BAR,
  buildStepEvents,
  computeStepTimeSec,
  createRng,
  getProgressionPreset,
  getStyleMeta,
  midiToFreq,
} from './music-theory.js';

const LOOKAHEAD_SEC = 0.14;
const SCHEDULER_INTERVAL_MS = 30;
const MASTER_SCALE = 0.58;

function createReverbImpulse(ctx, seconds = 1.7, decay = 2.6) {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i += 1) {
      const env = Math.pow(1 - i / length, decay);
      const white = Math.random() * 2 - 1;
      lp = lp * 0.65 + white * 0.35;
      data[i] = lp * env;
    }
  }
  return buffer;
}

function createNoiseBuffer(ctx, seconds = 1.5) {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function createVinylBuffer(ctx, seconds = 4) {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i += 1) {
    const hiss = (Math.random() * 2 - 1) * 0.015;
    last = last * 0.94 + hiss * 0.06;
    const crackle = Math.random() < 0.00055 ? (Math.random() * 2 - 1) * 0.22 : 0;
    data[i] = last + crackle;
  }
  return buffer;
}

/**
 * Lazy-loaded procedural Web Audio synthesizer for study background music.
 */
export function createMusicSynth() {
  let ctx = null;
  let masterGain = null;
  let dryBus = null;
  let reverbSend = null;
  let delaySend = null;
  let noiseBuffer = null;
  let vinylSource = null;
  let vinylGain = null;

  let schedulerTimer = null;
  let genreId = null;
  let presetByGenre = { lofi: 0, jazz: 0, 'ambient-piano': 0, 'soft-synth': 0 };
  let barIndex = 0;
  let stepIndex = 0;
  let nextStepTime = 0;
  let rng = createRng(1337);
  let baseVolume = 0.65;
  let isPaused = false;
  let sessionStartMs = 0;
  let accumulatedPausedMs = 0;
  let pauseStartedMs = 0;
  let duckTimer = null;

  function stopVinyl() {
    if (vinylSource) {
      try {
        vinylSource.stop();
      } catch {
        // Ignore already stopped
      }
      vinylSource.disconnect();
      vinylSource = null;
    }
    if (vinylGain) {
      vinylGain.disconnect();
      vinylGain = null;
    }
  }

  function startVinylIfNeeded() {
    stopVinyl();
    if (!ctx || genreId !== 'lofi') return;

    vinylSource = ctx.createBufferSource();
    vinylSource.buffer = createVinylBuffer(ctx, 4);
    vinylSource.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    filter.Q.value = 0.7;

    vinylGain = ctx.createGain();
    vinylGain.gain.value = 0.14;

    vinylSource.connect(filter);
    filter.connect(vinylGain);
    vinylGain.connect(dryBus);
    vinylSource.start();
  }

  function ensureGraph() {
    if (ctx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    ctx = new AudioCtx();
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 18;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.008;
    compressor.release.value = 0.2;

    masterGain = ctx.createGain();
    masterGain.gain.value = baseVolume * MASTER_SCALE;

    dryBus = ctx.createGain();
    dryBus.gain.value = 0.86;
    dryBus.connect(compressor);

    // Warm filtered stereo reverb bus
    reverbSend = ctx.createGain();
    reverbSend.gain.value = 1;
    const convolver = ctx.createConvolver();
    convolver.buffer = createReverbImpulse(ctx, 1.7, 2.6);
    const reverbTone = ctx.createBiquadFilter();
    reverbTone.type = 'lowpass';
    reverbTone.frequency.value = 2300;
    const reverbReturn = ctx.createGain();
    reverbReturn.gain.value = 0.32;

    reverbSend.connect(reverbTone);
    reverbTone.connect(convolver);
    convolver.connect(reverbReturn);
    reverbReturn.connect(compressor);

    // Soft filtered delay bus
    delaySend = ctx.createGain();
    delaySend.gain.value = 1;
    const delayNode = ctx.createDelay(1.5);
    delayNode.delayTime.value = 0.36;
    const delayTone = ctx.createBiquadFilter();
    delayTone.type = 'lowpass';
    delayTone.frequency.value = 1750;
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.value = 0.26;
    const delayReturn = ctx.createGain();
    delayReturn.gain.value = 0.22;

    delaySend.connect(delayNode);
    delayNode.connect(delayTone);
    delayTone.connect(delayFeedback);
    delayFeedback.connect(delayNode);
    delayTone.connect(delayReturn);
    delayReturn.connect(compressor);
    delayReturn.connect(reverbSend);

    compressor.connect(masterGain);
    masterGain.connect(ctx.destination);

    noiseBuffer = createNoiseBuffer(ctx, 1.5);
    return true;
  }

  function triggerRhodes(freq, when, duration, velocity) {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, when);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, when);
    osc2.detune.setValueAtTime(3, when);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.14;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1550, when);
    filter.frequency.exponentialRampToValueAtTime(650, when + Math.max(0.2, duration));

    const env = ctx.createGain();
    const peak = Math.max(0.01, velocity * 0.16);
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(peak, when + 0.014);
    env.gain.exponentialRampToValueAtTime(peak * 0.45, when + Math.min(0.35, duration * 0.5));
    env.gain.exponentialRampToValueAtTime(0.0001, when + duration + 0.25);

    const revGain = ctx.createGain();
    revGain.gain.value = 0.34;

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(env);
    env.connect(dryBus);
    env.connect(revGain);
    revGain.connect(reverbSend);

    osc1.start(when);
    osc2.start(when);
    osc1.stop(when + duration + 0.3);
    osc2.stop(when + duration + 0.3);
  }

  function triggerPiano(freq, when, duration, velocity) {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, when);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq, when);
    osc2.detune.setValueAtTime(-2.5, when);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1350, when);
    filter.frequency.exponentialRampToValueAtTime(480, when + Math.max(0.3, duration));

    const env = ctx.createGain();
    const peak = Math.max(0.01, velocity * 0.18);
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(peak, when + 0.022);
    env.gain.exponentialRampToValueAtTime(0.0001, when + duration + 0.45);

    const revGain = ctx.createGain();
    revGain.gain.value = 0.48;
    const delGain = ctx.createGain();
    delGain.gain.value = 0.22;

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(env);
    env.connect(dryBus);
    env.connect(revGain);
    revGain.connect(reverbSend);
    env.connect(delGain);
    delGain.connect(delaySend);

    osc1.start(when);
    osc2.start(when);
    osc1.stop(when + duration + 0.5);
    osc2.stop(when + duration + 0.5);
  }

  function triggerPad(freq, when, duration, velocity) {
    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    oscA.type = 'triangle';
    oscB.type = 'sine';
    oscA.frequency.setValueAtTime(freq, when);
    oscB.frequency.setValueAtTime(freq, when);
    oscA.detune.setValueAtTime(-5, when);
    oscB.detune.setValueAtTime(5, when);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(860, when);

    const env = ctx.createGain();
    const peak = Math.max(0.01, velocity * 0.095);
    const attack = Math.min(0.45, duration * 0.25);
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(peak, when + attack);
    env.gain.setValueAtTime(peak * 0.85, when + Math.max(attack, duration - 0.35));
    env.gain.exponentialRampToValueAtTime(0.0001, when + duration + 0.5);

    const revGain = ctx.createGain();
    revGain.gain.value = 0.6;

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(env);
    env.connect(dryBus);
    env.connect(revGain);
    revGain.connect(reverbSend);

    oscA.start(when);
    oscB.start(when);
    oscA.stop(when + duration + 0.55);
    oscB.stop(when + duration + 0.55);
  }

  function triggerArp(freq, when, duration, velocity) {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, when);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq, when);
    osc2.detune.setValueAtTime(4, when);

    const osc1Gain = ctx.createGain();
    osc1Gain.gain.value = 0.45;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2000, when);
    filter.frequency.exponentialRampToValueAtTime(420, when + Math.max(0.15, duration));

    const env = ctx.createGain();
    const peak = Math.max(0.01, velocity * 0.14);
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(peak, when + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, when + duration + 0.16);

    const revGain = ctx.createGain();
    revGain.gain.value = 0.32;
    const delGain = ctx.createGain();
    delGain.gain.value = 0.28;

    osc1.connect(osc1Gain);
    osc1Gain.connect(filter);
    osc2.connect(filter);
    filter.connect(env);
    env.connect(dryBus);
    env.connect(revGain);
    revGain.connect(reverbSend);
    env.connect(delGain);
    delGain.connect(delaySend);

    osc1.start(when);
    osc2.start(when);
    osc1.stop(when + duration + 0.2);
    osc2.stop(when + duration + 0.2);
  }

  function triggerBass(freq, when, duration, velocity) {
    const sub = ctx.createOscillator();
    const over = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, when);
    over.type = 'triangle';
    over.frequency.setValueAtTime(freq, when);

    const overGain = ctx.createGain();
    overGain.gain.value = 0.35;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, when);

    const env = ctx.createGain();
    const peak = Math.max(0.01, velocity * 0.26);
    env.gain.setValueAtTime(0.0001, when);
    env.gain.linearRampToValueAtTime(peak, when + 0.016);
    env.gain.setValueAtTime(peak * 0.85, when + Math.max(0.04, duration - 0.08));
    env.gain.exponentialRampToValueAtTime(0.0001, when + duration + 0.06);

    sub.connect(filter);
    over.connect(overGain);
    overGain.connect(filter);
    filter.connect(env);
    env.connect(dryBus);

    sub.start(when);
    over.start(when);
    sub.stop(when + duration + 0.1);
    over.stop(when + duration + 0.1);
  }

  function triggerDrum(kind, when, velocity) {
    if (kind === 'kick') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(112, when);
      osc.frequency.exponentialRampToValueAtTime(43, when + 0.11);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 220;

      const env = ctx.createGain();
      const peak = Math.max(0.01, velocity * 0.32);
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(peak, when + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, when + 0.24);

      osc.connect(filter);
      filter.connect(env);
      env.connect(dryBus);
      osc.start(when);
      osc.stop(when + 0.26);
      return;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    if (kind === 'snare') {
      filter.type = 'bandpass';
      filter.frequency.value = 1450;
      filter.Q.value = 0.85;
      const peak = Math.max(0.005, velocity * 0.13);
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(peak, when + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, when + 0.15);

      const revGain = ctx.createGain();
      revGain.gain.value = 0.24;
      env.connect(revGain);
      revGain.connect(reverbSend);
    } else if (kind === 'ride') {
      filter.type = 'bandpass';
      filter.frequency.value = 5400;
      filter.Q.value = 1.4;
      const peak = Math.max(0.003, velocity * 0.075);
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(peak, when + 0.004);
      env.gain.exponentialRampToValueAtTime(0.0001, when + 0.19);
    } else if (kind === 'shaker') {
      filter.type = 'bandpass';
      filter.frequency.value = 4200;
      filter.Q.value = 1.2;
      const peak = Math.max(0.003, velocity * 0.055);
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(peak, when + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, when + 0.065);
    } else {
      // Soft closed hi-hat
      filter.type = 'highpass';
      filter.frequency.value = 6500;
      const peak = Math.max(0.003, velocity * 0.06);
      env.gain.setValueAtTime(0.0001, when);
      env.gain.linearRampToValueAtTime(peak, when + 0.003);
      env.gain.exponentialRampToValueAtTime(0.0001, when + 0.048);
    }

    noise.connect(filter);
    filter.connect(env);
    env.connect(dryBus);
    noise.start(when);
    noise.stop(when + 0.22);
  }

  function scheduleCurrentStep(when) {
    if (!ctx || !genreId) return;
    const style = getStyleMeta(genreId);
    const beatSec = 60 / style.bpm;
    const progIndex = presetByGenre[style.id] || 0;
    const events = buildStepEvents({
      genreId: style.id,
      progressionIndex: progIndex,
      barIndex,
      stepIndex,
      rng,
    });

    for (const note of events.pad) {
      triggerPad(midiToFreq(note.midi), when, note.durationBeats * beatSec, note.velocity);
    }
    for (const note of events.chords) {
      triggerRhodes(
        midiToFreq(note.midi),
        when + (note.delaySec || 0),
        note.durationBeats * beatSec,
        note.velocity,
      );
    }
    for (const note of events.arp) {
      triggerArp(midiToFreq(note.midi), when, note.durationBeats * beatSec, note.velocity);
    }
    for (const note of events.bass) {
      triggerBass(midiToFreq(note.midi), when, note.durationBeats * beatSec, note.velocity);
    }
    for (const note of events.melody) {
      const freq = midiToFreq(note.midi);
      const dur = note.durationBeats * beatSec;
      if (style.id === 'ambient-piano' || style.id === 'soft-synth') {
        triggerPiano(freq, when, dur, note.velocity);
      } else {
        triggerRhodes(freq, when, dur, note.velocity);
      }
    }
    for (const drum of events.drums) {
      triggerDrum(drum.kind, when, drum.velocity);
    }
  }

  function runSchedulerTick() {
    if (!ctx || !genreId || isPaused) return;
    const style = getStyleMeta(genreId);
    while (nextStepTime < ctx.currentTime + LOOKAHEAD_SEC) {
      scheduleCurrentStep(nextStepTime);
      nextStepTime += computeStepTimeSec({
        bpm: style.bpm,
        swing: style.swing,
        stepIndex,
      });
      stepIndex += 1;
      if (stepIndex >= STEPS_PER_BAR) {
        stepIndex = 0;
        barIndex += 1;
      }
    }
  }

  function clearScheduler() {
    if (schedulerTimer) {
      clearInterval(schedulerTimer);
      schedulerTimer = null;
    }
  }

  async function start(nextGenreId, volume = baseVolume) {
    const style = getStyleMeta(nextGenreId);
    baseVolume = Number.isFinite(volume) ? volume : baseVolume;

    if (!ensureGraph()) return false;
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }

    clearScheduler();
    genreId = style.id;
    isPaused = false;
    barIndex = 0;
    stepIndex = 0;
    rng = createRng(Date.now() & 0xffffffff);
    nextStepTime = ctx.currentTime + 0.05;
    sessionStartMs = Date.now();
    accumulatedPausedMs = 0;
    pauseStartedMs = 0;

    masterGain.gain.setTargetAtTime(baseVolume * MASTER_SCALE, ctx.currentTime, 0.04);
    startVinylIfNeeded();
    runSchedulerTick();
    schedulerTimer = setInterval(runSchedulerTick, SCHEDULER_INTERVAL_MS);
    return true;
  }

  async function pause() {
    if (!ctx || !genreId || isPaused) return;
    isPaused = true;
    pauseStartedMs = Date.now();
    clearScheduler();
    await ctx.suspend().catch(() => {});
  }

  async function resume() {
    if (!ctx || !genreId || !isPaused) return;
    if (pauseStartedMs > 0) {
      accumulatedPausedMs += Date.now() - pauseStartedMs;
      pauseStartedMs = 0;
    }
    isPaused = false;
    await ctx.resume().catch(() => {});
    nextStepTime = ctx.currentTime + 0.05;
    runSchedulerTick();
    schedulerTimer = setInterval(runSchedulerTick, SCHEDULER_INTERVAL_MS);
  }

  function stop() {
    clearTimeout(duckTimer);
    clearScheduler();
    stopVinyl();
    genreId = null;
    isPaused = false;
    sessionStartMs = 0;
    accumulatedPausedMs = 0;
    pauseStartedMs = 0;
    if (ctx) {
      const closingCtx = ctx;
      ctx = null;
      masterGain = null;
      dryBus = null;
      reverbSend = null;
      delaySend = null;
      noiseBuffer = null;
      closingCtx.close().catch(() => {});
    }
  }

  function cyclePreset(delta = 1) {
    if (!genreId) return null;
    const currentIdx = presetByGenre[genreId] || 0;
    const { index } = getProgressionPreset(genreId, currentIdx + delta);
    presetByGenre[genreId] = index;
    barIndex = 0;
    return getInfo();
  }

  function setVolume(volume) {
    baseVolume = Number.isFinite(volume) ? volume : baseVolume;
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(baseVolume * MASTER_SCALE, ctx.currentTime, 0.06);
    }
  }

  function duck(duckVolume, durationMs = 2400) {
    if (!masterGain || !ctx || !genreId) return;
    clearTimeout(duckTimer);
    masterGain.gain.setTargetAtTime(duckVolume * MASTER_SCALE, ctx.currentTime, 0.06);
    duckTimer = setTimeout(() => {
      if (masterGain && ctx) {
        masterGain.gain.setTargetAtTime(baseVolume * MASTER_SCALE, ctx.currentTime, 0.12);
      }
    }, durationMs);
  }

  function getElapsedSec() {
    if (!genreId || !sessionStartMs) return 0;
    const activeNow = isPaused && pauseStartedMs ? pauseStartedMs : Date.now();
    return Math.max(0, (activeNow - sessionStartMs - accumulatedPausedMs) / 1000);
  }

  function getInfo() {
    if (!genreId) {
      return { running: false, paused: false, genreId: null };
    }
    const style = getStyleMeta(genreId);
    const { index, total, preset } = getProgressionPreset(genreId, presetByGenre[genreId] || 0);
    return {
      running: true,
      paused: isPaused,
      genreId: style.id,
      genreName: style.name,
      shortName: style.shortName,
      bpm: style.bpm,
      progressionName: preset.name,
      presetIndex: index,
      presetTotal: total,
      elapsedSec: getElapsedSec(),
    };
  }

  return {
    start,
    pause,
    resume,
    stop,
    cyclePreset,
    setVolume,
    duck,
    getInfo,
    getGenreId: () => genreId,
    isPaused: () => isPaused,
  };
}
