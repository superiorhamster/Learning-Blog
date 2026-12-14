import { encodePathSegments } from './content-loader.js';
import { store } from './store.js';

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * Built-in zero-byte Web Audio ambient sound synthesizer (Rain / Brown noise).
 */
function createAmbientSynth() {
  let ctx = null;
  let source = null;
  let gainNode = null;
  let mode = null; // 'rain' | 'brown' | null

  function stop() {
    if (source) {
      try {
        source.stop();
      } catch {
        // Ignore
      }
      source.disconnect();
      source = null;
    }
    if (ctx) {
      ctx.close().catch(() => {});
      ctx = null;
    }
    gainNode = null;
    mode = null;
  }

  function start(nextMode, volume) {
    stop();
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    ctx = new AudioCtx();
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);

    if (nextMode === 'brown') {
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i += 1) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 2.8;
      }
    } else {
      // Soft pink-ish rain texture
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i += 1) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.09;
      }
    }

    source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = nextMode === 'rain' ? 1600 : 480;

    gainNode = ctx.createGain();
    gainNode.gain.value = volume * 0.45;

    source.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);
    source.start();
    mode = nextMode;
    return true;
  }

  function setVolume(volume) {
    if (gainNode && ctx) {
      gainNode.gain.setTargetAtTime(volume * 0.45, ctx.currentTime, 0.08);
    }
  }

  return {
    start,
    stop,
    setVolume,
    getMode: () => mode,
  };
}

