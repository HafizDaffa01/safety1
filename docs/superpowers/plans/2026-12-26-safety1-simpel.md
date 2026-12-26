# Safety1 Simpel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pangkas Safety1 jadi 4 tab (Triase, RJP, Luka, ObatPedia) tanpa Latihan/KOMPAK/Info/service worker, perbaiki `data/meds.json`, dan tulis panduan belajar `docs/belajar.md`.

**Architecture:** Pure HTML/CSS/JS. `js/logika.js` = fungsi murni + data kasus kecil (diuji Node lewat `test/logika.test.js`). `js/dom.js` = wiring DOM, ambil `data/meds.json` & `data/wound.json` via `fetch`. `index.html` 4 tab. `style.css` dipangkas.

**Tech Stack:** HTML, CSS, vanilla JS, Node built-in test runner.

**Spec:** `docs/superpowers/specs/2026-12-26-safety1-simpel-design.md`

## Global Constraints

- Tanpa framework, tanpa build, tanpa dependency.
- `data/meds.json` harus valid JSON; isi katalog (24 obat) tidak diubah.
- Tidak ada lagi referensi `LATIHAN`, `KOMPAK`, `Info`, `sw.js`, `serviceWorker`.
- Tampilan/warna/desain dipertahankan.

---

### Task 1: Logika murni + test

**Files:**
- Modify: `js/logika.js`
- Create: `test/logika.test.js`
- Delete: `test/latihan.test.js`

**Interfaces:**
- Produces: `evaluateAsnt(level, breathing)`, `detectRedFlag(text)`, `searchMeds(meds, query)` (array obat yang cocok; semua kata query harus ada di nama+kata kunci; query kosong → `[]`), `KOMPAK`-free exports `{ evaluateAsnt, detectRedFlag, searchMeds }` + global `window.*` sama.

- [ ] **Step 1: Write failing test `test/logika.test.js`**: test evaluateAsnt awas / abnormal / normal, detectRedFlag, searchMeds("paracetamol"), searchMeds("demam"), searchMeds("") → [].
- [ ] **Step 2: Run** `node --test test/logika.test.js` → FAIL (`searchMeds` belum ada / latihan test masih ada).
- [ ] **Step 3: Rewrite `js/logika.js`**: hanya RED_FLAGS, norm, detectRedFlag, evaluateAsnt, searchMeds + exports. Hapus KOMPAK_LABELS, formatKompak, LATIHAN_CASES, urutanLatihan, gradeLatihan.
- [ ] **Step 4: Fix `data/meds.json`** (hapus `\` nyasar di baris 56) dan hapus `test/latihan.test.js`.
- [ ] **Step 5: Run** `node --check js/logika.js && node --test test/logika.test.js` → PASS semua.
- [ ] **Step 6: Commit**.

### Task 2: HTML 4 tab

**Files:** Modify `index.html`.
- Hapus nav+panel Latihan, panel KOMPAK, panel Info; hapus badge offline; hapus script SW (tidak ada).
- Footer: `Safety1 · 112 darurat · Alat bantu P3K, bukan pengganti tenaga medis.`
- Pertahankan id/kelas yang dipakai Triase, RJP, Luka, Obat.
- Hapus 3 script/elemen yang tidak terpakai; pastikan `script src="js/logika.js"` lalu `js/dom.js`.
- Verify: `grep -nE "latihan|kompak|data-panel=\"info\"|sw.js|offlineBadge" index.html` → kosong; 4 tombol tab.
- Commit.

### Task 3: DOM 4 tab

**Files:** Modify `js/dom.js`.
- Pertahankan: tab, triase, metronom (`setInterval` 545ms), luka + burn timer, obat live search (`searchMeds`).
- Hapus: badge online/offline, latihan block, KOMPAK block, fallback, registrasi SW, `loadData` cukup fetch 2 JSON lalu `initDom`.
- Verify: `node --check js/dom.js && node --test test/logika.test.js` → PASS; grep `latihan|kompak|serviceWorker|offlineBadge` di `js/dom.js` → kosong.
- Commit.

### Task 4: CSS + hapus sw.js + README + docs/belajar.md

**Files:** Modify `style.css`, `README.md`; Delete `sw.js`; Create `docs/belajar.md`.
- `style.css`: hapus aturan `.lat-progress`, `.kompak-*`, `@media print`, `.kompak-fallback`, `#kompakStatus`, `.badge`/`.top-actions` bila tak terpakai (biarkan `.call112`), `.med-card` tetap.
- `README.md`: 4 tab, tanpa klaim offline, tanpa sw.js, tanpa KOMPAK.
- `docs/belajar.md`: penjelasan tiap blok kode (HTML/CSS/JS) + contoh jawaban Q&A final.
- Verify: `git ls-files | grep -c sw.js` → 0; `grep -RniE "kompak|latihan|service worker" index.html js README.md style.css` → kosong; test PASS.
- Commit.

### Task 5: Smoke test

- Jalankan `python3 -m http.server 8000` (background), cek HTTP 200 untuk `/`, `/js/logika.js`, `/js/dom.js`, `/data/meds.json`, `/data/wound.json`; grep tidak ada referensi hilang; node check semua JS; test PASS.
- Update ledger, final review (self-review), finishing.
