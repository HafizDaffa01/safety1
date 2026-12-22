# Safety1 Latihan + Bukti Pengguna Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tambah tab Latihan 3 skenario yang menilai langkah ASNT→napas→tindakan memakai `evaluateAsnt`, hapus AI BYOK dari produk, catat bukti pilot 3–5 pengguna nyata, dan siapkan bahan video/Q&A agar Safety1 siap kirim 3 Jan 2027.

**Architecture:** Logika murni latihan (`LATIHAN_CASES`, `urutanLatihan`, `gradeLatihan`) ditambahkan di bagian pure `app.js` di atas DOM dan diexport lewat pola `module.exports` yang sudah ada, sehingga bisa diuji Node tanpa browser. UI Latihan adalah tab DOM baru yang hanya memanggil fungsi murni itu; data sesi (urutan, skor, waktu mulai) disimpan di variabel memori. Penghapusan BYOK adalah penghapusan bersih (panel HTML, blok fetch, `parseAssessment`, selector CSS `.ai-box`), bukan feature-flag.

**Tech Stack:** Pure HTML/CSS/JS, no framework, no build. Test: Node built-in test runner (`node --test`), Web Audio (sudah ada, tidak diubah), Service Worker cache-first (sudah ada, versi cache di-bump).

**Spec:** `docs/superpowers/specs/2026-12-22-safety1-latihan-design.md`

## Global Constraints

- Pure HTML/CSS/JS tanpa framework dan tanpa build; file inti `index.html`, `style.css`, `app.js`, `sw.js`.
- Slogan produk persis: "Deterministik & offline — jalan tanpa AI, jaringan, atau API key." (menggantikan "AI-assisted, never AI-dependent" di `index.html`, `README.md`, dan tab Info)
- Tidak ada AI BYOK/server AI, peta BMKG, akun pengguna, server, persistensi baru, atau database obat baru.
- Perilaku modul lama tidak berubah: triase ASNT, metronom RJP 110 BPM, panduan luka statis + Burn Timer 20 menit, ObatPedia dengan kunci red-flag ke 112, KOMPAK localStorage, panggilan darurat hanya lewat `tel:112`.
- Latihan persis 3 kasus: `sadar` (level `awas`, breathing `null`, tindakan `pantau`), `pingsan-napas-normal` (level `suara`, breathing `normal`, tindakan `recovery112`), `tidak-respon` (level `tidak_respon`, breathing `abnormal`, tindakan `cpr112`).
- Skor per kasus: 1 poin level ASNT, 1 poin napas (hanya bila kasus punya napas; kasus `sadar` maks 2), 1 poin tindakan; maks kasus lain 3. Timer hanya durasi total sesi yang ditampilkan, tanpa penalti timeout dan tanpa kegagalan karena waktu.
- Semua teks kasus dan feedback adalah string statis internal; tidak ada HTML dari pengguna yang dirender (feedback wajib `textContent`).
- Deadline kirim karya 3 Januari 2027, 23.59 WIB; klaim pilot di README/video harus sama persis dengan catatan di `docs/pilot.md` (jumlah peserta apa adanya, termasuk bila kurang dari 3).

## Review Focus

- Pengguna memilih `awas` pada kasus parah: UI tidak boleh menanyakan napas untuk kasus `sadar`, dan `gradeLatihan` kasus `sadar` dengan tindakan `cpr112` harus skor 1/maks 2 dengan `tindakanBenar: "pantau"` — diuji di Task 1, perilaku tidak bertanya napas diverifikasi manual di Task 3.
- Pengguna menjawab napas normal pada kasus `tidak-respon` tetapi memilih `cpr112`: poin napas hilang, poin tindakan tetap dinilai terhadap jawaban benar (`cpr112` karena napas kasusnya abnormal) dan feedback menyebut napas yang benar — diuji di Task 1.
- `gradeLatihan` menerima kasus tak dikenal (bug pemanggil): harus throw `Error` berisi "kasus tidak dikenal", bukan skor diam-diam — diuji di Task 1.
- Pengguna offline setelah app shell berubah: cache lama tidak boleh menyajikan HTML/JS versi BYOK — Service Worker di-bump ke `safety1-vanila-v3` dan smoke offline di Task 5.
- Klaim bukti dikarang atau jumlah peserta README tidak sama dengan catatan pilot — Task 4 menolak selesai bila angka tidak cocok; Task 5 memeriksa ulang.