export function createMusicPlayer(initialManifest) {
  const audio = new Audio();
  audio.preload = 'none';

  const ambient = createAmbientSynth();
  let manifest = initialManifest || { genres: [], tracks: [] };
  let state = store.getMusicState();
  let currentTrack = null;
  let playQueueHistory = new Set();
  let duckTimeout = null;

  const chipBtn = document.getElementById('music-chip-btn');
  const chipLabel = document.getElementById('music-chip-label');
  const genrePillsEl = document.getElementById('music-genre-pills');
  const trackTitleEl = document.getElementById('music-track-title');
  const trackMetaEl = document.getElementById('music-track-meta');
  const curTimeEl = document.getElementById('music-current-time');
  const durationEl = document.getElementById('music-duration');
  const seekBar = document.getElementById('music-seek-bar');
  const playBtn = document.getElementById('music-play-btn');
  const prevBtn = document.getElementById('music-prev-btn');
  const nextBtn = document.getElementById('music-next-btn');
  const shuffleBtn = document.getElementById('music-shuffle-btn');
  const volumeBar = document.getElementById('music-volume-bar');
  const volumePctEl = document.getElementById('music-volume-pct');
  const trackListEl = document.getElementById('music-track-list');
  const emptyHintEl = document.getElementById('music-empty-hint');
  const ambientRainBtn = document.getElementById('ambient-rain-btn');
  const ambientBrownBtn = document.getElementById('ambient-brown-btn');

  audio.volume = state.volume;
  volumeBar.value = String(state.volume);
  volumePctEl.textContent = `${Math.round(state.volume * 100)}%`;

  function getFavoritesSet() {
    return new Set(state.favorites || []);
  }

  function getFilteredTracks() {
    const favSet = getFavoritesSet();
    if (state.genre === 'all') {
      return manifest.tracks;
    }
    if (state.genre === 'yeu-thich') {
      return manifest.tracks.filter((t) => t.genreId === 'yeu-thich' || favSet.has(t.id));
    }
    return manifest.tracks.filter((t) => t.genreId === state.genre);
  }

  function saveState() {
    store.setMusicState(state);
  }

  function updateAmbientButtons() {
    const mode = ambient.getMode();
    ambientRainBtn.classList.toggle('is-active', mode === 'rain');
    ambientBrownBtn.classList.toggle('is-active', mode === 'brown');
  }

  function updateTransportUi() {
    const isPlayingAudio = !audio.paused && Boolean(audio.src);
    const isPlayingAmbient = Boolean(ambient.getMode());
    const active = isPlayingAudio || isPlayingAmbient;

    playBtn.textContent = isPlayingAudio ? 'Tạm dừng' : 'Phát';
    chipBtn.classList.toggle('is-active', active);

    if (isPlayingAmbient) {
      chipLabel.textContent = ambient.getMode() === 'rain' ? 'Mưa nhẹ' : 'Nhiễu nâu';
    } else if (currentTrack && isPlayingAudio) {
      chipLabel.textContent = currentTrack.title.slice(0, 14);
    } else {
      chipLabel.textContent = 'Nhạc';
    }

    shuffleBtn.classList.toggle('is-active', state.shuffle);
    shuffleBtn.setAttribute('aria-pressed', String(state.shuffle));
    updateAmbientButtons();
  }

  function renderGenres() {
    genrePillsEl.innerHTML = '';
    const tabs = [{ id: 'all', name: 'Tất cả' }];

    for (const genre of manifest.genres) {
      tabs.push({ id: genre.id, name: genre.name });
    }
    if (!tabs.some((t) => t.id === 'yeu-thich')) {
      tabs.push({ id: 'yeu-thich', name: 'Nhạc yêu thích' });
    }

    if (!tabs.some((t) => t.id === state.genre)) {
      state.genre = 'all';
    }

    for (const tab of tabs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `genre-pill${state.genre === tab.id ? ' is-active' : ''}`;
      btn.textContent = tab.name;
      btn.addEventListener('click', () => {
        state.genre = tab.id;
        playQueueHistory.clear();
        saveState();
        renderGenres();
        renderTrackList();
      });
      genrePillsEl.appendChild(btn);
    }
  }

  function renderTrackList() {
    const tracks = getFilteredTracks();
    const favSet = getFavoritesSet();
    trackListEl.innerHTML = '';

    emptyHintEl.hidden = tracks.length > 0;
    if (tracks.length === 0) return;

    for (const track of tracks) {
      const li = document.createElement('li');
      li.className = `track-item${currentTrack?.id === track.id ? ' is-playing' : ''}`;

      const selectBtn = document.createElement('button');
      selectBtn.type = 'button';
      selectBtn.className = 'track-select-btn';
      selectBtn.textContent = `${track.title} · ${track.genreName}`;
      selectBtn.addEventListener('click', () => {
        playTrack(track);
      });

      const favBtn = document.createElement('button');
      favBtn.type = 'button';
      const isFav = favSet.has(track.id) || track.genreId === 'yeu-thich';
      favBtn.className = `fav-btn${isFav ? ' is-fav' : ''}`;
      favBtn.title = isFav ? 'Bỏ yêu thích' : 'Lưu vào Nhạc yêu thích';
      favBtn.textContent = isFav ? '♥' : '♡';
      favBtn.addEventListener('click', () => {
        const nextFavs = getFavoritesSet();
        if (nextFavs.has(track.id)) {
          nextFavs.delete(track.id);
        } else {
          nextFavs.add(track.id);
        }
        state.favorites = [...nextFavs];
        saveState();
        renderTrackList();
      });

      li.append(selectBtn, favBtn);
      trackListEl.appendChild(li);
    }
  }

  function playTrack(track) {
    if (!track) return;
    if (ambient.getMode()) {
      ambient.stop();
    }
    currentTrack = track;
    playQueueHistory.add(track.id);
    audio.src = encodePathSegments(track.src);
    trackTitleEl.textContent = track.title;
    trackMetaEl.textContent = `Chủ đề: ${track.genreName}`;
    audio.play().catch(() => {});
    renderTrackList();
    updateTransportUi();
  }

  function pickNextTrack(direction = 1) {
    const tracks = getFilteredTracks();
    if (tracks.length === 0) return null;

    if (state.shuffle) {
      let pool = tracks.filter((t) => !playQueueHistory.has(t.id));
      if (pool.length === 0) {
        playQueueHistory.clear();
        pool = tracks.length > 1 ? tracks.filter((t) => t.id !== currentTrack?.id) : tracks;
      }
      return pool[Math.floor(Math.random() * pool.length)];
    }

    const idx = tracks.findIndex((t) => t.id === currentTrack?.id);
    if (idx === -1) return tracks[0];
    const nextIdx = (idx + direction + tracks.length) % tracks.length;
    return tracks[nextIdx];
  }

  playBtn?.addEventListener('click', () => {
    if (!currentTrack) {
      const first = pickNextTrack(1);
      if (first) playTrack(first);
      return;
    }
    if (audio.paused) {
      ambient.stop();
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
    updateTransportUi();
  });

  nextBtn?.addEventListener('click', () => {
    const next = pickNextTrack(1);
    if (next) playTrack(next);
  });

  prevBtn?.addEventListener('click', () => {
    const prev = pickNextTrack(-1);
    if (prev) playTrack(prev);
  });

  shuffleBtn?.addEventListener('click', () => {
    state.shuffle = !state.shuffle;
    saveState();
    updateTransportUi();
  });

  volumeBar?.addEventListener('input', () => {
    const vol = Number.parseFloat(volumeBar.value);
    state.volume = vol;
    audio.volume = vol;
    ambient.setVolume(vol);
    volumePctEl.textContent = `${Math.round(vol * 100)}%`;
    saveState();
  });

  seekBar?.addEventListener('input', () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = (Number.parseFloat(seekBar.value) / 100) * audio.duration;
    }
  });

  audio.addEventListener('timeupdate', () => {
    curTimeEl.textContent = formatTime(audio.currentTime);
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      durationEl.textContent = formatTime(audio.duration);
      seekBar.value = String((audio.currentTime / audio.duration) * 100);
    }
  });

  audio.addEventListener('ended', () => {
    const next = pickNextTrack(1);
    if (next) playTrack(next);
  });

  audio.addEventListener('play', updateTransportUi);
  audio.addEventListener('pause', updateTransportUi);

  for (const btn of [ambientRainBtn, ambientBrownBtn]) {
    btn?.addEventListener('click', () => {
      const mode = btn.dataset.ambient;
      if (ambient.getMode() === mode) {
        ambient.stop();
      } else {
        if (!audio.paused) audio.pause();
        ambient.start(mode, state.volume);
        trackTitleEl.textContent = mode === 'rain' ? 'Âm thanh: Mưa nhẹ' : 'Âm thanh: Nhiễu nâu';
        trackMetaEl.textContent = 'Web Audio 0 KB · Chạy liên tục khi chuyển bài';
      }
      updateTransportUi();
    });
  }

  // Smooth audio ducking when Pomodoro chime rings
  window.addEventListener('pomodoro:chime', () => {
    clearTimeout(duckTimeout);
    audio.volume = Math.max(0.06, state.volume * 0.2);
    ambient.setVolume(Math.max(0.06, state.volume * 0.2));
    duckTimeout = setTimeout(() => {
      audio.volume = state.volume;
      ambient.setVolume(state.volume);
    }, 2400);
  });

  renderGenres();
  renderTrackList();
  updateTransportUi();

  return {
    updateManifest(nextManifest) {
      manifest = nextManifest || { genres: [], tracks: [] };
      renderGenres();
      renderTrackList();
    },
  };
}
