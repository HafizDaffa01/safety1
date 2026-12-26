# Safety1 Priority Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Safety1 safer and emergency-first: 4-tab layout, CPR per age with tempo choices, 112/119, 11 condition guides, age-aware medicine cards, high-contrast mode, and honest medical references.

**Architecture:** Keep pure logic in `js/logika.js` (tested with `node:test`), data in JSON files, DOM wiring in `js/dom.js`, and static structure in `index.html` + `style.css`. No framework, no build step, no AI at runtime.

**Tech Stack:** HTML, CSS, vanilla JavaScript, JSON, Node built-in test runner.

**Spec:** `docs/superpowers/specs/2026-12-26-safety1-prioritas-design.md`

## Global Constraints

- Pure HTML/CSS/JS; no framework, no build, no backend.
- No AI call or API key at runtime.
- Emergency calls only via user action (`tel:112`, `tel:119`), never auto-dial.
- Logika murni must be exported via `module.exports` for Node and attached to `window` for browsers.
- All guide content lives in `data/guides.json`; no per-condition HTML in `index.html`.
- Medical copy is Indonesian, calm, brief, for laypeople; include sources `AHA`, `PMI`, `WHO`, `Kemenkes` and update date `26 Desember 2026`; never claim doctor validation.
- Test command: `node --test test/logika.test.js test/data.test.js test/struktur.test.js`.

## Review Focus

1. User query or red-flag text containing HTML/quotes in ObatPedia must render as text, never execute. Pinned by `escapeHtml` test in Task 1 and use in Task 5.
2. Changing tempo or age while the metronome runs must not double timers; beats must follow the new BPM. Pinned by `beatInterval` tests in Task 1 and restart logic + manual check in Task 5.
3. Missing/unknown guide or medicine fields must not crash; show clear fallback. Pinned by `findGuide` test in Task 1 and data schema tests in Tasks 2–3.
4. Burn timer must stay accurate when the tab is hidden or screen locks. Pinned by `Date.now()` logic + manual check in Task 5.
5. Blocked `localStorage` (private mode) must not break the contrast toggle. Pinned by `try/catch` requirement + manual check in Task 5.

---

### Task 1: Pure logic for CPR guides, BPM, HTML escaping, guide lookup, child warning

**Files:**
- Modify: `js/logika.js`
- Modify: `test/logika.test.js`

**Interfaces:**
- Consumes: existing `norm`, `evaluateAsnt`, `detectRedFlag`, `searchMeds`.
- Produces:
  - `CPR_GUIDES` object keyed `dewasa`, `anak`, `bayi`; each has `label`, `depth`, `technique`, `ratio`, `handsOnly` (strings).
  - `CPR_BPMS = [100, 110, 120]`.
  - `getCprGuide(age: string) -> object` (unknown falls back to `dewasa`).
  - `beatInterval(bpm: number) -> number` (ms, throws `RangeError` outside 100–120).
  - `escapeHtml(text: string) -> string` (escapes `& < > " '`).
  - `findGuide(guides: Array, id: string) -> object | null`.
  - `childDoseWarning(usiaMin: number | null) -> string`.
  - Browser globals added for all of the above.

- [ ] **Step 1: Add failing tests to `test/logika.test.js`**

Append:

```js
const { getCprGuide, beatInterval, escapeHtml, findGuide, childDoseWarning } = require("../js/logika.js");

test("getCprGuide: bayi ±4 cm, rasio 30:2, fallback dewasa", () => {
  const bayi = getCprGuide("bayi");
  assert.match(bayi.depth, /4 cm/);
  assert.equal(bayi.ratio, "30:2");
  assert.match(bayi.handsOnly, /jangan/i);
  assert.equal(getCprGuide("tidak_ada").label, getCprGuide("dewasa").label);
});

test("beatInterval: 100/110/120 BPM dan tolak di luar rentang", () => {
  assert.equal(beatInterval(100), 600);
  assert.equal(beatInterval(110), 545);
  assert.equal(beatInterval(120), 500);
  assert.throws(() => beatInterval(90), RangeError);
});

test("escapeHtml: menetralkan tag dan kutip", () => {
  assert.equal(escapeHtml('<img src=x onerror="a">'), "&lt;img src=x onerror=&quot;a&quot;&gt;");
  assert.equal(escapeHtml("O'Neil & <b>"), "O&#39;Neil &amp; &lt;b&gt;");
});

test("findGuide: ketemu atau null", () => {
  const guides = [{ id: "tersedak", nama: "Tersedak" }];
  assert.equal(findGuide(guides, "tersedak").nama, "Tersedak");
  assert.equal(findGuide(guides, "zzz"), null);
});

test("childDoseWarning: beda untuk usiaMin angka vs null", () => {
  assert.match(childDoseWarning(12), /di bawah 12 tahun/i);
  assert.match(childDoseWarning(null), /Anak:/);
  assert.doesNotMatch(childDoseWarning(null), /di bawah/);
});

test("detectRedFlag: tahan kapital dan tanda baca", () => {
  assert.equal(detectRedFlag("Nyeri Dada!!!"), "nyeri dada");
});
```

