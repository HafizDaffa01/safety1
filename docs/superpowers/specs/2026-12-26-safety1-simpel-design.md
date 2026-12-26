# Design: Safety1 versi simpel (Triase, RJP, Luka, ObatPedia)

Tanggal: 2026-12-26
Status: disetujui (revisi: tanpa service worker)

## Intent & kenapa

Pemilik proyek adalah peserta Future Innovators Algo-HC 2026 (kelas 9) dan memakai asisten AI untuk membuat kode. Panduan mewajibkan pemakaian AI disebutkan dan siswa mampu menjelaskan kodenya di final. Karena itu kode perlu dipangkas supaya setiap bagian bisa dipahami dan dipertanggungjawabkan. Selain kode, disertakan materi belajar singkat (`docs/belajar.md`).

## Scope

Tetap ada (4 tab):
1. **Triase** — pilih respons ASNT (awas/suara/nyeri/tidak respon), cek napas bila perlu, hasil + tombol hubungi 112 + tombol ke RJP bila perlu.
2. **RJP** — metronom 110 BPM pakai `setInterval` + beep Web Audio, hitungan kompresi, reset.
3. **Luka** — cek red flag, panduan luka sayat/bakar, Burn Timer 20 menit.
4. **ObatPedia** — cari nama obat/keluhan (live, debounce 300ms), red flag mengunci hasil, kartu info obat dari `data/meds.json`.

Dihapus:
- Tab **Latihan** beserta `LATIHAN_CASES`, `urutanLatihan`, `gradeLatihan`.
- Tab **KOMPAK** beserta form, localStorage, cetak/PDF, popup fallback, CSS terkait.
- Tab **Info** (disclaimer pindah ke footer/README).
- `sw.js`, registrasi service worker, dan badge Online/Offline (tanpa service worker tidak ada klaim offline).
- `KOMPAK_LABELS`, `formatKompak` dari logika.

## Non-goals

- Tidak menambah fitur baru di luar 4 tab.
- Tidak ganti desain/tampilan.
- Tidak pakai framework/build/dependency.

## Constraints

- Tetap pure HTML/CSS/JS, data JSON lokal; jalan lewat `python3 -m http.server`.
- Perbaiki `data/meds.json` yang rusak (ada `\` nyasar) agar ObatPedia jalan.
- Struktur file dipertahankan: `js/logika.js` (logika murni, bisa dites Node) dan `js/dom.js` (tampilan/interaksi).
- Logika pencarian obat dipindah ke fungsi murni `searchMeds(meds, q)` di `js/logika.js` supaya bisa diuji.
- Test lama untuk Latihan diganti `test/logika.test.js` untuk `evaluateAsnt`, `detectRedFlag`, `searchMeds`.

## Pendekatan yang dipertimbangkan

- A. Rapiin tanpa buang fitur — ditolak karena kode tetap besar.
- B. Fokus 4 tab inti tanpa service worker — **dipilih**.
- C. Tulis ulang satu halaman tanpa tab — ditolak karena fitur penting hilang.

## Perkiraan hasil

- `index.html` ~150 baris (dari 230).
- `js/logika.js` ~35 baris (dari 60).
- `js/dom.js` ~170 baris (dari 256).
- `style.css` dipangkas aturan Latihan/KOMPAK/print/fallback.
- `test/logika.test.js` menggantikan `test/latihan.test.js`.
- `sw.js` dihapus; `README.md` diperbarui.
- `docs/belajar.md` berisi penjelasan kode per bagian + cara menjelaskannya di final.

## Verifikasi

- `node --check js/logika.js && node --check js/dom.js`
- `node --test test/logika.test.js`
- Smoke lewat `python3 -m http.server 8000`: 4 tab berfungsi, ObatPedia mencari, tidak ada sisa referensi Latihan/KOMPAK/Info/SW.
