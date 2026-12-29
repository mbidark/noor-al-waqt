/* NOOR AL-WAQT V2 — A4 Portrait Calendar Canvas Renderer, PNG Save & Print Studio */
(function () {
  'use strict';

  const WIDTH = 1488;
  const HEIGHT = 2105; // A4 portrait ratio (1 : 1.4142)

  function getPalette(theme) {
    if (theme === 'light') {
      return {
        bg: '#FAF6EC',
        surface: '#FFFFFF',
        surfaceAlt: '#F2ECE0',
        border: '#B8922E',
        borderSoft: 'rgba(184, 146, 46, 0.35)',
        gold: '#9E7818',
        goldBright: '#B88D22',
        ivory: '#171C19',
        slate: '#3F4641',
        dim: '#6E7166',
        jade: '#1E6F52',
        friBg: 'rgba(30, 111, 82, 0.11)',
        headerBg: '#1C2A23',
        headerText: '#F6E0A2',
        qrFg: '#121714',
        qrBg: '#FFFFFF'
      };
    }
    return {
      bg: '#070A08',
      surface: '#0F1512',
      surfaceAlt: '#141B17',
      border: '#E5C158',
      borderSoft: 'rgba(229, 193, 88, 0.25)',
      gold: '#E5C158',
      goldBright: '#F6E0A2',
      ivory: '#F7F2E4',
      slate: '#CFC7B2',
      dim: '#9C9685',
      jade: '#5BB38E',
      friBg: 'rgba(91, 179, 142, 0.13)',
      headerBg: '#18221D',
      headerText: '#F6E0A2',
      qrFg: '#0B100E',
      qrBg: '#FAF6EC'
    };
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCornerFlourish(ctx, cx, cy, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = color;
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
  }

  function drawCrescent(ctx, cx, cy, r, color, bgColor) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.arc(cx + r * 0.36, cy - r * 0.14, r * 0.82, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderCalendarCanvas(canvas, opts) {
    const {
      days,
      district,
      title,
      calendarMode = 'hijri',
      theme = 'dark',
      qrUrl = window.NOOR_DATA.DEFAULT_EXPORT_QR_URL
    } = opts;

    const ctx = canvas.getContext('2d');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;

    const p = getPalette(theme);
    const hasSehri = window.NOOR_PRAYER.hasRamadanRows(days);
    const hasIfb = days.some((d) => String(d.timings.sourceLabel || '').includes('IFB'));

    // Background
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Subtle top ambient wash
    const grad = ctx.createRadialGradient(WIDTH / 2, 160, 40, WIDTH / 2, 160, 760);
    grad.addColorStop(0, theme === 'light' ? 'rgba(184,146,46,0.12)' : 'rgba(229,193,88,0.10)');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WIDTH, 680);

    // Double Islamic border frame
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, WIDTH - 72, HEIGHT - 72);
    ctx.strokeStyle = p.borderSoft;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(50, 50, WIDTH - 100, HEIGHT - 100);

    drawCornerFlourish(ctx, 36, 36, p.border);
    drawCornerFlourish(ctx, WIDTH - 36, 36, p.border);
    drawCornerFlourish(ctx, 36, HEIGHT - 36, p.border);
    drawCornerFlourish(ctx, WIDTH - 36, HEIGHT - 36, p.border);

    // Header Banner
    drawCrescent(ctx, WIDTH / 2, 118, 28, p.goldBright, p.bg);

    ctx.textAlign = 'center';
    ctx.fillStyle = p.gold;
    ctx.font = '700 22px Cinzel, Georgia, serif';
    ctx.fillText('NOOR AL-WAQT  ·  PRAYER TIMETABLE', WIDTH / 2, 182);

    ctx.fillStyle = p.ivory;
    ctx.font = '700 48px Cinzel, Georgia, serif';
    ctx.fillText(title, WIDTH / 2, 238);

    // District & Metadata Pill
    const pillText = `${district.name.toUpperCase()} (${district.banglaName})  ·  ${
      calendarMode === 'hijri' ? 'HIJRI VIEW' : 'GREGORIAN VIEW'
    }  ·  ${hasIfb ? 'IFB VERIFIED 2027' : 'ALADHAN MATHEMATICAL'}`;
    ctx.font = '600 18px "Plus Jakarta Sans", "Noto Sans Bengali", sans-serif';
    const pillW = Math.min(WIDTH - 180, ctx.measureText(pillText).width + 64);
    roundRect(ctx, (WIDTH - pillW) / 2, 258, pillW, 44, 22);
    ctx.fillStyle = p.surfaceAlt;
    ctx.fill();
    ctx.strokeStyle = p.borderSoft;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = p.goldBright;
    ctx.fillText(pillText, WIDTH / 2, 287);

    // Table geometry
    const tx = 76;
    const ty = 326;
    const tw = WIDTH - 152;
    const headerH = 54;
    const rowCount = Math.max(1, days.length);
    const maxTableH = 1490;
    const rowH = Math.min(48, Math.floor((maxTableH - headerH) / rowCount));

    // Columns
    const cols = hasSehri
      ? [
          { label: 'DATE', w: 0.12 },
          { label: 'HIJRI', w: 0.17 },
          { label: 'DAY', w: 0.08 },
          { label: 'SEHRI', w: 0.105, color: p.jade },
          { label: 'FAJR', w: 0.105 },
          { label: 'DHUHR', w: 0.105 },
          { label: 'ASR', w: 0.105 },
          { label: 'IFTAR/MAG', w: 0.105, color: p.goldBright },
          { label: 'ISHA', w: 0.105 }
        ]
      : [
          { label: 'DATE', w: 0.13 },
          { label: 'HIJRI', w: 0.20 },
          { label: 'DAY', w: 0.09 },
          { label: 'FAJR', w: 0.115 },
          { label: 'DHUHR', w: 0.115 },
          { label: 'ASR', w: 0.115 },
          { label: 'MAGHRIB', w: 0.12, color: p.goldBright },
          { label: 'ISHA', w: 0.115 }
        ];

    // Table container
    roundRect(ctx, tx, ty, tw, headerH + rowH * rowCount, 14);
    ctx.fillStyle = p.surface;
    ctx.fill();
    ctx.strokeStyle = p.borderSoft;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Header bar
    ctx.save();
    roundRect(ctx, tx, ty, tw, headerH, 14);
    ctx.fillStyle = p.headerBg;
    ctx.fill();
    ctx.restore();

    let cx = tx;
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    cols.forEach((col) => {
      const cw = col.w * tw;
      ctx.fillStyle = col.color || p.headerText;
      ctx.textAlign = 'center';
      ctx.fillText(col.label, cx + cw / 2, ty + 34);
      cx += cw;
    });

    // Rows (ALL days of month — never truncated!)
    const fmt = window.NOOR_PRAYER.format12h;
    days.forEach((d, idx) => {
      const ry = ty + headerH + idx * rowH;
      const isFri = d.weekdayIndex === 5;
      const isSunnah = d.weekdayIndex === 1 || d.weekdayIndex === 4;

      if (isFri) {
        ctx.fillStyle = p.friBg;
        ctx.fillRect(tx + 2, ry, tw - 4, rowH);
      } else if (idx % 2 === 1) {
        ctx.fillStyle = theme === 'light' ? 'rgba(0,0,0,0.025)' : 'rgba(255,255,255,0.02)';
        ctx.fillRect(tx + 2, ry, tw - 4, rowH);
      }

      if (isSunnah) {
        ctx.fillStyle = p.gold;
        ctx.fillRect(tx + 2, ry + 4, 5, rowH - 8);
      }

      ctx.strokeStyle = theme === 'light' ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tx + 6, ry + rowH);
      ctx.lineTo(tx + tw - 6, ry + rowH);
      ctx.stroke();

      const shortMonth = d.gregorianMonthName.slice(0, 3);
      const shortHijri = `${d.hijriDay} ${d.hijriMonthName.slice(0, 7)}`;
      const shortDay = isFri ? 'FRI ★' : d.weekdayName.slice(0, 3).toUpperCase();

      const vals = hasSehri
        ? [
            { text: `${d.gregorianDay} ${shortMonth}`, color: p.ivory, bold: true },
            { text: shortHijri, color: p.gold },
            { text: shortDay, color: isFri ? p.jade : p.dim, bold: isFri },
            { text: fmt(d.timings.sehriEnd || d.timings.fajr), color: p.jade, bold: true },
            { text: fmt(d.timings.fajr), color: p.slate },
            { text: fmt(d.timings.dhuhr), color: p.slate },
            { text: fmt(d.timings.asr), color: p.slate },
            { text: fmt(d.timings.iftarTime || d.timings.maghrib), color: p.goldBright, bold: true },
            { text: fmt(d.timings.isha), color: p.slate }
          ]
        : [
            { text: `${d.gregorianDay} ${shortMonth}`, color: p.ivory, bold: true },
            { text: shortHijri, color: p.gold },
            { text: shortDay, color: isFri ? p.jade : p.dim, bold: isFri },
            { text: fmt(d.timings.fajr), color: p.slate },
            { text: fmt(d.timings.dhuhr), color: p.slate },
            { text: fmt(d.timings.asr), color: p.slate },
            { text: fmt(d.timings.maghrib), color: p.goldBright, bold: true },
            { text: fmt(d.timings.isha), color: p.slate }
          ];

      let rx = tx;
      vals.forEach((cell, cIdx) => {
        const cw = cols[cIdx].w * tw;
        ctx.fillStyle = cell.color;
        ctx.font = `${cell.bold ? '700' : '500'} ${cIdx <= 2 ? 17 : 16}px "JetBrains Mono", "Plus Jakarta Sans", monospace`;
        ctx.textAlign = 'center';
        ctx.fillText(cell.text, rx + cw / 2, ry + rowH * 0.64);
        rx += cw;
      });
    });

    // Footer Card
    const fy = ty + headerH + rowH * rowCount + 26;
    const fh = 158;
    roundRect(ctx, tx, fy, tw, fh, 16);
    ctx.fillStyle = p.surfaceAlt;
    ctx.fill();
    ctx.strokeStyle = p.borderSoft;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Left notes
    ctx.textAlign = 'left';
    ctx.fillStyle = p.goldBright;
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Notes & Source Verification', tx + 28, fy + 40);

    ctx.fillStyle = p.slate;
    ctx.font = '500 16px "Plus Jakarta Sans", "Noto Sans Bengali", sans-serif';
    ctx.fillText(
      hasIfb
        ? '• Sehri End, Fajr Azan & Iftar overlaid from IFB 2027 verified district timetable.'
        : '• Calculated via Aladhan Mathematical Hijri method (original unmodified dates).',
      tx + 28,
      fy + 74
    );
    ctx.fillText(
      '• Gold left bar: Mon/Thu Sunnah fast.  • Emerald row: Jumu\'ah (Friday).',
      tx + 28,
      fy + 104
    );
    ctx.fillStyle = p.dim;
    ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`District Coordinates: ${district.latitude.toFixed(4)}°N, ${district.longitude.toFixed(4)}°E  ·  Times in 12h BST`, tx + 28, fy + 134);

    // Offline QR Card on Right
    const qrSize = 124;
    const qrX = tx + tw - qrSize - 22;
    const qrY = fy + 17;
    try {
      window.NOOR_QR.drawToCanvas(ctx, qrUrl, qrX, qrY, qrSize, p.qrFg, p.qrBg);
      ctx.strokeStyle = p.border;
      ctx.lineWidth = 2;
      ctx.strokeRect(qrX, qrY, qrSize, qrSize);
      ctx.textAlign = 'right';
      ctx.fillStyle = p.gold;
      ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('SCAN TO GET APP', qrX - 18, fy + 64);
      ctx.fillStyle = p.dim;
      ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Direct APK Download', qrX - 18, fy + 88);
    } catch (_) {}

    // Watermark centered at bottom
    ctx.textAlign = 'center';
    ctx.fillStyle = p.goldBright;
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(window.NOOR_DATA.WATERMARK, WIDTH / 2, HEIGHT - 66);
  }

  function makeFilename(year, monthName, city, ext) {
    const safeCity = String(city || 'Dhaka').replace(/[^a-zA-Z0-9]+/g, '');
    const safeMonth = String(monthName || 'Month').replace(/[^a-zA-Z0-9]+/g, '');
    return `NoorAlWaqt_${year}_${safeMonth}_${safeCity}.${ext}`;
  }

  function downloadPng(canvas, filename) {
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function printA4(canvas) {
    const img = document.getElementById('printOnlyImg');
    if (!img) return;
    img.src = canvas.toDataURL('image/png');
    const fire = () => {
      window.print();
    };
    if (img.complete) fire();
    else img.onload = fire;
  }

  async function sharePng(canvas, filename, title) {
    if (!navigator.share || !canvas.toBlob) return false;
    return new Promise((resolve) => {
      canvas.toBlob(async (blob) => {
        if (!blob) return resolve(false);
        const file = new File([blob], filename, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({ title, files: [file] });
            return resolve(true);
          } catch (_) {
            return resolve(false);
          }
        }
        resolve(false);
      }, 'image/png');
    });
  }

  window.NOOR_EXPORT = {
    renderCalendarCanvas,
    makeFilename,
    downloadPng,
    printA4,
    sharePng
  };
})();