---

### Task 1: Logika murni latihan + test

**Files:**
- Modify: `app.js:40-50` (tambah di atas blok `parseAssessment`, export diperluas di baris `module.exports` yang ada; penghapusan `parseAssessment` sendiri di Task 2)
- Create: `test/latihan.test.js`

**Interfaces:**
- Consumes: `evaluateAsnt(level, breathing)` — `app.js:9-16`, mengembalikan `{emergency, cpr, call112, recoveryPosition, message}`.
- Produces:
  - `LATIHAN_CASES`: array 3 objek `{id, teks, level, breathing, action}` persis nilai di Global Constraints; `teks` kasus `sadar` = "Temanmu jatuh dari tangga, sekarang duduk sadar dan menjawab dengan jelas.", `pingsan-napas-normal` = "Korban hanya bergerak saat kamu panggil pelan. Dadanya naik-turun teratur selama kamu amati 10 detik.", `tidak-respon` = "Korban tidak bergerak saat dipanggil dan disentuh. Dadanya tidak naik-turun — napasnya tidak normal."
  - `urutanLatihan(rng = Math.random)`: salinan id kasus teracak Fisher–Yates (loop `i` dari `n-1` turun ke 1, `j = Math.floor(rng() * (i + 1))`, tukar) — mengembalikan array id.
  - `gradeLatihan(kasus, jawaban)`: `kasus` = satu objek dari `LATIHAN_CASES`, `jawaban` = `{level, breathing, action}` dengan `action` ∈ `"pantau" | "recovery112" | "cpr112"`. Mengembalikan `{skor, maks, benar: {level, napas, tindakan}, tindakanBenar}`; `benar.napas` = `null` dan tidak dihitung ke `maks` bila `kasus.breathing === null`; `tindakanBenar` diturunkan dari `evaluateAsnt(kasus.level, kasus.breathing)` (`cpr → "cpr112"`, `recoveryPosition → "recovery112"`, selain itu `"pantau"`). Bila `kasus` falsy atau `kasus.id` tidak ada di `LATIHAN_CASES`, throw `new Error("kasus tidak dikenal")`.

- [ ] **Step 1: Write the failing test**

Buat `test/latihan.test.js` (Node built-in test, pola CommonJS seperti `module.exports` di `app.js`):

```js
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { LATIHAN_CASES, urutanLatihan, gradeLatihan } = require("../app.js");
const kasus = (id) => LATIHAN_CASES.find((k) => k.id === id);

test("urutanLatihan dengan rng nol deterministik", () => {
  assert.deepEqual(urutanLatihan(() => 0), ["pingsan-napas-normal", "tidak-respon", "sadar"]);
});

test("jawaban sempurna kasus tidak-respon skor 3/3", () => {
  const g = gradeLatihan(kasus("tidak-respon"), { level: "tidak_respon", breathing: "abnormal", action: "cpr112" });
  assert.equal(g.skor, 3); assert.equal(g.maks, 3);
  assert.deepEqual(g.benar, { level: true, napas: true, tindakan: true });
  assert.equal(g.tindakanBenar, "cpr112");
});

test("napas salah pada kasus tidak-respon menghilangkan poin napas saja", () => {
  const g = gradeLatihan(kasus("tidak-respon"), { level: "tidak_respon", breathing: "normal", action: "cpr112" });
  assert.equal(g.skor, 2); assert.equal(g.benar.napas, false); assert.equal(g.benar.tindakan, true);
});

test("kasus sadar tanpa napas: tindakan cpr112 salah, maks 2", () => {
  const g = gradeLatihan(kasus("sadar"), { level: "awas", breathing: null, action: "cpr112" });
  assert.equal(g.skor, 1); assert.equal(g.maks, 2);
  assert.equal(g.benar.napas, null); assert.equal(g.tindakanBenar, "pantau");
});

test("kasus tak dikenal throw", () => {
  assert.throws(() => gradeLatihan(null, {}), /kasus tidak dikenal/);
  assert.throws(() => gradeLatihan({ id: "ngasal" }, {}), /kasus tidak dikenal/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/latihan.test.js`