- [ ] **Step 2: Run tests to verify failure**

Run: `node --test test/logika.test.js`
Expected: FAIL because new functions are not exported.

- [ ] **Step 3: Implement in `js/logika.js`**

Add `CPR_GUIDES` with these exact safety facts:

| key | label | depth | ratio | handsOnly |
|---|---|---|---|---|
| `dewasa` | `Dewasa` | `5–6 cm` | `30:2` | `Hands-only boleh untuk orang awam; 30:2 jika terlatih.` |
| `anak` | `Anak (1 th–pubertas)` | `±5 cm (sekitar 1/3 tinggi dada)` | `30:2` | `Utamakan 30:2 jika terlatih; hands-only hanya jika tidak terlatih atau tidak yakin.` |
| `bayi` | `Bayi (<1 tahun)` | `±4 cm (sekitar 1/3 tinggi dada)` | `30:2` | `Jangan anggap hands-only sebagai panduan universal untuk bayi; berikan 30:2.` |

Add `technique` explanation per age (adult: two hands center of chest; child: one or two hands; infant: two fingers or two thumbs).

Implement `beatInterval` with `RangeError("BPM harus 100–120")` outside range. Implement `escapeHtml` replacing `&`, `<`, `>`, `"`, `'` (use `&#39;` for apostrophe). Update `evaluateAsnt` messages to mention `112 atau 119` instead of only `112`. Export and attach browser globals: `CPR_GUIDES`, `CPR_BPMS`, `getCprGuide`, `beatInterval`, `escapeHtml`, `findGuide`, `childDoseWarning`.

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test test/logika.test.js`
Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add js/logika.js test/logika.test.js
git commit -m "feat: add CPR, tempo, escaping, and guide helpers"
```

---

### Task 2: Guide data for 11 conditions

**Files:**
- Create: `data/guides.json`
- Delete: `data/wound.json`
- Create: `test/data.test.js`

**Interfaces:**
- Consumes: nothing.
- Produces: JSON array of guides `{ id, nama, ringkas, langkah: string[], redFlag: string[], kapan112: string }`, IDs: `sayat`, `bakar`, `tersedak`, `kejang`, `pingsan`, `mimisan`, `keracunan`, `alergi_berat`, `cedera_kepala`, `patah_tulang`, `sengatan_listrik`.

- [ ] **Step 1: Write failing data test `test/data.test.js`**

