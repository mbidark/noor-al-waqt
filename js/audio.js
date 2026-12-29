/* NOOR AL-WAQT V2 — Global HTTPS Audio Controller (Radio / Surah / Ayah + Mirrors) */
(function () {
  'use strict';

  const audio = new Audio();
  audio.preload = 'none';

  const state = {
    status: 'muted', // muted | connecting | playing | paused | error
    mode: 'radio', // radio | surah | ayah
    title: 'Quran Radio',
    subtitle: 'Stream 1 · Quran Mix Live',
    streamIndex: 0,
    surahNumber: null,
    surahName: '',
    ayahList: [],
    ayahIndex: 0,
    continuous: true,
    error: null,
    mirrorQueue: [],
    mirrorIdx: 0,
    currentTime: 0,
    duration: 0
  };

  let listeners = new Set();

  function emit() {
    const snap = { ...state };
    listeners.forEach((fn) => fn(snap));
    updateMediaSession();
  }

  function subscribe(fn) {
    listeners.add(fn);
    fn({ ...state });
    return () => listeners.delete(fn);
  }

  function toHttps(url) {
    return String(url || '').replace(/^http:\/\//i, 'https://');
  }

  function pad3(n) {
    return String(n).padStart(3, '0');
  }

  function surahMirrors(surahNumber) {
    const n = parseInt(surahNumber, 10);
    const nnn = pad3(n);
    return [
      `https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/${n}.mp3`,
      `https://cdn.mp3quran.net/audio/mishary-alafasy/r1/${nnn}.mp3`
    ];
  }

  function ayahMirrors(ayah, surahNumber) {
    const list = [];
    if (ayah && ayah.audioUrl) list.push(toHttps(ayah.audioUrl));
    if (ayah && ayah.globalNumber) {
      const g = `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${ayah.globalNumber}.mp3`;
      if (!list.includes(g)) list.push(g);
    }
    const sss = pad3(surahNumber);
    const aaa = pad3(ayah.numberInSurah);
    list.push(`https://everyayah.com/data/Alafasy_128kbps/${sss}${aaa}.mp3`);
    return list;
  }

  function tryCurrentMirror() {
    const url = state.mirrorQueue[state.mirrorIdx];
    if (!url) {
      state.status = 'error';
      state.error = 'Audio stream unavailable across all mirrors. Check your internet connection and tap retry.';
      emit();
      return;
    }
    state.status = 'connecting';
    state.error = null;
    emit();

    audio.src = url;
    audio.load();
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Autoplay blocked or stream failed
        if (state.mirrorIdx < state.mirrorQueue.length - 1) {
          state.mirrorIdx += 1;
          tryCurrentMirror();
        } else {
          state.status = 'paused';
          state.error = 'Tap Play to start audio (browser requires user gesture or mirror is offline).';
          emit();
        }
      });
    }
  }

  function playRadio(index = state.streamIndex) {
    const streams = window.NOOR_DATA.RADIO_STREAMS;
    const safeIdx = ((index % streams.length) + streams.length) % streams.length;
    state.mode = 'radio';
    state.streamIndex = safeIdx;
    state.title = 'Quran Radio';
    state.subtitle = streams[safeIdx].label;
    state.surahNumber = null;
    state.mirrorQueue = [
      streams[safeIdx].url,
      ...streams.filter((_, i) => i !== safeIdx).map((s) => s.url)
    ];
    state.mirrorIdx = 0;
    tryCurrentMirror();
  }

  function playSurah(surahNumber, surahName = '') {
    state.mode = 'surah';
    state.surahNumber = parseInt(surahNumber, 10);
    state.surahName = surahName || `Surah ${surahNumber}`;
    state.title = state.surahName;
    state.subtitle = 'Mishary Rashid Alafasy · Full Surah';
    state.mirrorQueue = surahMirrors(surahNumber);
    state.mirrorIdx = 0;
    tryCurrentMirror();
  }

  function playAyahList(surahNumber, surahName, ayahs, startIndex = 0) {
    if (!Array.isArray(ayahs) || !ayahs.length) return;
    state.mode = 'ayah';
    state.surahNumber = parseInt(surahNumber, 10);
    state.surahName = surahName || `Surah ${surahNumber}`;
    state.ayahList = ayahs;
    state.ayahIndex = Math.max(0, Math.min(ayahs.length - 1, startIndex));
    const current = state.ayahList[state.ayahIndex];
    state.title = state.surahName;
    state.subtitle = `Ayah ${current.numberInSurah} / ${ayahs.length} · Alafasy`;
    state.mirrorQueue = ayahMirrors(current, state.surahNumber);
    state.mirrorIdx = 0;
    tryCurrentMirror();
  }

  function togglePlayPause() {
    if (state.status === 'playing' || state.status === 'connecting') {
      audio.pause();
      state.status = 'paused';
      emit();
      return;
    }
    if (audio.src && state.status === 'paused') {
      state.status = 'connecting';
      emit();
      audio.play().catch(() => tryCurrentMirror());
      return;
    }
    if (state.mode === 'surah' && state.surahNumber) {
      playSurah(state.surahNumber, state.surahName);
    } else if (state.mode === 'ayah' && state.ayahList.length) {
      playAyahList(state.surahNumber, state.surahName, state.ayahList, state.ayahIndex);
    } else {
      playRadio(state.streamIndex);
    }
  }

  function stop() {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    state.status = 'muted';
    state.currentTime = 0;
    state.duration = 0;
    state.error = null;
    emit();
  }

  function next() {
    if (state.mode === 'radio') {
      playRadio(state.streamIndex + 1);
    } else if (state.mode === 'ayah' && state.ayahList.length) {
      if (state.ayahIndex < state.ayahList.length - 1) {
        playAyahList(state.surahNumber, state.surahName, state.ayahList, state.ayahIndex + 1);
      } else {
        stop();
      }
    } else if (state.mode === 'surah' && state.surahNumber) {
      const nextNum = state.surahNumber < 114 ? state.surahNumber + 1 : 1;
      playSurah(nextNum, `Surah ${nextNum}`);
    }
  }

  function prev() {
    if (state.mode === 'radio') {
      playRadio(state.streamIndex - 1);
    } else if (state.mode === 'ayah' && state.ayahList.length) {
      if (state.ayahIndex > 0) {
        playAyahList(state.surahNumber, state.surahName, state.ayahList, state.ayahIndex - 1);
      }
    } else if (state.mode === 'surah' && state.surahNumber) {
      const prevNum = state.surahNumber > 1 ? state.surahNumber - 1 : 114;
      playSurah(prevNum, `Surah ${prevNum}`);
    }
  }

  function seekPercent(pct) {
    if (!audio.duration || !isFinite(audio.duration)) return;
    audio.currentTime = (Math.max(0, Math.min(100, pct)) / 100) * audio.duration;
  }

  function setContinuous(val) {
    state.continuous = Boolean(val);
    emit();
  }

  audio.addEventListener('playing', () => {
    state.status = 'playing';
    state.error = null;
    emit();
  });

  audio.addEventListener('waiting', () => {
    if (state.status === 'playing') {
      state.status = 'connecting';
      emit();
    }
  });

  audio.addEventListener('pause', () => {
    if (state.status !== 'muted' && state.status !== 'error') {
      state.status = 'paused';
      emit();
    }
  });

  audio.addEventListener('timeupdate', () => {
    state.currentTime = audio.currentTime || 0;
    state.duration = isFinite(audio.duration) ? audio.duration : 0;
    listeners.forEach((fn) => fn({ ...state }));
  });

  audio.addEventListener('ended', () => {
    if (state.continuous && state.mode === 'ayah' && state.ayahIndex < state.ayahList.length - 1) {
      playAyahList(state.surahNumber, state.surahName, state.ayahList, state.ayahIndex + 1);
    } else if (state.continuous && state.mode === 'surah' && state.surahNumber && state.surahNumber < 114) {
      playSurah(state.surahNumber + 1, `Surah ${state.surahNumber + 1}`);
    } else {
      state.status = 'muted';
      emit();
    }
  });

  audio.addEventListener('error', () => {
    if (state.status === 'muted') return;
    if (state.mirrorIdx < state.mirrorQueue.length - 1) {
      state.mirrorIdx += 1;
      tryCurrentMirror();
    } else {
      state.status = 'error';
      state.error = 'Could not play audio from mirrors. Check connection and retry.';
      emit();
    }
  });

  function updateMediaSession() {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: state.title,
        artist: state.subtitle,
        album: 'NOOR AL-WAQT',
        artwork: [{ src: './icons/icon-192.png', sizes: '192x192', type: 'image/png' }]
      });
      navigator.mediaSession.setActionHandler('play', () => togglePlayPause());
      navigator.mediaSession.setActionHandler('pause', () => togglePlayPause());
      navigator.mediaSession.setActionHandler('previoustrack', () => prev());
      navigator.mediaSession.setActionHandler('nexttrack', () => next());
      navigator.mediaSession.setActionHandler('stop', () => stop());
    } catch (_) {}
  }

  window.NOOR_AUDIO = {
    subscribe,
    getState: () => ({ ...state }),
    playRadio,
    playSurah,
    playAyahList,
    togglePlayPause,
    stop,
    next,
    prev,
    seekPercent,
    setContinuous
  };
})();