Expected: FAIL — `LATIHAN_CASES`/`urutanLatihan`/`gradeLatihan` undefined.

- [ ] **Step 3: Implement LATIHAN_CASES, urutanLatihan, gradeLatihan**

Di `app.js` bagian pure (sebelum `parseAssessment`), terapkan signature dan nilai persis dari Interfaces. `gradeLatihan` tidak menebak: validasi kasus dulu (throw), poin = jumlah boolean benar, `maks = 2 + (kasus.breathing ? 1 : 0)`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test test/latihan.test.js`
Expected: PASS (5 test).

- [ ] **Step 5: Commit**

```bash
git add app.js test/latihan.test.js
git commit -m "feat: pure latihan logic + tests"
```

### Task 2: Hapus AI BYOK dari produk + ganti slogan

**Files:**
- Modify: `index.html:6-7` (meta description), `index.html:18` (tagline header), `index.html:93` (sub Luka), `index.html:111-123` (hapus box AI), `index.html:172-180` (teks Info), `index.html:188` (footer tidak berubah kecuali bila menyebut AI)
- Modify: `app.js:41-48` (hapus `parseAssessment`), `app.js:50` (export tanpa `parseAssessment`), `app.js:143-198` (hapus blok AI BYOK: `aiCfg`, `localStorage "safety1-ai"`, handler foto, handler `#aiBtn`)
- Modify: `style.css:46-47` (hapus selector `.ai-box` dari daftar input; hapus aturan `.ai-box label...`)
- Modify: `README.md:3,27-30`

**Interfaces:**
- Consumes: tidak ada (penghapusan).
- Produces: tidak ada `#aiBase`, `#aiKey`, `#aiModel`, `#aiPhoto`, `#aiBtn`, `#aiResult`, `#aiStatus` di DOM; tidak ada `parseAssessment` di export; panduan luka statis (`WOUND`, red-flag, Burn Timer) tetap berfungsi tanpa jaringan (perilaku `app.js` blok Luka yang tersisa).

Copy persis yang menggantikan teks lama:
- Tagline header (`index.html:18`): `Deterministik & offline — jalan tanpa AI, jaringan, atau API key.`
- Sub Luka: `Panduan statis selalu bisa dibuka, termasuk offline. Cek tanda bahaya dulu.`
- Paragraf prinsip Info: `“Deterministik & offline.” Jalur kritis — triase, cek napas, RJP 112, KOMPAK — berjalan tanpa AI, jaringan, atau API key. Versi ini sengaja hanya empat file vanilla agar bisa dijelaskan baris per baris di Q&A; panduan luka statis membuka Burn Timer langsung.`
- Daftar "sengaja tidak ada" di Info hanya berisi butir peta: `Peta gempa BMKG (butuh jaringan; versi ini offline-first).` (butir AI dihapus)
- Meta description (`index.html:7`) persis: `<meta name="description" content="Triase ASNT, metronom RJP 110 BPM, panduan luka, ObatPedia, form KOMPAK, dan latihan skenario. Pure HTML/CSS/JS, bisa offline.">`
- `README.md:3` dan prinsip di `README.md:27-30` memakai slogan persis di Global Constraints; kata "RJP 112" di README diperbaiki menjadi "RJP 110 BPM".

