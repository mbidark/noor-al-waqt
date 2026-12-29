/* NOOR AL-WAQT V2 — Prayer Times Engine, Aladhan Math API & IFB 2027 Overlay */
(function () {
  'use strict';

  const CACHE_PREFIX = 'noor_cal_v2_';
  const KAABA_LAT = 21.4225;
  const KAABA_LNG = 39.8262;
  let ifbPromise = null;
  let ifbData = null;

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function cleanTime(raw) {
    if (!raw) return '00:00';
    const match = String(raw).trim().match(/(\d{1,2}):(\d{2})/);
    if (!match) return '00:00';
    return `${pad2(parseInt(match[1], 10))}:${match[2]}`;
  }

  function parseMinutes(hhmm) {
    const [h, m] = cleanTime(hhmm).split(':').map((x) => parseInt(x, 10) || 0);
    return h * 60 + m;
  }

  function format12h(hhmm) {
    const clean = cleanTime(hhmm);
    let [h, m] = clean.split(':').map((x) => parseInt(x, 10) || 0);
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    if (h === 0) h = 12;
    return `${h}:${pad2(m)} ${ampm}`;
  }

  function formatDuration(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
  }

  function calculateQibla(lat, lng) {
    const rad = Math.PI / 180;
    const deg = 180 / Math.PI;
    const phi1 = lat * rad;
    const phi2 = KAABA_LAT * rad;
    const dLon = (KAABA_LNG - lng) * rad;
    const y = Math.sin(dLon) * Math.cos(phi2);
    const x =
      Math.cos(phi1) * Math.sin(phi2) -
      Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLon);
    return (Math.atan2(y, x) * deg + 360) % 360;
  }

  function cardinalDirection(bearing) {
    const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    return dirs[Math.round(bearing / 22.5) % 16];
  }

  function loadIfbData() {
    if (ifbData) return Promise.resolve(ifbData);
    if (!ifbPromise) {
      ifbPromise = fetch('./data/ifb_verified_2027.json')
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          ifbData = json;
          return json;
        })
        .catch(() => null);
    }
    return ifbPromise;
  }

  function findIfbDistrictEntries(json, districtName) {
    if (!json || !json.districts) return [];
    const target = window.NOOR_DATA.findDistrict(districtName).name.toLowerCase();
    const keys = Object.keys(json.districts);
    const key = keys.find((k) => k.toLowerCase() === target);
    return key ? json.districts[key] : [];
  }

  function cacheKey(districtName, year, month, method, school) {
    const d = window.NOOR_DATA.findDistrict(districtName).name;
    return `${CACHE_PREFIX}${d}_${year}_${month}_${method}_${school}_math`;
  }

  function mapAladhanDays(rows) {
    return rows.map((entry) => {
      const g = entry.date.gregorian;
      const h = entry.date.hijri;
      const t = entry.timings;
      const dayNum = parseInt(g.day, 10);
      const monthNum = parseInt(g.month.number, 10);
      const yearNum = parseInt(g.year, 10);
      const dt = new Date(yearNum, monthNum - 1, dayNum);
      return {
        isoDate: `${yearNum}-${pad2(monthNum)}-${pad2(dayNum)}`,
        readableDate: entry.date.readable,
        gregorianDay: dayNum,
        gregorianMonth: monthNum,
        gregorianMonthName: g.month.en,
        gregorianYear: yearNum,
        weekdayName: g.weekday.en,
        weekdayIndex: dt.getDay(), // 0=Sun..6=Sat
        hijriDay: parseInt(h.day, 10),
        hijriMonthNumber: parseInt(h.month.number, 10),
        hijriMonthName: h.month.en,
        hijriYear: String(h.year),
        timings: {
          fajr: cleanTime(t.Fajr),
          sunrise: cleanTime(t.Sunrise),
          dhuhr: cleanTime(t.Dhuhr),
          asr: cleanTime(t.Asr),
          maghrib: cleanTime(t.Maghrib),
          isha: cleanTime(t.Isha),
          sehriEnd: null,
          iftarTime: null,
          sourceLabel: 'Aladhan Math'
        }
      };
    });
  }

  function applyIfbOverlay(days, ifbJson, districtName) {
    if (!ifbJson || !days.length) return { days, hasIfb: false };
    const entries = findIfbDistrictEntries(ifbJson, districtName);
    if (!entries.length) return { days, hasIfb: false };
    const byDate = new Map(entries.map((e) => [e.date, e]));
    let hasIfb = false;
    const merged = days.map((d) => {
      const hit = byDate.get(d.isoDate);
      if (!hit) return d;
      hasIfb = true;
      return {
        ...d,
        timings: {
          ...d.timings,
          sehriEnd: hit.sehriEnd ? cleanTime(hit.sehriEnd) : d.timings.fajr,
          fajr: hit.fajr ? cleanTime(hit.fajr) : d.timings.fajr,
          iftarTime: hit.iftar ? cleanTime(hit.iftar) : d.timings.maghrib,
          maghrib: hit.iftar ? cleanTime(hit.iftar) : d.timings.maghrib,
          sourceLabel: 'IFB Verified 2027'
        }
      };
    });
    return { days: merged, hasIfb };
  }

  async function fetchMonthCalendar(districtName, year, month, method, school, forceRefresh = false) {
    const district = window.NOOR_DATA.findDistrict(districtName);
    const key = cacheKey(district.name, year, month, method, school);
    const ifbJson = await loadIfbData();

    let rawDays = null;
    let isOffline = false;

    if (!forceRefresh) {
      try {
        const cached = localStorage.getItem(key);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length >= 28) {
            rawDays = parsed;
          }
        }
      } catch (_) {}
    }

    if (!rawDays || forceRefresh) {
      const url = `https://api.aladhan.com/v1/calendar/${year}/${month}?latitude=${district.latitude}&longitude=${district.longitude}&method=${method}&school=${school}&calendarMethod=MATHEMATICAL`;
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (json.code === 200 && Array.isArray(json.data)) {
          rawDays = mapAladhanDays(json.data);
          try {
            localStorage.setItem(key, JSON.stringify(rawDays));
          } catch (_) {}
        } else {
          throw new Error('Unexpected Aladhan response');
        }
      } catch (err) {
        isOffline = true;
        // Fallback to any cached entry for this key
        try {
          const cached = localStorage.getItem(key);
          if (cached) rawDays = JSON.parse(cached);
        } catch (_) {}
        if (!rawDays) {
          throw err;
        }
      }
    }

    const overlaid = applyIfbOverlay(rawDays, ifbJson, district.name);
    return {
      district,
      days: overlaid.days,
      hasIfb: overlaid.hasIfb,
      isOffline,
      ifbJson
    };
  }

  function isRamadanMonthName(name) {
    if (!name) return false;
    const n = String(name).toLowerCase();
    return n.includes('rama');
  }

  function hasRamadanRows(days) {
    return days.some((d) => isRamadanMonthName(d.hijriMonthName) || Boolean(d.timings.sehriEnd));
  }

  /**
   * Computes Ramadan/Roja DISPLAY badge ONLY for the Home Ramadan card.
   * NEVER mutates the original Hijri calendar table or A4 export!
   */
  function getRamadanDisplayInfo(day, allDays, bdOffsetEnabled) {
    if (!day) return null;
    const origIsRamadan = isRamadanMonthName(day.hijriMonthName);
    const hasIfb = Boolean(day.timings.sehriEnd);
    if (!origIsRamadan && !hasIfb) {
      // Check if bdOffset shifts 1 Shawwal -> 30 Ramadan display card
      if (bdOffsetEnabled && day.hijriMonthName.toLowerCase().includes('shaww') && day.hijriDay === 1) {
        return {
          rojaLabel: 'Ramadan 30 (Expected)',
          offsetLabel: 'BD -1d Display Only',
          sehriEnd: day.timings.sehriEnd || day.timings.fajr,
          iftar: day.timings.iftarTime || day.timings.maghrib
        };
      }
      return null;
    }

    if (!bdOffsetEnabled) {
      return {
        rojaLabel: `${day.hijriDay} Ramaḍān ${day.hijriYear}`,
        offsetLabel: 'Original Astronomical',
        sehriEnd: day.timings.sehriEnd || day.timings.fajr,
        iftar: day.timings.iftarTime || day.timings.maghrib
      };
    }

    const shiftedDay = day.hijriDay - 1;
    if (shiftedDay <= 0) {
      return {
        rojaLabel: 'Shaʿbān (Moon Sighting Eve)',
        offsetLabel: 'BD -1d Display Only',
        sehriEnd: day.timings.sehriEnd || day.timings.fajr,
        iftar: day.timings.iftarTime || day.timings.maghrib
      };
    }
    return {
      rojaLabel: `Roja ${shiftedDay} · Ramaḍān ${day.hijriYear}`,
      offsetLabel: 'BD -1d Display Only',
      sehriEnd: day.timings.sehriEnd || day.timings.fajr,
      iftar: day.timings.iftarTime || day.timings.maghrib
    };
  }

  function getNextPrayerSnapshot(day, nowDate) {
    if (!day) return null;
    const t = day.timings;
    const schedule = [
      { key: 'fajr', name: 'Fajr', time: t.fajr },
      { key: 'sunrise', name: 'Sunrise', time: t.sunrise },
      { key: 'dhuhr', name: 'Dhuhr', time: t.dhuhr },
      { key: 'asr', name: 'Asr', time: t.asr },
      { key: 'maghrib', name: 'Maghrib', time: t.maghrib },
      { key: 'isha', name: 'Isha', time: t.isha }
    ].map((item) => ({ ...item, mins: parseMinutes(item.time) }));

    const nowSec =
      nowDate.getHours() * 3600 + nowDate.getMinutes() * 60 + nowDate.getSeconds();
    const nowMin = nowSec / 60;

    let activeIdx = schedule.length - 1; // Isha
    let nextIdx = 0; // Fajr (next day)

    for (let i = 0; i < schedule.length; i++) {
      if (nowMin < schedule[i].mins) {
        nextIdx = i;
        activeIdx = i === 0 ? schedule.length - 1 : i - 1;
        break;
      }
    }

    const activeItem = schedule[activeIdx];
    const nextItem = schedule[nextIdx];

    let targetSec = nextItem.mins * 60;
    let activeSec = activeItem.mins * 60;
    if (nextIdx === 0 && nowMin >= schedule[schedule.length - 1].mins) {
      targetSec += 86400;
    } else if (nextIdx === 0 && nowMin < schedule[0].mins) {
      activeSec -= 86400;
    }

    const remainingMs = Math.max(0, (targetSec - nowSec) * 1000);
    const totalSpan = Math.max(1, targetSec - activeSec);
    const elapsed = Math.max(0, nowSec - activeSec);
    const progress = Math.min(1, Math.max(0, elapsed / totalSpan));

    return {
      activeKey: activeItem.key,
      activeName: activeItem.name,
      nextKey: nextItem.key,
      nextName: nextItem.name,
      nextRawTime: nextItem.time,
      nextDisplayTime: format12h(nextItem.time),
      remainingMs,
      progress
    };
  }

  window.NOOR_PRAYER = {
    pad2,
    cleanTime,
    parseMinutes,
    format12h,
    formatDuration,
    calculateQibla,
    cardinalDirection,
    loadIfbData,
    findIfbDistrictEntries,
    fetchMonthCalendar,
    isRamadanMonthName,
    hasRamadanRows,
    getRamadanDisplayInfo,
    getNextPrayerSnapshot
  };
})();