```js
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const guides = require("../data/guides.json");
const { findGuide } = require("../js/logika.js");

const IDS = ["sayat", "bakar", "tersedak", "kejang", "pingsan", "mimisan", "keracunan", "alergi_berat", "cedera_kepala", "patah_tulang", "sengatan_listrik"];

test("guides: 11 kondisi lengkap", () => {
  assert.deepEqual(guides.map((g) => g.id).sort(), [...IDS].sort());
  for (const g of guides) {
    assert.ok(g.nama && g.ringkas, g.id);
    assert.ok(Array.isArray(g.langkah) && g.langkah.length >= 3, g.id);
    assert.ok(Array.isArray(g.redFlag) && g.redFlag.length >= 1, g.id);
    assert.ok(typeof g.kapan112 === "string" && g.kapan112.length > 10, g.id);
  }
});

test("guides: luka bakar menyebut 20 menit", () => {
  const bakar = findGuide(guides, "bakar");
  assert.ok(bakar.langkah.join(" ").includes("20 menit"));
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `node --test test/data.test.js`
Expected: FAIL because `data/guides.json` does not exist.

- [ ] **Step 3: Create `data/guides.json` and remove `data/wound.json`**

Write the 11 guides in Indonesian, brief layperson steps. Base on AHA/PMI/WHO/Kemenkes-aligned first aid. Required content points:

- `sayat`: cuci tangan, bilas air mengalir, tekan kasa 10–15 menit, tutup steril, cari bantuan jika dalam/tidak berhenti/infeksi.
- `bakar`: singkirkan sumber panas, lepas perhiasan, bilas air suhu ruang **20 menit**, jangan es/odol/mentega/pasta, tutup longgar, jangan pecahkan lepuh.
- `tersedak`: minta batuk; jika tidak bisa bicara/batuk, abaikan 5 pukulan punggung + 5 hentakan perut (dewasa/anak >1 th); bayi: 5 pukulan punggung + 5 tekanan dada; jangan tarik benda yang tidak terlihat; tak sadar → RJP + 112/119.
- `kejang`: jangan tahan tubuh, jauhkan benda keras, miringkan setelah berhenti, catat waktu, jangan masukkan apa pun ke mulut; 112/119 jika >5 menit, berulang, atau tidak sadar.
- `pingsan`: rebahkan, tinggikan kaki jika tidak dicurigai cedera, longgarkan pakaian, jangan beri minum saat belum sadar penuh, miringkan jika muntah; 112/119 jika tidak segera sadar atau napas abnormal.
- `mimisan`: duduk condong ke depan, jepit cuping hidung 10–15 menit, jangan mendongak, kompres dingin; 112/119 jika >20 menit, setelah cedera kepala, atau banyak.
- `keracunan`: jangan paksa muntah, jangan beri makan/minum jika tidak sadar, simpan kemasan/zat, hubungi 112/119 atau layanan racun/tenaga medis; jika tidak sadar/napas abnormal → posisi pemulihan/RJP.
- `alergi_berat`: hentikan paparan, bantu posisi nyaman, gunakan epinefrin auto-injector jika ada dan terlatih, hubungi 112/119 segera walau membaik; jika napas berhenti → RJP.
- `cedera_kepala`: jangan pindahkan jika curiga cedera leher, hentikan perdarahan dengan kasa, kompres dingin, awasi kesadaran; 112/119 jika pingsan, muntah berulang, bicara kacau, kejang, atau keluar cairan dari hidung/telinga.
- `patah_tulang`: jangan coba luruskan, imobilisasi dengan bidai/sanggahan, kompres dingin, cek sirkulasi; 112/119 jika terbuka, deformitas berat, tidak bisa digerakkan, atau kehilangan rasa.
- `sengatan_listrik`: putus sumber listrik dulu, jangan sentuh korban sebelum aman, hubungi 112/119, cek napas → RJP bila abnormal, rawat luka bakar listrik.

Each guide's `redFlag` lists 1–3 warning signs; `kapan112` is one clear sentence. Delete `data/wound.json`.

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test test/data.test.js test/logika.test.js`
Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add data/guides.json data/wound.json test/data.test.js
git commit -m "feat: add 11 first aid condition guides"
```

---

### Task 3: Enrich medicine data and fix burn-time inconsistency

**Files:**
- Modify: `data/meds.json`
- Modify: `test/data.test.js`

**Interfaces:**
- Consumes: guide test file.
- Produces: each medicine gets `usiaMin` (`integer | null`), `interaksi` (`string[]`), `keDokter` (`string[]`). Meaning of `usiaMin`: minimum age for the adult-dose block; `null` when the entry is not an age-based dose.

- [ ] **Step 1: Add failing tests to `test/data.test.js`**

```js
const meds = require("../data/meds.json");

test("meds: setiap entri punya usiaMin, interaksi, keDokter", () => {
  for (const m of meds) {
    assert.ok(m.usiaMin === null || (Number.isInteger(m.usiaMin) && m.usiaMin > 0), m.name);
    assert.ok(Array.isArray(m.interaksi) && m.interaksi.length > 0, m.name);
    assert.ok(Array.isArray(m.keDokter) && m.keDokter.length > 0, m.name);
  }
});

test("meds: usiaMin pin untuk Paracetamol dan Oralit", () => {
  assert.equal(meds.find((m) => m.name === "Paracetamol").usiaMin, 12);
  assert.equal(meds.find((m) => m.name === "Oralit").usiaMin, null);
});