- [ ] **Step 1: Write the failing check**

```bash
grep -RniE "aiBase|aiKey|aiModel|aiPhoto|chat/completions|parseAssessment|AI-assisted|Base URL" index.html app.js style.css README.md
```
Expected: masih menemukan kecocokan (check gagal = kondisi awal terkonfirmasi).

- [ ] **Step 2: Hapus blok AI BYOK dan perbarui copy**

Hapus rentang persis di Files; terapkan copy persis di Interfaces. Jangan menyentuh blok Luka statis, Burn Timer, ObatPedia, KOMPAK, triase, atau metronom.

- [ ] **Step 3: Run checks to verify clean**

Run: `node --check app.js && node --test test/latihan.test.js`
Expected: PASS keduanya. Lalu ulangi grep Step 1.
Expected: tidak ada output (exit 1 dari grep = bersih).

- [ ] **Step 4: Commit**

```bash
git add index.html app.js style.css README.md
git commit -m "feat: remove AI BYOK, offline-first slogan"
```

### Task 3: UI tab Latihan

**Files:**
- Modify: `index.html:26-33` (tambah tombol tab `data-tab="latihan"` berlabel `Latihan` setelah tombol RJP)
- Modify: `index.html` setelah section RJP (sebelum section Luka): section baru `data-panel="latihan"`
- Modify: `app.js` blok DOM — sisipkan setelah listener Burn Timer (`$("#burnReset")...`, kini di akhir blok Luka) dan sebelum penutup blok `if (typeof document !== "undefined")`

**Interfaces:**
- Consumes: `LATIHAN_CASES`, `urutanLatihan(rng)`, `gradeLatihan(kasus, jawaban)` dari Task 1; pola tab yang ada (`[data-tab]`/`[data-panel]`, `showTab`).
- Produces: elemen dengan id persis berikut (semula `hidden` kecuali yang disebut):
  - `#latihanStart` (tombol "Mulai latihan"; setelah mulai menjadi "Ulangi latihan" di panel hasil)
  - `#latihanBox`, `#latihanJudul` (mis. "Kasus 1 dari 3"), `#latihanTeks`, `#latihanTimer` (output durasi `MM:SS`)
  - `#latihanLevels` berisi 4 tombol `data-level` (`awas`, `suara`, `nyeri`, `tidak_respon`) — label sama dengan tombol triase di `index.html:41-44`
  - `#latihanNapas` berisi `#latihanNapasNormal` ("Napas normal") dan `#latihanNapasAbnormal` ("Tidak bernapas normal / ragu"); disembunyikan untuk kasus `sadar`
  - `#latihanTindakan` berisi 3 tombol `data-action="pantau|recovery112|cpr112"` dengan label persis: "Pantau saja, tidak perlu 112 sekarang" / "Hubungi 112 + posisi pemulihan" / "Hubungi 112 + mulai RJP 110 BPM"
  - `#latihanFeedback` (`aria-live="polite"`, diisi via `textContent` saja), `#latihanSkor` (output teks "Skor: X/Y"), `#latihanBerikutnya` (tombol "Kasus berikutnya" / "Lihat hasil"), dan `#latihanHasil` berisi ringkasan akhir + tombol ulangi.
- Alur state (variabel lokal): `urutan`, `indeks`, `skor`, `maks`, `mulaiPada`, `timerId`, `jawaban {level, breathing, action}`. Klik level: bila kasus `level === "awas"` langsung tampilkan `#latihanTindakan` dengan `breathing = null`; selain itu tampilkan `#latihanNapas`. Klik napas: tampilkan `#latihanTindakan`. Klik tindakan: panggil `gradeLatihan`, akumulasi skor, tampilkan feedback berisi kata "Benar"/"Kurang tepat" per langkah (level, napas bila ada, tindakan) dan tindakan benarnya, sembunyikan pilihan, tampilkan `#latihanBerikutnya`. Klik berikutnya pada kasus terakhir: hentikan timer, tampilkan `#latihanHasil` dengan skor akhir dan waktu total dari helper format lokal di blok Latihan (tidak memakai `clock()` milik Burn Timer supaya blok ini tidak terikat urutan definisi blok Luka).

