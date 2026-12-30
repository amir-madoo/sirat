# Sirat (صِرَاط)

**Sirat** is a lightweight, offline-first Progressive Web App (PWA) for daily Islamic worship, Hadith study, and structured 1-year Qur'an memorization (Hifz). Built with zero backend dependencies, it runs entirely in the browser using `localStorage` and deploys directly to GitHub Pages.

All religious content is sourced strictly from the **Qur'an** and **authentic Hadith collections** (*Sahih al-Bukhari*, *Sahih Muslim*, and verified *Sahih/Hasan* narrations from the Sunan).

---

## What It Does

Sirat organizes daily execution into four focused tabs:

1. **Salah & Adhkar (Main Tab)**
   - Tracks the upcoming or active prayer window based on user-configured local Masjid Adhan and Jama'ah times (including automatic Friday Jumu'ah mode).
   - Displays exact **Before & After Sunnah Rawatib** alongside active Tahajjud, Duha, and Witr windows.
   - Provides a minimal daily check-off strip for the **5 Fard prayers + Tahajjud** (auto-resets each day).
   - Automatically surfaces the time-appropriate **Adhkar** (*Morning*, *Post-Salah*, *Evening*, or *Sleep*) with RTL Arabic script, transliteration, English translation, source citation, and tap-to-count haptics.

2. **365 Hadiths**
   - Maps **365 verified authentic Hadiths** across a recurring 365-day calendar cycle (`hadiths.js`).
   - Includes a collapsible, searchable, category-filterable library drawer with direct Quran.com links where applicable.

3. **Hifz 365 (Adaptive 1-Year Memorization Engine)**
   - Pre-maps all **114 Surahs (6,236 Ayahs)** from **Juz 30 → Juz 1** (*An-Nas* upward to *Al-Fatihah*) weighted by Madani Mushaf page density across **313 Sabaq slots** + **52 Friday revision-only consolidation days**.
   - Breaks each daily assignment into 3–4 ayah active-recall blocks, pairs it with spaced-repetition **Sabqi** (`-1d`, `-2d`, `-4d`, `-7d`), and rotates completed Surahs through **Manzil** review.
   - **3-Day Retroactive Window:** Supports logging `Today` through `Today - 3` for offline days; entries older than 3 days lock as read-only.
   - **Tiered Missed-Day Adaptation:**
     - *1 day missed:* Seamless 1-day shift with zero double-loading.
     - *2 days missed:* Triggers a 1-day Sabqi/Manzil consolidation lock before resuming new verses.
     - *3 days to 3+ weeks missed:* Activates a multi-day revision-only Return Protocol and re-anchors the remaining timeline cleanly.

4. **Pillars (Zakat, Fasting & Hajj Simulators)**
   - **Zakat Calculator (2.5%):** Offline net-asset calculator using Gold (85g) or Silver (595g) Nisab thresholds, manual gram-rate inputs, INR/SAR currency toggle, and the 8 Qur'anic recipients (*At-Tawbah 9:60*).
   - **Fasting Tracker:** Tracks Ramadan, 6 of Shawwal, Mondays/Thursdays, White Days (13–15 Hijri), Arafah, and Ashura fasts.
   - **Hajj Saving Simulator:** Calculates savings progress, remaining target, and projected readiness date from monthly contributions.

---

## Technical Architecture

- **Stack:** Vanilla HTML5, CSS3, and ES6+ JavaScript — zero frameworks, zero build step, zero third-party runtime dependencies.
- **Offline PWA (`sw.js`):** Uses a **network-first** caching strategy for core code (`index.html`, `app.js`, `hadiths.js`, `style.css`, `manifest.json`) so GitHub Pages pushes propagate immediately while retaining full offline fallback, and **cache-first** for static icons.
- **Resilient Local Persistence:**
  - Dual-mirrored browser storage (`siratMuslim_v1_state` + `siratMuslim_v1_backup`) with automatic fallback recovery.
  - Versioned schema (`schemaVersion: 3`) with backward-compatible migration for prior `v1`/`v2` backups.
  - Full **JSON Export & Import** built into the top-right Settings modal (`⚙`) for cross-device portability.
- **Timezone Safety:** All calendar logic uses local `YYYY-MM-DD` date arithmetic rather than UTC ISO slicing to avoid midnight boundary drift.

---

## Project Structure

```text
sirat/
├── index.html          # 4-tab mobile-first UI + Settings modal
├── style.css           # Dark theme, responsive grid layout & RTL Arabic typography
├── app.js              # Core state store, prayer/adhkar engine, Hifz 365 scheduler & simulators
├── hadiths.js          # Static offline bank of 365 verified authentic Hadiths
├── sw.js               # Offline-first PWA Service Worker (cache v3.1)
├── manifest.json       # Web App Manifest (installable on Android/iOS/Desktop)
├── favicon.svg         # Vector app icon
├── README.md           # Project documentation
└── icons/              # Standard and maskable PNG icons (32px, 180px, 192px, 512px)
```

---

## Running Locally

Because Service Workers require an HTTP/HTTPS origin, serve the folder with any static server:

```bash
# Using Python
python3 -m http.server 8080

# Or using Node
npx serve .
```

Then open `http://localhost:8080` in your browser.

---

## Deploying to GitHub Pages

1. Upload the contents of the `sirat/` folder directly to the root of your GitHub repository.
2. Go to **Repository Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/(root)`, and click **Save**.
4. Open your live GitHub Pages URL on mobile and select **Add to Home Screen** / **Install App** to use Sirat as a standalone offline PWA.

---

## Privacy & Data Ownership

Sirat makes **zero external API calls**, runs no analytics, and requires no account. All Masjid times, prayer checks, Hifz logs, and financial simulator inputs stay exclusively in your browser's `localStorage` and can be exported to JSON at any time via the `⚙` Settings menu.