test("meds: dosis luka bakar konsisten 20 menit", () => {
  const burn = meds.find((m) => /luka bakar/i.test(m.name));
  assert.match(burn.dose, /20 menit/);
  assert.doesNotMatch(burn.dose, /10–15 menit|10-15 menit/);
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `node --test test/data.test.js`
Expected: FAIL because new fields missing and burn dose still says 10–15 menit.

- [ ] **Step 3: Update `data/meds.json`**

For every entry add:
- `usiaMin`: `12` for systemic tablet/mg-dose products (Paracetamol, Ibuprofen, Attapulgite, Antasida, Cetirizine, Loratadine, CTM, Dextromethorphan, Ambroxol/Guaifenesin, Lozenge, Obat Flu Kombinasi, Dimenhydrinate); `null` for Oralit and topical/device entries (minyak, inhaler, antiseptik, NaCl/Rivanol, alkohol, salep luka bakar, plester, krim memar, calamine, tetes mata).
- `interaksi`: 1–2 concise strings per medicine (examples: paracetamol–warfarin/alkohol/produk paracetamol lain; ibuprofen–NSAID lain/warfarin; antasida–tetrasiklin/fluoroquinolon/besi beri jarak 2 jam; CTM–alkohol/sedatif; dextromethorphan–MAOI/SSRI; flu kombinasi–paracetamol/MAOI; antimo–alkohol/sedatif).
- `keDokter`: 1–2 concise red-flag strings per medicine (examples: demam >3 hari, nyeri hebat, BAB hitam, tanda dehidrasi berat, sesak, kehamilan, alergi).

Fix `Salep/Gel Luka Bakar` dose from `±10–15 menit` to `20 menit`.

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test test/data.test.js test/logika.test.js`
Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add data/meds.json test/data.test.js
git commit -m "feat: add medicine age, interaction, and referral data"
```

---

### Task 4: Four-tab emergency-first HTML, contrast theme CSS, static structure test

**Files:**
- Modify: `index.html`
- Modify: `style.css`
- Create: `test/struktur.test.js`

**Interfaces:**
- Consumes: nothing at runtime; static IDs used by Task 5.
- Produces IDs/attributes:
  - Tabs `data-tab` in order `darurat`, `rjp`, `panduan`, `obat`; panels same names; only `darurat` visible by default.
  - Emergency links `tel:112` and `tel:119` in header and Darurat panel.
  - `#contrastToggle` button in header.
  - ASNT IDs unchanged: `asntButtons`, `breathingBox`, `breathNormal`, `breathAbnormal`, `triageResult`, `triageMessage`, `recoveryText`, `call112Link`, `toRjp`, `resetTriage`.
  - Quick jump buttons `[data-guide-jump]` inside Darurat.
  - RJP controls `[data-age="dewasa|anak|bayi"]`, `[data-bpm="100|110|120"]`, `#rjpGuide`, `#rjpDepth`, `#rjpTech`, `#rjpRatio`, `#cprAgeNote`, `#beatDesc`, plus existing `#rjpRing`, `#beatDot`, `#beatCount`, `#metronomeBtn`, `#metronomeReset`, `#stopWhen`, `#aedInfo`.
  - Panduan: `.redflag` checkboxes, `#woundAlert`, `#guideButtons`, `#guideTitle`, `#guideRingkas`, `#guideSteps`, `#guideRedFlags`, `#guideKapan`, `#guideCall`, `#burnBox`, `#burnClock`, `#burnBtn`, `#burnReset`, `#burnDone`.
  - Footer contains `AHA`, `PMI`, `WHO`, `Kemenkes`, `26 Desember 2026`; no claim of doctor validation.

- [ ] **Step 1: Write failing static test `test/struktur.test.js`**

```js
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "style.css"), "utf8");

test("struktur: 4 tab urut dan default darurat", () => {
  const tabs = [...html.matchAll(/data-tab="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(tabs, ["darurat", "rjp", "panduan", "obat"]);
  assert.match(html, /<section data-panel="darurat"(?![^>]*hidden)/);
  assert.match(html, /<section data-panel="rjp"[^>]*hidden/);
});

test("struktur: tombol 112 dan 119 ada", () => {
  assert.match(html, /href="tel:112"/);
  assert.match(html, /href="tel:119"/);
});

test("struktur: kontrol kontras, RJP, panduan ada", () => {
  for (const token of [
    'id="contrastToggle"',
    'data-age="dewasa"', 'data-age="anak"', 'data-age="bayi"',
    'data-bpm="100"', 'data-bpm="110"', 'data-bpm="120"',
    'id="guideButtons"', 'id="guideSteps"', 'id="burnBox"',
    'data-guide-jump="tersedak"',
  ]) assert.ok(html.includes(token), token);
});

test("struktur: footer memuat sumber dan tanggal", () => {
  for (const token of ["AHA", "PMI", "WHO", "Kemenkes", "26 Desember 2026"]) {
    assert.ok(html.includes(token), token);
  }
});

test("css: tema kontras tinggi dan reduced motion ada", () => {
  assert.match(css, /\[data-contrast="high"\]/);
  assert.match(css, /prefers-reduced-motion/);
});
```

- [ ] **Step 2: Run test to verify failure**

Run: `node --test test/struktur.test.js`
Expected: FAIL because HTML still has old 4 tabs and missing controls.

- [ ] **Step 3: Rewrite `index.html` structure and `style.css` additions**

- Change tabs to `Darurat | RJP | Panduan | Obat`; first panel `data-panel="darurat"` not hidden; others hidden.
- Darurat panel: heading, prominent 112 and 119 buttons, fallback message ("Jika 112/119 tidak tersambung, hubungi nomor darurat rumah sakit atau ambulans setempat."), ASNT block (moved from old Triase), guide shortcut cards for at least `tersedak`, `kejang`, `pingsan`, `keracunan`, `alergi_berat`, `mimisan`, `cedera_kepala`, `patah_tulang`, `sengatan_listrik` with `data-guide-jump`.
- RJP panel: title `RJP — Dewasa, Anak, Bayi`, age buttons, BPM buttons, dynamic fields (`#rjpDepth`, `#rjpTech`, `#rjpRatio`, `#cprAgeNote`, `#beatDesc`), ring/metronome controls, `#stopWhen` list, `#aedInfo` text, static hand-position SVG illustration (`aria-hidden="true"` decorative + text alternative).
- Panduan panel: red flag fieldset kept, `#guideButtons`, guide detail card, Burn Timer 20 menit.
- Obat panel: updated intro explaining label-based, not diagnosis, child warning.
- Header: add `#contrastToggle` (label "Kontras tinggi", `aria-pressed="false"`), 112 and 119 links.
- Footer: sources, date, disclaimer.
- CSS: add prototype for `html[data-contrast="high"]` overriding tokens to black/white/high-contrast red and yellow focus; use `.emergency-cta` for big call buttons; keep touch targets ≥48 px; keep red only for emergency/danger; support `--beat-dur` in `.rjp-ring::before` animation duration; ensure mobile layout works at 360 px.

- [ ] **Step 4: Run test to verify pass**

Run: `node --test test/struktur.test.js`
Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add index.html style.css test/struktur.test.js
git commit -m "feat: redesign HTML into emergency-first four-tab layout"
```

---

### Task 5: Wire DOM behavior for tabs, contrast, guides, CPR per age, and medicine cards

**Files:**
- Modify: `js/dom.js`
- Modify: `style.css` (only small fixes found during manual check)

**Interfaces:**
- Consumes: helpers from Task 1 (`evaluateAsnt`, `detectRedFlag`, `searchMeds`, `getCprGuide`, `beatInterval`, `escapeHtml`, `findGuide`, `childDoseWarning`, `CPR_BPMS`), data from Tasks 2–3, HTML IDs from Task 4.
- Produces: interactive page; no new exported functions.

- [ ] **Step 1: Update `loadData`**

Fetch only `data/guides.json` and `data/meds.json`; set `MEDS` and `GUIDES`; call `initDom()`. If fetch fails, show a visible error message in `#medResult` or `#guideButtons` instead of leaving the page dead.

- [ ] **Step 2: Contrast preference**

On init read `localStorage.getItem("safety1-contrast")` inside `try/catch`; apply `document.documentElement.dataset.contrast = "high"` or delete it; set `#contrastToggle` `aria-pressed`. On click toggle and persist inside `try/catch`; toggle must still work if storage throws.

- [ ] **Step 3: Tabs and emergency ASNT**

- Tab click sets `aria-pressed` and panel `hidden` as before; default stays Darurat.
- `showTab(name)` helper reused by `#toRjp` and `[data-guide-jump]`.
- `[data-guide-jump]`: `showTab("panduan")`, select that guide, scroll/focus `#guideTitle`.
- ASNT logic unchanged except messages now mention 112 atau 119; `resetTriage` also resets breathing box.
- `#call112Link` text `Hubungi 112 / 119 sekarang` and remains a `tel:112` link; add a second 119 link in result row.

- [ ] **Step 4: RJP state, metronome, and guide rendering**

- State `age = "dewasa"`, `bpm = 110`, `ctx`, `timer`, `beat`.
- `renderRjp()`: set `aria-pressed` for age/bpm buttons; fill `#rjpDepth`, `#rjpTech`, `#rjpRatio`, `#cprAgeNote` from `getCprGuide(age)`; fill `#beatDesc` with `Satu ketukan tiap 60 ÷ ${bpm} = ${ms} ms`; set `#rjpRing.style.setProperty("--beat-dur", ms + "ms")`.
- Metronome start: create/resume AudioContext, immediate `ketuk()`, `timer = setInterval(ketuk, beatInterval(bpm))`. Stop: `clearInterval(timer)`, suspend context, reset button text, add `paused`.
- Changing BPM while running: `clearInterval(timer)` then restart `setInterval` with new interval **without double timers**; keep beat count.
- Changing age updates guide fields without stopping metronome.
- Fill `#stopWhen` and `#aedInfo` from spec content once on init.
- Reset: stop, beat = 0, update `#beatCount`.

- [ ] **Step 5: Guide rendering and burn timer**

- Render picker buttons from `GUIDES` into `#guideButtons`; default `sayat`.
- `renderGuide(id)`: `findGuide(GUIDES, id)`; if null show "Panduan tidak ditemukan."; else fill `#guideTitle`, `#guideRingkas`, `#guideSteps` list, `#guideRedFlags` list, `#guideKapan`, `#guideCall` message. Toggle `#burnBox` only for `id === "bakar"`.
- Red flag checkbox handler unchanged.
- Burn timer unchanged (uses `Date.now()`), 20 minutes, works when tab hidden.

- [ ] **Step 6: Medicine cards**

- Red flag message uses `escapeHtml(q)` and `escapeHtml(flag)`.
- Card fields:
  - Name/category.
  - If `usiaMin !== null`: `<p><strong>Dewasa (≥{usiaMin} tahun):</strong> {dose} — ikuti label kemasan.</p>` else `<p><strong>Aturan pakai:</strong> {dose} — ikuti label kemasan.</p>`.
  - `<p class="child-note">{childDoseWarning(m.usiaMin)}</p>`.
  - `Peringatan:`, `Hindari bila:`, `Interaksi:`, `Hubungi tenaga medis bila:` sections.
- All data fields rendered through `escapeHtml` to keep injection risk low even though JSON is trusted.
- Empty query shows hint; no match shows existing "Jangan tebak obat" message.

- [ ] **Step 7: Manual verification in browser**

Run: `python3 -m http.server 8000` then open `http://localhost:8000`.
Check:
- Tab Darurat first; 112 and 119 links visible without scrolling at 360 px width.
- ASNT → Tidak Respon → napas abnormal → RJP button switches to RJP and focuses start button.
- RJP: choose Bayi → depth shows ±4 cm, ratio 30:2, note says don't treat hands-only as universal; start metronome → change 110 to 120 → tempo speeds up, only one beep per beat (no double beep).
- Panduan: all 11 buttons; "Tersedak" shows steps; "Luka bakar" shows timer; timer keeps counting after switching tab for 10 seconds and back.
- Obat: search `demam` shows Paracetamol with adult dose and child warning; search `<img src=x onerror=alert(1)>` displays as text and does not execute; search `nyeri dada` locks results and shows call links.
- Contrast toggle switches theme and persists after refresh; no console error even if localStorage disabled (test in private window if easy).
- Keyboard: Tab reaches skip link, tabs, controls; focus visible.

- [ ] **Step 8: Run all automated tests**

Run: `node --test test/logika.test.js test/data.test.js test/struktur.test.js`
Expected: all PASS.

- [ ] **Step 9: Commit**

```bash
git add js/dom.js style.css
git commit -m "feat: wire emergency-first UI, CPR per age, guides, and medicine cards"
```

---

### Task 6: Update documentation for the new structure

**Files:**
- Modify: `README.md`
- Modify: `docs/belajar.md`

**Interfaces:**
- Consumes: final structure from Tasks 1–5.
- Produces: docs matching 4 tabs, 11 guides, CPR per age/tempo, meds fields, test command.

- [ ] **Step 1: Update `README.md`**

Update feature list: `Darurat (ASNT + 112/119)`, `RJP per usia (100/110/120 BPM)`, `Panduan 11 kondisi + Burn Timer`, `ObatPedia`. Update file table (`data/guides.json` replaces `data/wound.json`; test list includes `data.test.js`, `struktur.test.js`). Update test command to `node --test test/logika.test.js test/data.test.js test/struktur.test.js`. State sources and honest validation status.

- [ ] **Step 2: Update `docs/belajar.md`**

Explain the new `CPR_GUIDES`/`getCprGuide`/`beatInterval`, guides JSON rendering, medicine fields, contrast toggle, and updated demo flow for the video. Replace old 110-only and 4-module explanations.

- [ ] **Step 3: Verify docs have no stale references**

Run: `grep -R "wound.json\|10–15 menit\|110 BPM" README.md docs/belajar.md index.html js data 2>/dev/null`
Expected: only intentional historical notes (ideally none in app files; `110` may remain as a BPM choice).

- [ ] **Step 4: Run all tests**

Run: `node --test test/logika.test.js test/data.test.js test/struktur.test.js`
Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add README.md docs/belajar.md
git commit -m "docs: update Safety1 docs for new emergency layout"
```

---

### Task 7: Final verification pass and handoff notes

**Files:**
- Modify: only files with issues found; otherwise none.

- [ ] **Step 1: Run full automated suite**

Run: `node --test test/logika.test.js test/data.test.js test/struktur.test.js`
Expected: all PASS, zero failures.

- [ ] **Step 2: Check static assets and broken references**

Run: `grep -R "data/wound.json\|wound.json" index.html js data README.md docs/belajar.md`
Expected: no matches.

- [ ] **Step 3: Re-run the manual browser checklist from Task 5 Step 7 at 360 px and desktop width.**

Record any failures in the final summary; fix and re-run tests if code changed.

- [ ] **Step 4: Commit only if fixes were made**

```bash
git add -A
git commit -m "fix: address final verification findings"
```

---

### Task 8 (conditional, stretch): Offline service worker

**Condition:** Only start if Tasks 1–7 are done, automated tests pass, and manual browser check has no blocking issues. If skipped, note it in the final summary as future work.

**Files:**
- Create: `sw.js`
- Modify: `js/dom.js` (register service worker after load)
- Modify: `README.md` (mention offline)

**Interfaces:**
- Consumes: app shell files `index.html`, `style.css`, `js/logika.js`, `js/dom.js`, `data/guides.json`, `data/meds.json`.
- Produces: cache-first service worker with versioned cache name.

- [ ] **Step 1: Create `sw.js`**

Cache name `safety1-v1`; on `install` cache the 6 shell files and `skipWaiting()`; on `activate` delete old caches and `clients.claim()`; on `fetch` respond from cache, fall back to network then cache response for same-origin GET.

- [ ] **Step 2: Register in `js/dom.js`**

After `initDom()`, if `"serviceWorker" in navigator`, call `navigator.serviceWorker.register("sw.js")` inside `try/catch` (ignore failures). Do not block UI.

- [ ] **Step 3: Manual offline verification**

Serve with `python3 -m http.server 8000`, load once, then in browser devtools set Network to Offline and reload. Expected: page loads, tabs work, guides and meds available, emergency links remain usable (phone app handles call). Test that updating `safety1-v1` to `v2` replaces cache after reload.

- [ ] **Step 4: Run all tests**

Run: `node --test test/logika.test.js test/data.test.js test/struktur.test.js`
Expected: all PASS.

- [ ] **Step 5: Commit**

```bash
git add sw.js js/dom.js README.md
git commit -m "feat: add offline cache for app shell and data"
```
