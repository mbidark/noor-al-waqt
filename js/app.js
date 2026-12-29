/* NOOR AL-WAQT V2 — Main PWA Application Controller */
(function () {
  'use strict';

  const DATA = window.NOOR_DATA;
  const PRAYER = window.NOOR_PRAYER;
  const AUDIO = window.NOOR_AUDIO;
  const EXPORT = window.NOOR_EXPORT;

  const SETTINGS_KEY = 'noor_settings_v2';
  const ONBOARD_KEY = 'noor_onboarded_v2';
  const BOOKMARKS_KEY = 'noor_bookmarks_v2';
  const LAST_READ_KEY = 'noor_last_read_v2';
  const SURAH_LIST_KEY = 'noor_surah_list_v2';
  const SURAH_CACHE_PREFIX = 'noor_surah_v2_';
  const NOTIF_DEDUPE_KEY = 'noor_notif_sent_v2';

  const RING_CIRCUMFERENCE = 2 * Math.PI * 94; // 590.62

  const defaultSettings = {
    city: 'Dhaka',
    calculationMethod: 1,
    asrSchool: 1,
    themeMode: 'obsidian',
    aodLayout: 'sanctuary',
    language: 'en',
    calendarMode: 'hijri',
    bdAdjustment: true,
    arabicFontSize: 26,
    exportQrUrl: DATA.DEFAULT_EXPORT_QR_URL,
    notifications: {
      enabled: false,
      fajr: true,
      dhuhr: true,
      asr: true,
      maghrib: true,
      isha: true,
      sehriReminder: true,
      iftarReminder: true
    }
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const savedSettings = loadJson(SETTINGS_KEY, {});
  const appState = {
    activeTab: 'home',
    settings: {
      ...defaultSettings,
      ...savedSettings,
      notifications: { ...defaultSettings.notifications, ...(savedSettings.notifications || {}) }
    },
    viewYear: new Date().getFullYear(),
    viewMonth: new Date().getMonth() + 1,
    todayMonthDays: [],
    days: [],
    todayDay: null,
    selectedIso: null,
    isOffline: false,
    hasIfb: false,
    ifbJson: null,
    quoteIdx: Math.floor(new Date().getDate()) % DATA.QUOTES.length,
    ayatIdx: Math.floor(new Date().getDate()) % DATA.QURANIC_AYATS.length,
    surahList: [],
    pronMap: null,
    pronLoaded: false,
    bookmarkOnly: false,
    bookmarks: new Set(loadJson(BOOKMARKS_KEY, [])),
    lastRead: loadJson(LAST_READ_KEY, { surah: 1, ayah: 1 }),
    activeSurahDetail: null,
    salahSubTab: 'steps',
    exportTheme: 'dark',
    aodOpen: false,
    wakeLock: null,
    deferredPrompt: null,
    qiblaLive: false,
    currentBearing: 277.6,
    onboardCity: 'Dhaka'
  };

  let toastTimer = null;
  let clockTimer = null;
  let shiftTimer = null;

  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2800);
  }

  function persistSettings() {
    saveJson(SETTINGS_KEY, appState.settings);
  }

  function applyThemeAndFont() {
    document.documentElement.setAttribute('data-theme', appState.settings.themeMode);
    document.documentElement.style.setProperty('--arabic-size', `${appState.settings.arabicFontSize}px`);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', appState.settings.themeMode === 'amoled' ? '#000000' : '#060706');
    }
    const lang = appState.settings.language;
    $('heroGreeting').textContent = lang === 'bn' ? 'আসসালামু আলাইকুম' : 'ASSALAMU ALAIKUM';
    $('prayersCardTitle').textContent = lang === 'bn' ? 'নামাজের সময়সূচি' : 'Prayer Times';
    $('quoteCardLabel').textContent = lang === 'bn' ? 'দৈনিক ভাবনা' : 'DAILY REFLECTION';
    $('ayatCardLabel').textContent = lang === 'bn' ? 'কুরআনের আয়াত' : 'QURANIC AYAT';
  }

  // ==================== NAVIGATION ====================
  function switchTab(tab) {
    appState.activeTab = tab;
    document.querySelectorAll('.tab-panel').forEach((p) => {
      p.classList.toggle('is-active', p.id === `tab-${tab}`);
    });
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-tab') === tab);
    });
    if (tab === 'quran' && !appState.surahList.length) {
      loadSurahIndex();
    }
    if (tab === 'salah') {
      renderSalahTab(appState.salahSubTab);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ==================== PRAYER DATA & HOME RENDER ====================
  function getTodayIso() {
    const now = new Date();
    return `${now.getFullYear()}-${PRAYER.pad2(now.getMonth() + 1)}-${PRAYER.pad2(now.getDate())}`;
  }

  function getActiveDay() {
    if (appState.selectedIso) {
      const found = appState.days.find((d) => d.isoDate === appState.selectedIso);
      if (found) return found;
    }
    return appState.todayDay || appState.days[0] || null;
  }

  async function loadMonth(year, month, forceRefresh = false) {
    const s = appState.settings;
    $('headerCityLabel').textContent = s.city;
    $('calMonthTitle').textContent = 'Loading…';

    try {
      const res = await PRAYER.fetchMonthCalendar(
        s.city,
        year,
        month,
        s.calculationMethod,
        s.asrSchool,
        forceRefresh
      );
      appState.viewYear = year;
      appState.viewMonth = month;
      appState.days = res.days;
      appState.hasIfb = res.hasIfb;
      appState.isOffline = res.isOffline;
      appState.ifbJson = res.ifbJson;

      const todayIso = getTodayIso();
      const todayHit = res.days.find((d) => d.isoDate === todayIso);
      if (todayHit) {
        appState.todayDay = todayHit;
        appState.todayMonthDays = res.days;
      } else if (!appState.todayDay) {
        // Also fetch current real month once so Hero always knows Today
        const now = new Date();
        if (now.getFullYear() !== year || now.getMonth() + 1 !== month) {
          PRAYER.fetchMonthCalendar(s.city, now.getFullYear(), now.getMonth() + 1, s.calculationMethod, s.asrSchool, false)
            .then((cur) => {
              appState.todayMonthDays = cur.days;
              appState.todayDay = cur.days.find((d) => d.isoDate === todayIso) || cur.days[0];
              renderHome();
            })
            .catch(() => {});
        }
      }

      const bearing = PRAYER.calculateQibla(res.district.latitude, res.district.longitude);
      appState.currentBearing = bearing;
      $('offlineBanner').hidden = !res.isOffline;
      renderHome();
      renderCalendar();
    } catch (err) {
      $('offlineBanner').hidden = false;
      $('offlineBannerText').textContent = 'Could not load prayer times. Check your internet connection.';
      $('calMonthTitle').textContent = `${year}-${PRAYER.pad2(month)}`;
      showToast('Failed to load prayer times');
    }
  }

  function renderHome() {
    const s = appState.settings;
    const district = DATA.findDistrict(s.city);
    const day = getActiveDay();
    const todayIso = getTodayIso();
    const isViewingToday = !day || day.isoDate === todayIso;

    $('headerCityLabel').textContent = district.name;
    $('sourceStatusBadge').textContent = appState.hasIfb ? 'IFB Verified 2027' : 'Aladhan Math';
    $('prayersCardSub').textContent =
      s.language === 'bn'
        ? `${district.banglaName} · ${day ? day.readableDate : ''}`
        : `Daily schedule for ${district.name} (${district.banglaName})`;

    const sourcePill = $('prayerSourcePill');
    sourcePill.textContent = day ? day.timings.sourceLabel : 'Aladhan Math';
    sourcePill.classList.toggle('is-fallback', !String(day?.timings?.sourceLabel || '').includes('IFB'));

    $('returnTodayBtn').hidden = isViewingToday;

    // Qibla
    const bearingStr = `${appState.currentBearing.toFixed(1)}°`;
    $('heroQiblaDeg').textContent = bearingStr;
    $('qiblaBearingBig').textContent = bearingStr;
    $('qiblaSub').textContent = `From ${district.name} · ${PRAYER.cardinalDirection(appState.currentBearing)}`;
    if (!appState.qiblaLive) {
      $('qiblaNeedleWrap').style.transform = `rotate(${appState.currentBearing}deg)`;
    }

    if (day) {
      $('heroGregDate').textContent = `${day.weekdayName}, ${day.gregorianDay} ${day.gregorianMonthName} ${day.gregorianYear}`;
      $('heroHijriDate').textContent = `${day.hijriDay} ${day.hijriMonthName} ${day.hijriYear} AH`;

      // Ramadan display-only card
      const ramadanInfo = PRAYER.getRamadanDisplayInfo(day, appState.days, s.bdAdjustment);
      const rCard = $('ramadanCard');
      if (ramadanInfo) {
        rCard.hidden = false;
        $('ramadanRojaLabel').textContent = ramadanInfo.rojaLabel;
        $('ramadanOffsetBadge').textContent = ramadanInfo.offsetLabel;
        $('ramadanSehriTime').textContent = PRAYER.format12h(ramadanInfo.sehriEnd);
        $('ramadanIftarTime').textContent = PRAYER.format12h(ramadanInfo.iftar);
      } else {
        rCard.hidden = true;
      }

      renderPrayerGrid(day);
    }

    renderInspiration();
    updateLiveClock();
  }

  function renderPrayerGrid(day) {
    const snap = PRAYER.getNextPrayerSnapshot(appState.todayDay || day, new Date());
    const grid = $('prayerGrid');
    grid.innerHTML = DATA.PRAYER_KEYS.map((pk) => {
      const timeStr = PRAYER.format12h(day.timings[pk.key]);
      const isNext = snap && snap.nextKey === pk.key && (!appState.selectedIso || appState.selectedIso === getTodayIso());
      const isActive = snap && snap.activeKey === pk.key && (!appState.selectedIso || appState.selectedIso === getTodayIso());
      const tag = isNext ? 'NEXT' : isActive ? 'ACTIVE' : '';
      return `
        <div class="prayer-tile ${isNext ? 'is-next' : ''} ${isActive ? 'is-active' : ''}">
          <div class="pt-top">
            <span class="pt-name">${esc(pk.name)}</span>
            <span class="pt-bn">${esc(pk.bn)}</span>
          </div>
          <div class="pt-time mono">${esc(timeStr)}</div>
          <div class="pt-tag">${esc(tag || '\u00a0')}</div>
        </div>`;
    }).join('');
  }

  function renderInspiration() {
    const q = DATA.QUOTES[appState.quoteIdx % DATA.QUOTES.length];
    $('quoteArabic').textContent = q.arabic;
    $('quoteBangla').textContent = q.bangla;
    const a = DATA.QURANIC_AYATS[appState.ayatIdx % DATA.QURANIC_AYATS.length];
    $('ayatSurahRef').textContent = a.surah;
    $('ayatArabic').textContent = a.arabic;
    $('ayatPronounce').textContent = a.pronounce;
    $('ayatMeaning').textContent = a.meaning;
  }

  function renderCalendar() {
    const days = appState.days;
    if (!days.length) {
      $('calendarHead').innerHTML = '';
      $('calendarBody').innerHTML = '<tr><td colspan="8" class="loading-box">No prayer times loaded.</td></tr>';
      return;
    }

    const mode = appState.settings.calendarMode;
    const first = days[0];
    const last = days[days.length - 1];
    const hasSehri = PRAYER.hasRamadanRows(days);
    $('calSehriLegend').hidden = !hasSehri;

    if (mode === 'hijri') {
      const hTitle =
        first.hijriMonthName === last.hijriMonthName
          ? `${first.hijriMonthName} ${first.hijriYear} AH`
          : `${first.hijriMonthName} – ${last.hijriMonthName} ${last.hijriYear} AH`;
      $('calMonthTitle').textContent = hTitle;
      $('calSubtitle').textContent = `${first.gregorianMonthName} ${first.gregorianYear} · ${days.length} days · Original Hijri calendar`;
    } else {
      $('calMonthTitle').textContent = `${first.gregorianMonthName} ${first.gregorianYear}`;
      $('calSubtitle').textContent = `${first.hijriMonthName} ${first.hijriYear} AH · ${days.length} days · Full month schedule`;
    }

    document.querySelectorAll('[data-calmode]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-calmode') === mode);
    });

    const headCols = hasSehri
      ? ['Date', 'Hijri', 'Day', 'Sehri', 'Fajr', 'Dhuhr', 'Asr', 'Iftar/Mag', 'Isha']
      : ['Date', 'Hijri', 'Day', 'Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

    $('calendarHead').innerHTML = `<tr>${headCols
      .map((c) => {
        const cls = c === 'Sehri' ? 'class="jade-text"' : c.startsWith('Iftar') || c === 'Maghrib' ? 'class="gold-text"' : '';
        return `<th ${cls}>${esc(c)}</th>`;
      })
      .join('')}</tr>`;

    const todayIso = getTodayIso();
    const fmt = PRAYER.format12h;

    $('calendarBody').innerHTML = days
      .map((d) => {
        const isToday = d.isoDate === todayIso;
        const isSel = appState.selectedIso === d.isoDate;
        const isFri = d.weekdayIndex === 5;
        const isSunnah = d.weekdayIndex === 1 || d.weekdayIndex === 4;
        const trClass = [
          isToday ? 'is-today' : '',
          isSel ? 'is-selected' : '',
          isFri ? 'is-friday' : '',
          isSunnah ? 'is-sunnah' : ''
        ]
          .filter(Boolean)
          .join(' ');

        const gregCell = `${d.gregorianDay} ${d.gregorianMonthName.slice(0, 3)}`;
        const hijriCell = `${d.hijriDay} ${d.hijriMonthName.slice(0, 8)}`;
        const dayCell = isFri ? 'FRI ★' : d.weekdayName.slice(0, 3);

        const sehriTd = hasSehri
          ? `<td class="jade-text"><strong>${esc(fmt(d.timings.sehriEnd || d.timings.fajr))}</strong></td>`
          : '';

        return `
          <tr class="${trClass}" data-iso="${esc(d.isoDate)}">
            <td class="cell-text"><strong>${esc(gregCell)}</strong></td>
            <td class="cell-text hijri-inline">${esc(hijriCell)}</td>
            <td class="${isFri ? 'jade-text' : ''}">${esc(dayCell)}</td>
            ${sehriTd}
            <td>${esc(fmt(d.timings.fajr))}</td>
            <td>${esc(fmt(d.timings.dhuhr))}</td>
            <td>${esc(fmt(d.timings.asr))}</td>
            <td class="gold-text"><strong>${esc(fmt(d.timings.iftarTime || d.timings.maghrib))}</strong></td>
            <td>${esc(fmt(d.timings.isha))}</td>
          </tr>`;
      })
      .join('');

    $('calendarBody').querySelectorAll('tr[data-iso]').forEach((row) => {
      row.addEventListener('click', () => {
        const iso = row.getAttribute('data-iso');
        appState.selectedIso = iso === todayIso ? null : iso;
        renderHome();
        renderCalendar();
        $('mainScroll')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  // ==================== LIVE CLOCK, NOTIFICATIONS & AOD ====================
  function updateLiveClock() {
    const now = new Date();
    const h = now.getHours();
    const m = now.getMinutes();
    const s = now.getSeconds();
    const hhmm = `${PRAYER.pad2(h)}:${PRAYER.pad2(m)}`;
    const clock12 = `${h % 12 || 12}:${PRAYER.pad2(m)}:${PRAYER.pad2(s)} ${h >= 12 ? 'PM' : 'AM'}`;

    $('heroLiveClock').textContent = clock12;

    const refDay = appState.todayDay || getActiveDay();
    if (refDay) {
      const snap = PRAYER.getNextPrayerSnapshot(refDay, now);
      if (snap) {
        $('heroNextName').textContent = snap.nextName;
        $('heroCountdown').textContent = PRAYER.formatDuration(snap.remainingMs);
        $('heroNextTime').textContent = snap.nextDisplayTime;
        $('heroActivePrayerName').textContent = snap.activeName;
        const offset = RING_CIRCUMFERENCE * (1 - snap.progress);
        $('heroProgressCircle').style.strokeDashoffset = String(offset);

        // Update AOD overlay if open
        if (appState.aodOpen) {
          const clockBig = `${PRAYER.pad2(h % 12 || 12)}:${PRAYER.pad2(m)}`;
          const secStr = `${PRAYER.pad2(s)} ${h >= 12 ? 'PM' : 'AM'}`;
          $('aodSancClock').textContent = clockBig;
          $('aodSancSec').textContent = secStr;
          $('aodSancDate').textContent = `${refDay.gregorianDay} ${refDay.gregorianMonthName} · ${refDay.hijriDay} ${refDay.hijriMonthName}`;
          $('aodSancNextVal').textContent = `${snap.nextName} · ${PRAYER.formatDuration(snap.remainingMs)}`;
          $('aodSancProgress').style.width = `${Math.round(snap.progress * 100)}%`;
          $('aodSancQuote').textContent = DATA.QUOTES[appState.quoteIdx % DATA.QUOTES.length].bangla;

          $('aodMinClock').textContent = clockBig;
          $('aodMinMeta').textContent = `${snap.nextName} in ${PRAYER.formatDuration(snap.remainingMs)} · ${appState.settings.city}`;

          $('aodHorCity').textContent = `${appState.settings.city.toUpperCase()} · ${h >= 12 ? 'PM' : 'AM'}`;
          $('aodHorClock').textContent = clockBig;
          $('aodHorDate').textContent = `${refDay.weekdayName}, ${refDay.gregorianDay} ${refDay.gregorianMonthName} · ${refDay.hijriDay} ${refDay.hijriMonthName}`;
          $('aodHorNext').textContent = `Next: ${snap.nextName} in ${PRAYER.formatDuration(snap.remainingMs)}`;
          $('aodHorTimeline').innerHTML = DATA.PRAYER_KEYS.map((pk) => {
            const isN = pk.key === snap.nextKey;
            return `<div class="aod-tl-row ${isN ? 'is-next' : ''}"><span>${esc(pk.name)}</span><span class="mono">${esc(PRAYER.format12h(refDay.timings[pk.key]))}</span></div>`;
          }).join('');
        }
      }

      // Check notifications when tab/PWA is active
      checkPrayerNotifications(refDay, hhmm);
    }
  }

  function checkPrayerNotifications(day, hhmm) {
    const ns = appState.settings.notifications;
    if (!ns.enabled || !('Notification' in window) || Notification.permission !== 'granted') return;
    const sent = loadJson(NOTIF_DEDUPE_KEY, {});
    const todayKey = day.isoDate;

    const checks = [
      { flag: ns.fajr, id: 'fajr', time: day.timings.fajr, title: 'Fajr Prayer Time', body: `It is time for Fajr in ${appState.settings.city}.` },
      { flag: ns.dhuhr, id: 'dhuhr', time: day.timings.dhuhr, title: 'Dhuhr Prayer Time', body: `It is time for Dhuhr in ${appState.settings.city}.` },
      { flag: ns.asr, id: 'asr', time: day.timings.asr, title: 'Asr Prayer Time', body: `It is time for Asr in ${appState.settings.city}.` },
      { flag: ns.maghrib, id: 'maghrib', time: day.timings.maghrib, title: 'Maghrib Prayer Time', body: `It is time for Maghrib / Iftar in ${appState.settings.city}.` },
      { flag: ns.isha, id: 'isha', time: day.timings.isha, title: 'Isha Prayer Time', body: `It is time for Isha in ${appState.settings.city}.` }
    ];

    if (ns.sehriReminder && day.timings.sehriEnd) {
      checks.push({ flag: true, id: 'sehri', time: day.timings.sehriEnd, title: 'Sehri Ended', body: `Sehri time has ended in ${appState.settings.city}.` });
    }

    checks.forEach((c) => {
      if (!c.flag || c.time !== hhmm) return;
      const dedupeKey = `${todayKey}_${c.id}_${hhmm}`;
      if (sent[dedupeKey]) return;
      sent[dedupeKey] = true;
      saveJson(NOTIF_DEDUPE_KEY, sent);
      triggerNotification(c.title, c.body);
    });
  }

  function triggerNotification(title, body) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready
        .then((reg) => reg.showNotification(title, { body, icon: './icons/icon-192.png', badge: './icons/favicon-64.png' }))
        .catch(() => new Notification(title, { body, icon: './icons/icon-192.png' }));
    } else {
      try {
        new Notification(title, { body, icon: './icons/icon-192.png' });
      } catch (_) {}
    }
  }

  // ==================== QIBLA SENSOR ====================
  function enableQiblaSensor() {
    const startListening = () => {
      window.addEventListener('deviceorientationabsolute', onOrientation, true);
      window.addEventListener('deviceorientation', onOrientation, true);
      appState.qiblaLive = true;
      $('qiblaSensorBtn').textContent = 'Live Compass Active';
      showToast('Compass sensor enabled. Rotate phone horizontally.');
    };

    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission()
        .then((perm) => {
          if (perm === 'granted') startListening();
          else showToast('Compass permission denied.');
        })
        .catch(() => showToast('Compass unavailable on this device.'));
    } else if ('DeviceOrientationEvent' in window) {
      startListening();
    } else {
      showToast('Compass sensor not supported on this browser.');
    }
  }

  function onOrientation(e) {
    let heading = null;
    if (typeof e.webkitCompassHeading === 'number') {
      heading = e.webkitCompassHeading;
    } else if (e.alpha !== null) {
      heading = 360 - e.alpha;
    }
    if (heading === null) return;
    const rel = appState.currentBearing - heading;
    $('qiblaNeedleWrap').style.transform = `rotate(${rel}deg)`;
  }

  // ==================== QURAN TAB ====================
  async function loadPronunciations() {
    if (appState.pronLoaded) return;
    try {
      const res = await fetch('./data/quran_pronunciation_bn.json');
      if (!res.ok) throw new Error('Missing pronunciation JSON');
      const json = await res.json();
      appState.pronMap = json;
      appState.pronLoaded = true;
      const count = Object.keys(json).length;
      $('quranPronStatus').textContent = `${count.toLocaleString()} Bengali pronunciations ready offline.`;
    } catch (_) {
      $('quranPronStatus').textContent = 'Bengali pronunciation unavailable offline right now.';
    }
  }

  function getPronunciation(surahNum, ayahNum) {
    const map = appState.pronMap;
    if (!map) return '';
    return map[`${surahNum}:${ayahNum}`] || '';
  }

  async function loadSurahIndex() {
    loadPronunciations();
    const cached = loadJson(SURAH_LIST_KEY, null);
    if (Array.isArray(cached) && cached.length === 114) {
      appState.surahList = cached;
      renderSurahList();
      return;
    }
    try {
      const res = await fetch('https://api.alquran.cloud/v1/surah');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.code === 200 && Array.isArray(json.data)) {
        appState.surahList = json.data;
        saveJson(SURAH_LIST_KEY, json.data);
        renderSurahList();
      }
    } catch (_) {
      $('surahListGrid').innerHTML = '<div class="loading-box">Could not load Surah list. Please check your internet connection.</div>';
    }
  }

  function renderSurahList() {
    $('bookmarkCount').textContent = String(appState.bookmarks.size);
    $('resumeSurahBtn').textContent = `Resume Surah ${appState.lastRead.surah}`;
    const q = ($('surahSearchInput').value || '').trim().toLowerCase();

    const filtered = appState.surahList.filter((s) => {
      if (appState.bookmarkOnly && !appState.bookmarks.has(s.number)) return false;
      if (!q) return true;
      return (
        String(s.number).includes(q) ||
        s.englishName.toLowerCase().includes(q) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        s.name.includes(q)
      );
    });

    if (!filtered.length) {
      $('surahListGrid').innerHTML = '<div class="loading-box">No matching Surahs found.</div>';
      return;
    }

    $('surahListGrid').innerHTML = filtered
      .map(
        (s) => `
      <button class="surah-card" type="button" data-surah="${s.number}">
        <span class="surah-num-badge">${s.number}</span>
        <div class="surah-card-mid">
          <div class="surah-card-en">${esc(s.englishName)} ${appState.bookmarks.has(s.number) ? '★' : ''}</div>
          <div class="surah-card-meta">${esc(s.englishNameTranslation)} · ${esc(s.revelationType)} · ${s.numberOfAyahs} Ayahs</div>
        </div>
        <span class="surah-card-ar" lang="ar" dir="rtl">${esc(s.name)}</span>
      </button>`
      )
      .join('');

    $('surahListGrid').querySelectorAll('[data-surah]').forEach((btn) => {
      btn.addEventListener('click', () => openSurah(parseInt(btn.getAttribute('data-surah'), 10)));
    });
  }

  async function openSurah(number) {
    $('quranIndexView').hidden = true;
    $('quranReaderView').hidden = false;
    $('ayahListContainer').innerHTML = '<div class="loading-box">Loading Surah with Bengali pronunciation…</div>';
    $('readerBismillah').hidden = number === 1 || number === 9;

    await loadPronunciations();

    const cacheKey = `${SURAH_CACHE_PREFIX}${number}`;
    let detail = loadJson(cacheKey, null);

    if (!detail) {
      try {
        const res = await fetch(`https://api.alquran.cloud/v1/surah/${number}/editions/quran-uthmani,bn.bengali,ar.alafasy`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (json.code === 200 && Array.isArray(json.data) && json.data.length >= 3) {
          const arEd = json.data[0];
          const bnEd = json.data[1];
          const auEd = json.data[2];
          detail = {
            number: arEd.number,
            englishName: arEd.englishName,
            englishNameTranslation: arEd.englishNameTranslation,
            arabicName: arEd.name,
            revelationType: arEd.revelationType,
            ayahs: arEd.ayahs.map((a, i) => ({
              numberInSurah: a.numberInSurah,
              globalNumber: a.number,
              arabic: a.text,
              banglaTranslation: bnEd.ayahs[i]?.text || '',
              audioUrl: String(auEd.ayahs[i]?.audio || '').replace(/^http:\/\//i, 'https://')
            }))
          };
          saveJson(cacheKey, detail);
        }
      } catch (_) {
        $('ayahListContainer').innerHTML = '<div class="loading-box">Could not load Surah offline. Connect once to cache it.</div>';
        return;
      }
    }

    appState.activeSurahDetail = detail;
    appState.lastRead = { surah: number, ayah: 1 };
    saveJson(LAST_READ_KEY, appState.lastRead);

    $('readerSurahEn').textContent = `${detail.number}. ${detail.englishName}`;
    $('readerSurahMeta').textContent = `${detail.englishNameTranslation} · ${detail.revelationType} · ${detail.ayahs.length} Ayahs`;
    $('readerSurahAr').textContent = detail.arabicName;
    $('readerBookmarkBtn').textContent = appState.bookmarks.has(number) ? '★' : '☆';

    renderReaderAyahs();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderReaderAyahs() {
    const detail = appState.activeSurahDetail;
    if (!detail) return;
    const audioSt = AUDIO.getState();

    $('ayahListContainer').innerHTML = detail.ayahs
      .map((a, idx) => {
        const pron = getPronunciation(detail.number, a.numberInSurah);
        const isPlayingThis =
          audioSt.mode === 'ayah' &&
          audioSt.surahNumber === detail.number &&
          audioSt.ayahIndex === idx &&
          (audioSt.status === 'playing' || audioSt.status === 'connecting');
        return `
        <article class="ayah-card ${isPlayingThis ? 'is-playing' : ''}" id="ayah-${a.numberInSurah}">
          <div class="ayah-head">
            <span class="ayah-num-pill">${detail.number}:${a.numberInSurah}</span>
            <button class="btn-outline btn-sm" type="button" data-playayah="${idx}">
              ${isPlayingThis ? '⏸ Playing' : '▶ Play Ayah'}
            </button>
          </div>
          <div class="ayah-arabic-body" dir="rtl" lang="ar">${esc(a.arabic)}</div>
          ${pron ? `<div class="ayah-bn-pron">${esc(pron)}</div>` : ''}
          <div class="ayah-bn-trans">${esc(a.banglaTranslation)}</div>
        </article>`;
      })
      .join('');

    $('ayahListContainer').querySelectorAll('[data-playayah]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-playayah'), 10);
        AUDIO.playAyahList(detail.number, detail.englishName, detail.ayahs, idx);
        openAudioDrawer();
      });
    });
  }

  // ==================== SALAH GUIDE TAB ====================
  function rulingBadge(label, value) {
    const cls = value === 'FARD' ? 'ruling-fard' : value === 'WAJIB' ? 'ruling-wajib' : 'ruling-sunnah';
    return `<span class="ruling-pill ${cls}">${esc(label)}: ${esc(value)}</span>`;
  }

  function renderSalahTab(sub) {
    appState.salahSubTab = sub;
    document.querySelectorAll('[data-salah]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-salah') === sub);
    });

    const box = $('salahContentArea');
    if (sub === 'steps') {
      box.innerHTML = DATA.STEPS_17.map(
        (st) => `
        <article class="salah-item-card">
          <div class="salah-item-head">
            <div>
              <div class="eyebrow">${esc(st.titleEn)}</div>
              <h3 class="card-title bn-text">${esc(st.titleBn)}</h3>
            </div>
            <span class="step-badge">${st.step}</span>
          </div>
          <div class="ruling-row">${rulingBadge('Hanafi', st.hanafi)}${rulingBadge("Shafi'i", st.shafi)}</div>
          <div class="arabic-text quote-arabic" dir="rtl" lang="ar">${esc(st.arabic).replace(/\n/g, '<br/>')}</div>
          <div class="bn-pronounce">${esc(st.pron)}</div>
          <div class="bn-text">${esc(st.meaning)}</div>
          <div class="salah-note">${esc(st.note)}</div>
        </article>`
      ).join('');
    } else if (sub === 'prep') {
      box.innerHTML = DATA.PREPARATIONS.map(
        (pr) => `
        <article class="salah-item-card">
          <div class="salah-item-head">
            <div>
              <div class="eyebrow">${esc(pr.titleEn)}</div>
              <h3 class="card-title bn-text">${esc(pr.titleBn)}</h3>
            </div>
            <span class="step-badge">${pr.order}</span>
          </div>
          <p class="card-sub bn-text">${esc(pr.summaryBn)}</p>
          <ul class="salah-bullet-list">${pr.detailsBn.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
        </article>`
      ).join('');
    } else if (sub === 'seq') {
      box.innerHTML = DATA.PRAYER_SEQUENCES.map(
        (seq) => `
        <article class="salah-item-card">
          <div class="eyebrow">${esc(seq.titleEn)}</div>
          <h3 class="card-title bn-text">${esc(seq.titleBn)}</h3>
          <p class="card-sub bn-text">${esc(seq.overviewBn)} · ${esc(seq.recitationStyleBn)}</p>
          <ul class="salah-bullet-list">
            ${seq.rows.map((r) => `<li><strong>${esc(r[0])}:</strong> ফরজ: ${esc(r[1])} | সুন্নাত/বিতর: ${esc(r[2])}</li>`).join('')}
          </ul>
          <div class="salah-note">${esc(seq.note)}</div>
        </article>`
      ).join('');
    } else if (sub === 'recite') {
      box.innerHTML = DATA.RECITATIONS.map(
        (r) => `
        <article class="salah-item-card">
          <div class="salah-item-head">
            <div>
              <div class="eyebrow">${esc(r.category)} · ${esc(r.titleEn)}</div>
              <h3 class="card-title bn-text">${esc(r.titleBn)}</h3>
            </div>
          </div>
          <div class="ruling-row">${rulingBadge('Hanafi', r.hanafi)}${rulingBadge("Shafi'i", r.shafi)}</div>
          <div class="arabic-text quote-arabic" dir="rtl" lang="ar">${esc(r.arabic)}</div>
          <div class="bn-pronounce">${esc(r.pronunciationBn)}</div>
          <div class="bn-text">${esc(r.meaningBn)}</div>
          <div class="salah-note">${esc(r.whenWhereBn)} — ${esc(r.note)}</div>
        </article>`
      ).join('');
    } else if (sub === 'rakat') {
      box.innerHTML = DATA.RAKAT_DETAILS.map(
        (rk) => `
        <article class="salah-item-card">
          <div class="salah-item-head">
            <div>
              <div class="eyebrow">${esc(rk.titleEn)}</div>
              <h3 class="card-title bn-text">${esc(rk.titleBn)} — ${esc(rk.totalSummaryBn)}</h3>
            </div>
          </div>
          <p class="card-sub">${esc(rk.compactBreakdown)}</p>
          <div class="ruling-row">${rk.segments.map((sg) => `<span class="ruling-pill ruling-sunnah bn-text">${esc(sg)}</span>`).join('')}</div>
          <div class="salah-note">${esc(rk.schoolNoteBn)}</div>
        </article>`
      ).join('');
    } else {
      box.innerHTML = DATA.IMPORTANT_ISLAMIC_DATES.map(
        (ev) => `
        <article class="salah-item-card">
          <div class="eyebrow">${esc(ev.day)} ${esc(ev.month)}</div>
          <h3 class="card-title">${esc(ev.titleEn)}</h3>
          <p class="bn-text" style="margin:0;color:var(--gold-bright)">${esc(ev.titleBn)}</p>
        </article>`
      ).join('');
    }
  }

  // ==================== AUDIO DRAWER ====================
  function openAudioDrawer() {
    $('audioDrawer').hidden = false;
    $('audioDrawerBackdrop').hidden = false;
  }

  function closeAudioDrawer() {
    $('audioDrawer').hidden = true;
    $('audioDrawerBackdrop').hidden = true;
  }

  function formatSec(sec) {
    if (!isFinite(sec) || sec <= 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${PRAYER.pad2(s)}`;
  }

  function renderAudioUI(st) {
    $('audioEdgePill').classList.toggle('is-playing', st.status === 'playing' || st.status === 'connecting');
    $('audioModeLabel').textContent =
      st.mode === 'radio' ? 'QURAN RADIO' : st.mode === 'surah' ? 'FULL SURAH' : 'AYAH RECITATION';
    $('audioTitle').textContent = st.title;
    $('audioSubtitle').textContent = st.subtitle;

    const statusMap = {
      muted: 'Tap play to start audio',
      connecting: 'Connecting to HTTPS mirror…',
      playing: 'Playing now',
      paused: 'Paused',
      error: 'Playback error'
    };
    $('audioStatusLine').textContent = statusMap[st.status] || st.status;
    $('audioPlayPauseBtn').textContent = st.status === 'playing' || st.status === 'connecting' ? '⏸' : '▶';

    const errBox = $('audioErrorBox');
    errBox.hidden = !st.error;
    errBox.textContent = st.error || '';

    const isSeekable = st.mode !== 'radio' && st.duration > 0;
    $('audioSeekWrap').hidden = !isSeekable;
    if (isSeekable) {
      $('audioSeekSlider').value = String(Math.round((st.currentTime / st.duration) * 100));
      $('audioCurrentTime').textContent = formatSec(st.currentTime);
      $('audioDurationTime').textContent = formatSec(st.duration);
    }

    $('audioContinuousToggle').checked = st.continuous;

    const list = $('radioStreamList');
    if (!list.children.length) {
      list.innerHTML = DATA.RADIO_STREAMS.map(
        (s, idx) => `<button class="radio-stream-btn" type="button" data-stream="${idx}">${esc(s.label)}</button>`
      ).join('');
      list.querySelectorAll('[data-stream]').forEach((btn) => {
        btn.addEventListener('click', () => AUDIO.playRadio(parseInt(btn.getAttribute('data-stream'), 10)));
      });
    }
    list.querySelectorAll('[data-stream]').forEach((btn) => {
      const idx = parseInt(btn.getAttribute('data-stream'), 10);
      btn.classList.toggle('is-active', st.mode === 'radio' && st.streamIndex === idx);
    });

    if (appState.activeTab === 'quran' && !$('quranReaderView').hidden && appState.activeSurahDetail) {
      renderReaderAyahs();
    }
  }

  // ==================== ONBOARDING (FAST: Area + Notification Only) ====================
  function renderOnboardDistricts(filter = '') {
    const q = filter.trim().toLowerCase();
    const list = DATA.DISTRICTS.filter(
      (d) =>
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.banglaName.includes(q) ||
        d.division.toLowerCase().includes(q)
    );
    $('onboardDistrictList').innerHTML = list
      .map(
        (d) => `
      <button class="district-opt ${appState.onboardCity === d.name ? 'is-selected' : ''}" type="button" data-onbcity="${esc(d.name)}">
        <span><strong>${esc(d.name)}</strong> · ${esc(d.banglaName)}</span>
        <span style="font-size:11px;color:var(--dim)">${esc(d.division)}</span>
      </button>`
      )
      .join('');

    $('onboardDistrictList').querySelectorAll('[data-onbcity]').forEach((btn) => {
      btn.addEventListener('click', () => {
        appState.onboardCity = btn.getAttribute('data-onbcity');
        renderOnboardDistricts($('onboardCitySearch').value);
      });
    });
  }

  function updateOnboardNotifBtn() {
    const btn = $('onboardNotifBtn');
    if (!('Notification' in window)) {
      btn.textContent = 'Unsupported';
      btn.disabled = true;
      return;
    }
    if (Notification.permission === 'granted') {
      btn.textContent = 'Enabled ✓';
    } else if (Notification.permission === 'denied') {
      btn.textContent = 'Blocked';
    } else {
      btn.textContent = 'Enable';
    }
  }

  function openOnboarding() {
    appState.onboardCity = appState.settings.city;
    $('onboardCitySearch').value = '';
    renderOnboardDistricts('');
    updateOnboardNotifBtn();
    $('onboardingModal').hidden = false;
  }

  // ==================== SETTINGS MODAL ====================
  function populateSettingsControls() {
    const citySel = $('settingsCitySelect');
    citySel.innerHTML = DATA.DISTRICTS.map(
      (d) => `<option value="${esc(d.name)}">${esc(d.name)} (${esc(d.banglaName)})</option>`
    ).join('');
    citySel.value = appState.settings.city;

    const methodSel = $('settingsMethodSelect');
    methodSel.innerHTML = DATA.CALCULATION_METHODS.map(
      (m) => `<option value="${m.id}">${esc(m.label)}</option>`
    ).join('');
    methodSel.value = String(appState.settings.calculationMethod);

    $('settingsSchoolSelect').value = String(appState.settings.asrSchool);
    $('settingsThemeSelect').value = appState.settings.themeMode;
    $('settingsAodSelect').value = appState.settings.aodLayout;
    $('settingsLangSelect').value = appState.settings.language;
    $('settingsCalModeSelect').value = appState.settings.calendarMode;
    $('settingsBdAdjustToggle').checked = appState.settings.bdAdjustment;
    $('settingsQrUrl').value = appState.settings.exportQrUrl;
    $('settingsNotifMaster').checked = appState.settings.notifications.enabled;

    $('notifPermissionStatus').textContent = `Permission: ${
      'Notification' in window ? Notification.permission : 'unsupported'
    }`;

    $('settingsNotifToggles').querySelectorAll('[data-notif]').forEach((chk) => {
      const key = chk.getAttribute('data-notif');
      chk.checked = Boolean(appState.settings.notifications[key]);
    });
  }

  function openSettings() {
    populateSettingsControls();
    $('settingsModal').hidden = false;
  }

  function closeSettings() {
    $('settingsModal').hidden = true;
  }

  // ==================== EXPORT PREVIEW / PRINT STUDIO ====================
  function renderExportPreview() {
    const canvas = $('exportPreviewCanvas');
    const days = appState.days;
    if (!days.length) return;
    const first = days[0];
    const title =
      appState.settings.calendarMode === 'hijri'
        ? `${first.hijriMonthName} ${first.hijriYear} AH`
        : `${first.gregorianMonthName} ${first.gregorianYear}`;
    const fname = EXPORT.makeFilename(first.gregorianYear, first.gregorianMonthName, appState.settings.city, 'png');
    $('exportFileLabel').textContent = fname;

    EXPORT.renderCalendarCanvas(canvas, {
      days,
      district: DATA.findDistrict(appState.settings.city),
      title,
      calendarMode: appState.settings.calendarMode,
      theme: appState.exportTheme,
      qrUrl: appState.settings.exportQrUrl || DATA.DEFAULT_EXPORT_QR_URL
    });

    $('shareExportBtn').hidden = !navigator.share;
  }

  function openExportModal() {
    if (!appState.days.length) {
      showToast('Calendar still loading…');
      return;
    }
    $('exportModal').hidden = false;
    document.querySelectorAll('[data-exptheme]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-exptheme') === appState.exportTheme);
    });
    renderExportPreview();
  }

  // ==================== IFB 2027 MODAL ====================
  async function openIfbModal() {
    $('ifbModal').hidden = false;
    const json = await PRAYER.loadIfbData();
    const entries = PRAYER.findIfbDistrictEntries(json, appState.settings.city);
    $('ifbModalSub').textContent = `${appState.settings.city} · ${entries.length} verified days · Source: ${
      json?.source || 'Islamic Foundation Bangladesh'
    }`;
    if (!entries.length) {
      $('ifbTableBody').innerHTML = '<tr><td colspan="5" class="loading-box">No IFB 2027 entries found for this district.</td></tr>';
      return;
    }
    $('ifbTableBody').innerHTML = entries
      .map(
        (e, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${esc(e.date)}</td>
        <td class="jade-text"><strong>${esc(PRAYER.format12h(e.sehriEnd))}</strong></td>
        <td>${esc(e.fajr ? PRAYER.format12h(e.fajr) : '—')}</td>
        <td class="gold-text"><strong>${esc(PRAYER.format12h(e.iftar))}</strong></td>
      </tr>`
      )
      .join('');
  }

  // ==================== AOD / DISPLAY MODE ====================
  async function openAod() {
    appState.aodOpen = true;
    const overlay = $('aodOverlay');
    overlay.setAttribute('data-layout', appState.settings.aodLayout);
    overlay.hidden = false;
    document.querySelectorAll('[data-aodlayout]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-aodlayout') === appState.settings.aodLayout);
    });
    updateLiveClock();

    if ('wakeLock' in navigator) {
      try {
        appState.wakeLock = await navigator.wakeLock.request('screen');
      } catch (_) {}
    }

    clearInterval(shiftTimer);
    shiftTimer = setInterval(() => {
      const dx = Math.floor(Math.random() * 14) - 7;
      const dy = Math.floor(Math.random() * 14) - 7;
      $('aodShiftContainer').style.transform = `translate(${dx}px, ${dy}px)`;
    }, 45000);
  }

  function closeAod() {
    appState.aodOpen = false;
    $('aodOverlay').hidden = true;
    clearInterval(shiftTimer);
    if (appState.wakeLock) {
      try {
        appState.wakeLock.release();
      } catch (_) {}
      appState.wakeLock = null;
    }
  }

  // ==================== EVENT BINDING ====================
  function bindEvents() {
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
    });
    $('railBrandBtn').addEventListener('click', () => switchTab('home'));

    $('cityQuickBtn').addEventListener('click', openSettings);
    $('settingsOpenBtn').addEventListener('click', openSettings);
    $('railSettingsBtn').addEventListener('click', openSettings);
    $('settingsCloseBtn').addEventListener('click', closeSettings);

    $('aodOpenBtn').addEventListener('click', openAod);
    $('railAodBtn').addEventListener('click', openAod);
    $('aodExitBtn').addEventListener('click', closeAod);

    document.querySelectorAll('[data-aodlayout]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const layout = btn.getAttribute('data-aodlayout');
        appState.settings.aodLayout = layout;
        persistSettings();
        $('aodOverlay').setAttribute('data-layout', layout);
        document.querySelectorAll('[data-aodlayout]').forEach((b) => {
          b.classList.toggle('is-active', b.getAttribute('data-aodlayout') === layout);
        });
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (appState.aodOpen) closeAod();
        else if (!$('exportModal').hidden) $('exportModal').hidden = true;
        else if (!$('ifbModal').hidden) $('ifbModal').hidden = true;
        else if (!$('settingsModal').hidden) closeSettings();
        else if (!$('audioDrawer').hidden) closeAudioDrawer();
      }
    });

    // Home controls
    $('returnTodayBtn').addEventListener('click', () => {
      appState.selectedIso = null;
      const now = new Date();
      if (appState.viewYear !== now.getFullYear() || appState.viewMonth !== now.getMonth() + 1) {
        loadMonth(now.getFullYear(), now.getMonth() + 1);
      } else {
        renderHome();
        renderCalendar();
      }
    });

    $('qiblaSensorBtn').addEventListener('click', enableQiblaSensor);

    $('quotePrevBtn').addEventListener('click', () => {
      appState.quoteIdx = (appState.quoteIdx - 1 + DATA.QUOTES.length) % DATA.QUOTES.length;
      renderInspiration();
    });
    $('quoteNextBtn').addEventListener('click', () => {
      appState.quoteIdx = (appState.quoteIdx + 1) % DATA.QUOTES.length;
      renderInspiration();
    });
    $('ayatPrevBtn').addEventListener('click', () => {
      appState.ayatIdx = (appState.ayatIdx - 1 + DATA.QURANIC_AYATS.length) % DATA.QURANIC_AYATS.length;
      renderInspiration();
    });
    $('ayatNextBtn').addEventListener('click', () => {
      appState.ayatIdx = (appState.ayatIdx + 1) % DATA.QURANIC_AYATS.length;
      renderInspiration();
    });

    // Calendar controls
    $('calPrevMonthBtn').addEventListener('click', () => {
      let y = appState.viewYear;
      let m = appState.viewMonth - 1;
      if (m < 1) { m = 12; y -= 1; }
      loadMonth(y, m);
    });
    $('calNextMonthBtn').addEventListener('click', () => {
      let y = appState.viewYear;
      let m = appState.viewMonth + 1;
      if (m > 12) { m = 1; y += 1; }
      loadMonth(y, m);
    });

    document.querySelectorAll('[data-calmode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        appState.settings.calendarMode = btn.getAttribute('data-calmode');
        persistSettings();
        renderCalendar();
      });
    });

    $('openIfbModalBtn').addEventListener('click', openIfbModal);
    $('ifbCloseBtn').addEventListener('click', () => { $('ifbModal').hidden = true; });
    $('openExportPngBtn').addEventListener('click', openExportModal);
    $('exportCloseBtn').addEventListener('click', () => { $('exportModal').hidden = true; });

    document.querySelectorAll('[data-exptheme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        appState.exportTheme = btn.getAttribute('data-exptheme');
        document.querySelectorAll('[data-exptheme]').forEach((b) => {
          b.classList.toggle('is-active', b.getAttribute('data-exptheme') === appState.exportTheme);
        });
        renderExportPreview();
      });
    });

    $('downloadPngBtn').addEventListener('click', () => {
      const first = appState.days[0];
      if (!first) return;
      const fname = EXPORT.makeFilename(first.gregorianYear, first.gregorianMonthName, appState.settings.city, 'png');
      EXPORT.downloadPng($('exportPreviewCanvas'), fname);
      showToast(`Saved ${fname}`);
    });

    $('printA4PdfBtn').addEventListener('click', () => {
      EXPORT.printA4($('exportPreviewCanvas'));
    });

    $('shareExportBtn').addEventListener('click', async () => {
      const first = appState.days[0];
      if (!first) return;
      const fname = EXPORT.makeFilename(first.gregorianYear, first.gregorianMonthName, appState.settings.city, 'png');
      const ok = await EXPORT.sharePng($('exportPreviewCanvas'), fname, `NOOR AL-WAQT · ${appState.settings.city}`);
      if (!ok) showToast('Share canceled or unavailable.');
    });

    // Quran controls
    $('surahSearchInput').addEventListener('input', renderSurahList);
    $('bookmarkFilterBtn').addEventListener('click', () => {
      appState.bookmarkOnly = !appState.bookmarkOnly;
      $('bookmarkFilterBtn').classList.toggle('is-active', appState.bookmarkOnly);
      $('bookmarkFilterBtn').setAttribute('aria-pressed', String(appState.bookmarkOnly));
      renderSurahList();
    });
    $('resumeSurahBtn').addEventListener('click', () => openSurah(appState.lastRead.surah || 1));
    $('readerBackBtn').addEventListener('click', () => {
      $('quranReaderView').hidden = true;
      $('quranIndexView').hidden = false;
      renderSurahList();
    });
    $('fontDecBtn').addEventListener('click', () => {
      appState.settings.arabicFontSize = Math.max(18, appState.settings.arabicFontSize - 2);
      persistSettings();
      applyThemeAndFont();
    });
    $('fontIncBtn').addEventListener('click', () => {
      appState.settings.arabicFontSize = Math.min(44, appState.settings.arabicFontSize + 2);
      persistSettings();
      applyThemeAndFont();
    });
    $('readerBookmarkBtn').addEventListener('click', () => {
      const detail = appState.activeSurahDetail;
      if (!detail) return;
      if (appState.bookmarks.has(detail.number)) {
        appState.bookmarks.delete(detail.number);
        $('readerBookmarkBtn').textContent = '☆';
        showToast('Bookmark removed');
      } else {
        appState.bookmarks.add(detail.number);
        $('readerBookmarkBtn').textContent = '★';
        showToast('Surah bookmarked');
      }
      saveJson(BOOKMARKS_KEY, Array.from(appState.bookmarks));
    });
    $('readerPlaySurahBtn').addEventListener('click', () => {
      const detail = appState.activeSurahDetail;
      if (!detail) return;
      AUDIO.playSurah(detail.number, detail.englishName);
      openAudioDrawer();
    });

    // Salah Guide sub-tabs
    document.querySelectorAll('[data-salah]').forEach((btn) => {
      btn.addEventListener('click', () => renderSalahTab(btn.getAttribute('data-salah')));
    });

    // Audio drawer
    $('audioEdgePill').addEventListener('click', openAudioDrawer);
    $('audioDrawerClose').addEventListener('click', closeAudioDrawer);
    $('audioDrawerBackdrop').addEventListener('click', closeAudioDrawer);
    $('audioPlayPauseBtn').addEventListener('click', () => AUDIO.togglePlayPause());
    $('audioStopBtn').addEventListener('click', () => AUDIO.stop());
    $('audioNextBtn').addEventListener('click', () => AUDIO.next());
    $('audioPrevBtn').addEventListener('click', () => AUDIO.prev());
    $('audioSeekSlider').addEventListener('input', (e) => AUDIO.seekPercent(parseFloat(e.target.value)));
    $('audioContinuousToggle').addEventListener('change', (e) => AUDIO.setContinuous(e.target.checked));

    // Onboarding
    $('onboardCitySearch').addEventListener('input', (e) => renderOnboardDistricts(e.target.value));
    $('onboardNotifBtn').addEventListener('click', async () => {
      if (!('Notification' in window)) return;
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        appState.settings.notifications.enabled = true;
        persistSettings();
        showToast('Prayer alerts enabled!');
      }
      updateOnboardNotifBtn();
    });
    $('onboardFinishBtn').addEventListener('click', () => {
      appState.settings.city = appState.onboardCity;
      persistSettings();
      try { localStorage.setItem(ONBOARD_KEY, '1'); } catch (_) {}
      $('onboardingModal').hidden = true;
      appState.selectedIso = null;
      loadMonth(appState.viewYear, appState.viewMonth);
      showToast(`Area set to ${appState.settings.city}`);
    });

    // Settings changes
    $('settingsCitySelect').addEventListener('change', (e) => {
      appState.settings.city = e.target.value;
      appState.selectedIso = null;
      persistSettings();
      loadMonth(appState.viewYear, appState.viewMonth);
    });
    $('settingsMethodSelect').addEventListener('change', (e) => {
      appState.settings.calculationMethod = parseInt(e.target.value, 10);
      persistSettings();
      loadMonth(appState.viewYear, appState.viewMonth, true);
    });
    $('settingsSchoolSelect').addEventListener('change', (e) => {
      appState.settings.asrSchool = parseInt(e.target.value, 10);
      persistSettings();
      loadMonth(appState.viewYear, appState.viewMonth, true);
    });
    $('settingsThemeSelect').addEventListener('change', (e) => {
      appState.settings.themeMode = e.target.value;
      persistSettings();
      applyThemeAndFont();
    });
    $('settingsAodSelect').addEventListener('change', (e) => {
      appState.settings.aodLayout = e.target.value;
      persistSettings();
    });
    $('settingsLangSelect').addEventListener('change', (e) => {
      appState.settings.language = e.target.value;
      persistSettings();
      applyThemeAndFont();
      renderHome();
    });
    $('settingsCalModeSelect').addEventListener('change', (e) => {
      appState.settings.calendarMode = e.target.value;
      persistSettings();
      renderCalendar();
    });
    $('settingsBdAdjustToggle').addEventListener('change', (e) => {
      appState.settings.bdAdjustment = e.target.checked;
      persistSettings();
      renderHome();
    });
    $('settingsNotifMaster').addEventListener('change', async (e) => {
      if (e.target.checked && 'Notification' in window && Notification.permission !== 'granted') {
        const perm = await Notification.requestPermission();
        if (perm !== 'granted') {
          e.target.checked = false;
          showToast('Notification permission denied in browser.');
        }
      }
      appState.settings.notifications.enabled = e.target.checked;
      persistSettings();
      $('notifPermissionStatus').textContent = `Permission: ${'Notification' in window ? Notification.permission : 'unsupported'}`;
    });
    $('settingsNotifToggles').querySelectorAll('[data-notif]').forEach((chk) => {
      chk.addEventListener('change', (e) => {
        const k = chk.getAttribute('data-notif');
        appState.settings.notifications[k] = e.target.checked;
        persistSettings();
      });
    });
    $('testNotifBtn').addEventListener('click', async () => {
      if (!('Notification' in window)) return showToast('Notifications unsupported.');
      if (Notification.permission !== 'granted') {
        const p = await Notification.requestPermission();
        if (p !== 'granted') return showToast('Allow notifications first.');
      }
      triggerNotification('NOOR AL-WAQT Test', `Prayer alerts are active for ${appState.settings.city}.`);
      showToast('Test notification sent.');
    });
    $('settingsQrUrl').addEventListener('change', (e) => {
      const val = e.target.value.trim();
      appState.settings.exportQrUrl = val || DATA.DEFAULT_EXPORT_QR_URL;
      persistSettings();
    });
    $('refreshPrayerDataBtn').addEventListener('click', () => {
      loadMonth(appState.viewYear, appState.viewMonth, true);
      showToast('Refreshing prayer times…');
    });
    $('reopenOnboardingBtn').addEventListener('click', () => {
      closeSettings();
      openOnboarding();
    });
    $('clearCacheBtn').addEventListener('click', () => {
      Object.keys(localStorage).forEach((k) => {
        if (k.startsWith('noor_cal_v2_') || k.startsWith(SURAH_CACHE_PREFIX)) localStorage.removeItem(k);
      });
      if ('caches' in window) caches.keys().then((ks) => ks.forEach((k) => caches.delete(k)));
      showToast('Offline cache cleared. Reloading times…');
      loadMonth(appState.viewYear, appState.viewMonth, true);
    });

    // Install PWA prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      appState.deferredPrompt = e;
      $('installPwaBtn').hidden = false;
    });
    $('installPwaBtn').addEventListener('click', async () => {
      if (!appState.deferredPrompt) return;
      appState.deferredPrompt.prompt();
      await appState.deferredPrompt.userChoice;
      appState.deferredPrompt = null;
      $('installPwaBtn').hidden = true;
    });
  }

  // ==================== INIT ====================
  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  function init() {
    applyThemeAndFont();
    bindEvents();
    AUDIO.subscribe(renderAudioUI);
    renderSalahTab('steps');
    registerServiceWorker();

    const now = new Date();
    loadMonth(now.getFullYear(), now.getMonth() + 1);

    clockTimer = setInterval(updateLiveClock, 1000);

    let onboarded = false;
    try { onboarded = localStorage.getItem(ONBOARD_KEY) === '1'; } catch (_) {}
    if (!onboarded) {
      openOnboarding();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