- [ ] **Step 1: Write the failing check**

```bash
grep -n "latihanStart\|LATIHAN_CASES\|data-panel=\"latihan\"" index.html app.js
```
Expected: tidak menemukan panel Latihan (check gagal = kondisi awal).

- [ ] **Step 2: Implement section + state machine Latihan**

Tambahkan markup dan handler persis Interfaces. Pakai ulang kelas yang ada (`.box`, `.grid2`, `.danger-btn`, `.primary-btn`, `.ghost-btn`); perubahan `style.css` hanya bila `#latihanTimer` butuh gaya — pakai elemen `output` yang sudah terstyle. Jangan memakai `innerHTML` di blok Latihan.

- [ ] **Step 3: Verify syntax + test logic tetap jalan**

Run: `node --check app.js && node --test test/latihan.test.js`
Expected: PASS keduanya.

- [ ] **Step 4: Smoke manual alur benar dan salah**

Run: `python3 -m http.server 8000` lalu buka `http://localhost:8000`, tab Latihan.
Expected (cek satu per satu): (a) kasus `sadar` tidak menampilkan pilihan napas; (b) jalur salah — level `awas` pada kasus `tidak-respon`, napas `normal`, tindakan `pantau` — feedback menyebut ketiga langkah kurang tepat dan tindakan benar "Hubungi 112 + mulai RJP 110 BPM", skor kasus 0; (c) selesaikan 3 kasus, hasil akhir menampilkan skor dan waktu total, tombol ulangi mengacak ulang; (d) tab Triase/RJP/Luka/Obat/KOMPAK/Info tetap berfungsi.

- [ ] **Step 5: Commit**

```bash
git add index.html app.js style.css
git commit -m "feat: latihan tab UI"
```

### Task 4: Bukti pilot pengguna nyata + README

**Files:**
- Create: `docs/pilot.md`
- Modify: `README.md` (tambah bagian fitur Latihan dan ringkasan hasil pilot)

**Interfaces:**
- Consumes: aplikasi berjalan dari Task 3 (link lokal `http://localhost:8000` atau tautan proyek yang dibagikan ke peserta uji).
- Produces: `docs/pilot.md` dengan satu baris per peserta uji dan kolom persis: `Tanggal | Peran peserta (teman/PMR/guru UKS/keluarga) | Skenario selesai (triase ya/tidak, latihan ya/tidak) | Waktu latihan | Kesalahan | Catatan/kutipan (izin peserta)`. Ringkasan di README hanya boleh memakai angka yang ada di file ini: jumlah peserta `n`, jumlah menyelesaikan latihan, waktu rata-rata, kesalahan terbanyak.

Protokol uji (ditulis di kepala `docs/pilot.md`): peserta diberi satu kalimat tugas ("Ada teman jatuh dan tidak sadar — pakai aplikasi ini"), penguji tidak membantu soal langkah (hanya soal teknis seperti tombol tidak ditemukan), lalu mencatat hasil sebenarnya. Target 3–5 peserta; bila hanya tercapai lebih sedikit atau nol, file mencatat apa adanya dan README tidak mengklaim lebih.

- [ ] **Step 1: Create template pilot**

Buat `docs/pilot.md` berisi protokol di Interfaces + tabel kosong berkepala kolom persis di atas. Tidak ada baris peserta fiktif.

- [ ] **Step 2: Jalankan pilot**

Lakukan uji dengan peserta nyata dari lingkungan pengguna (teman/PMR/guru UKS/keluarga), catat tiap baris saat itu juga. Selesai hanya bila ≥1 peserta nyata tercatat; target 3–5.

- [ ] **Step 3: Tulis ringkasan README dari data pilot**

