# NOOR AL-WAQT V2 — Web App (PWA)

Pure **HTML, CSS, and JavaScript** version of **NOOR AL-WAQT V2** (zero build step, zero bundler) designed to run directly from **GitHub Pages** and install cleanly as a mobile/desktop PWA.

## Features Included
- **Fast First-Time Setup**: Asks only for your **Area / District (64 BD districts)** and **Prayer Notifications** on first open.
- **Prayer Times & Calendar**: Aladhan `MATHEMATICAL` Hijri calendar (original unmodified Hijri dates) + offline **IFB Verified 2027** overlay (Sehri End, Fajr Azan, Iftar).
- **BD `-1d` Offset**: Applies strictly to the Home Ramadan/Roja display card — never alters the calendar table or exports.
- **Quran Reader & Audio**: All 114 Surahs, Uthmani Arabic, **6,236 offline Bengali pronunciations**, Bengali translation, bookmarks, full Surah + per-Ayah audio with HTTPS mirrors.
- **Live Quran Radio**: 4 HTTPS streams inside a right-edge docked audio drawer (never shifts the layout).
- **Salah Guide**: 17 Steps, 8 Preparations, 5 Prayer Sequences, 18 Recitations, Rakat Guide, and 10 Important Islamic Dates.
- **Qibla Compass**: Great-circle bearing for all 64 districts + live device orientation compass support.
- **Display / AOD Mode**: 3 distinct layouts (`Sanctuary`, `Minimal`, `Horizon`), OLED pixel shift, and Screen Wake Lock.
- **A4 Print Studio**: Dark & Light A4 themes, full month rows (29/30/31 days), offline-generated QR code for direct APK download, PNG download, and A4 PDF print preview.

## Deploy to GitHub Pages (2 Minutes)
1. Copy the **contents** of this `pwa/` folder into either:
   - the root of a GitHub repository (e.g. `mbidark/noor-al-waqt-web`), **or**
   - the `docs/` folder of your existing repo.
2. Push to GitHub.
3. Open **Repository Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**, pick `main` and `/` (or `/docs`), then click **Save**.
5. Open your GitHub Pages URL in Chrome/Edge/Safari and tap **Install App (PWA)** or **Add to Home Screen**.

## Note on Web Notifications
Static PWAs hosted on GitHub Pages fire prayer/Sehri/Iftar browser notifications while the app tab or installed PWA window is running/awake (no external push server required).
