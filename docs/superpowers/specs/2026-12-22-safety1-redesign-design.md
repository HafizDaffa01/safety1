# Safety1 — Redesign Profesional (Addendum Desain)

Tanggal: 2026-12-22 · Status: disetujui pengguna (delegasi: "paling bagus aja ngikut kamu" → opsi A)

## Intent

Tampilan sekarang (hitam total, radius 0, merah+oranye di semua elemen, ikon emoji) terbaca sebagai poster darurat, bukan alat medis yang terpercaya. Referensi: kartu dashboard medis di katalog 21st (kartu putih, border lembut, pill status) dan pola situs first aid institusi (hierarki teks jelas, satu warna aksen untuk bahaya). Redesign ini menyelaraskan Safety1 ke pola itu tanpa mengubah perilaku aplikasi.

## Keputusan (opsi A: clinical terang)

- Token: latar `#F8FAFC`, panel `#FFFFFF`, border `#E2E8F0`, teks `#0F172A`, muted `#475569`, merah bahaya `#DC2626`, biru info/primary `#2563EB`, hijau aman `#15803D`, amber peringatan `#B45309` di atas latar `#FFFBEB`.
- Kartu: radius 12–14px, border 1px, bayangan sangat tipis. Tombol/input radius 10px, pill 999px. Dot metronom lingkaran penuh.
- Tipografi: system-ui (tanpa webfont agar offline tetap utuh), heading sentence-case seberat 600–700, bukan monospace/kapital. Timer/output memakai tabular-nums.
- Ikon: emoji piktograf (telepon, klipboard, jam, sirene) dihapus; logo diganti SVG plus inline. Simbol media ▶/⏸ dipertahankan sebagai glif teks.
- Aksesibilitas dipertahankan/ditingkatkan: kontras teks ≥4.5:1, fokus keyboard terlihat (outline biru + offset), target sentuh ≥48px yang sudah ada tidak dikecilkan, `prefers-reduced-motion` tetap menghormati.
- Merah hanya untuk bahaya/112/RJP; peringatan amber; informasi biru. Tidak ada animasi baru selain transisi warna 150ms pada tombol/link.

## Non-goals

- Tidak ada perubahan logika, id elemen, atau alur pengguna; semua tab dan modul berperilaku persis seperti sebelum redesign.
- Tidak ada framework, webfont, atau library ikon eksternal (offline-first tetap).
- Tidak ada fitur baru; halaman tetap satu file `index.html` + `style.css` + `app.js`.

## Urutan eksekusi

Redesign dikerjakan sebelum pilot Task 4 pada plan Latihan, supaya peserta uji memakai tampilan final. Bump cache Service Worker tetap di Task 5 plan tersebut.

## Verifikasi

`node --check app.js`, `node --test test/latihan.test.js`, harness smoke DOM klik Latihan, grep memastikan tidak ada emoji piktograf tersisa, dan review UI 21st check pada `style.css`.