Tambah ke `README.md`: satu paragraf fitur Latihan (3 skenario, skor per langkah, offline) dan satu paragraf "Bukti uji" yang angkanya disalin dari `docs/pilot.md`. Periksa angka README == angka pilot sebelum commit (Review Focus terakhir).

- [ ] **Step 4: Commit**

```bash
git add docs/pilot.md README.md
git commit -m "docs: pilot evidence + latihan in README"
```

### Task 5: Verifikasi akhir, cache bump, bahan video & Q&A

**Files:**
- Modify: `sw.js:1` (`CACHE = "safety1-vanila-v3"`)
- Create: `docs/tanya-jawab.md`
- Create: `docs/video-outline.md`

**Interfaces:**
- Consumes: hasil Task 1–4; angka final untuk video hanya dari `docs/pilot.md`.
- Produces:
  - `docs/tanya-jawab.md`: jawaban singkat (2–4 kalimat, menyebut nama fungsi/bukan nomor baris) untuk 6 pertanyaan: (1) alur `evaluateAsnt` dari level + napas ke tindakan; (2) kenapa metronom memakai lookahead scheduler Web Audio (interval 25 ms, jadwalkan 0,12 dtk ke depan) bukan `setInterval` untuk bunyi; (3) kenapa ObatPedia terkunci saat red flag; (4) kenapa tidak ada AI di produk dan apa bedanya dengan pemakaian AI coding assistant di formulir; (5) cara kerja offline (cache-first Service Worker) dan batasannya (butuh kunjungan pertama via HTTP(S)); (6) keterbatasan: bukan diagnosis, data obat hanya 9 label kemasan, latihan hanya 3 skenario.
  - `docs/video-outline.md`: shot list total ≤ 5:00 — 0:00–0:40 masalah + pengguna (pakai angka pilot bila ada), 0:40–2:00 demo triase→RJP→KOMPAK, 2:00–3:00 demo Latihan oleh peserta uji/siswa, 3:00–3:45 kode (`evaluateAsnt`, scheduler) sambil layar kode, 3:45–4:00 langkah berikutnya + penutup + kalimat penyebutan pemakaian AI coding assistant (sesuai formulir AI). Setiap butir menyebut file/fungsi yang ditampilkan.

- [ ] **Step 1: Bump cache Service Worker**

Ubah `sw.js:1` menjadi `const CACHE = "safety1-vanila-v3";` agar app shell lama (versi BYOK) tidak disajikan dari cache.

- [ ] **Step 2: Write tanya-jawab.md dan video-outline.md**

Isi persis cakupan di Interfaces; angka pilot disalin dari `docs/pilot.md`, bukan dari ingatan.

- [ ] **Step 3: Run verification suite**

Run: `node --check app.js && node --test test/latihan.test.js`
Expected: PASS.
Run: `grep -RniE "aiBase|aiKey|chat/completions|parseAssessment|AI-assisted" index.html app.js style.css README.md`
Expected: tidak ada output.
Run: `git status --short`
Expected: hanya file yang dinyatakan di task ini yang belum tercommit (atau bersih bila sudah dicommit per task). Sekalian bandingkan angka di `README.md` bagian "Bukti uji" dengan `docs/pilot.md` — harus sama persis (jumlah peserta, yang menyelesaikan, kesalahan terbanyak); bila beda, perbaiki README dulu sebelum commit.

- [ ] **Step 4: Smoke offline**

Run: `python3 -m http.server 8000`, buka di browser, muat sekali penuh, lalu matikan jaringan dan reload.
Expected: app terbuka dari cache, tab Latihan bisa dimainkan sampai hasil akhir tanpa jaringan; panduan luka statis dan Burn Timer berfungsi.

- [ ] **Step 5: Commit**

```bash
git add sw.js docs/tanya-jawab.md docs/video-outline.md
git commit -m "chore: cache bump + video/qna prep"
```
