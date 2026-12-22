# Safety1 — Upgrade Bold Clinical (Addendum Desain 2)

Tanggal: 2026-12-22 · Status: diperintahkan pengguna ("bikin lebih keren"), pilihan arah didelegasikan ke builder

## Diagnosis dari screenshot tampilan sekarang

Redesign clinical terang sudah rapi, tetapi datar: header putih polos dengan tagline membungkus 3 baris, baris tab meluber keluar layar di mobile (tab KOMPAK terpotong), dan kartu pilihan tanpa ikon atau penanda visual. Tidak ada momen visual yang membedakan Safety1 dari aplikasi generik.

## Keputusan: Bold Clinical

- **Hero header**: kartu navy gradien (`#0F172A → #1E3A5F` + cahaya merah samar di sudut), sudut bawah membulat 24px, judul besar dengan logo plus putih di kotak merah, tagline pendek satu-dua baris, badge offline kaca, tombol 112 merah menonjol.
- **Navigasi bawah**: bar tab mengambang ala aplikasi mobile (fixed di bawah, pill membulat, bayangan, ikon SVG + label kecil per tab, area aman). Hilang masalah tab meluber; jangkauan jempol lebih baik. Konten diberi padding bawah agar tidak tertutup nav.
- **Chip ikon kartu**: tombol pilihan ASNT (di Triase dan Latihan) mendapat chip ikon SVG berwarna per level — mata (awas), gelombang suara (suara), petir (nyeri), lingkaran coret (tidak respon).
- **RJP berdenyut**: beat dot dibungkus ring yang berdenyut mengikuti tempo 110 BPM (0,545 dtk) hanya saat metronom berjalan; mati saat berhenti; animasi dimatikan untuk `prefers-reduced-motion`.
- **Progress Latihan**: progress bar di kotak kasus yang terisi per kasus selesai (0% → 33% → 66% → 100% di hasil).
- Ikon tab SVG stroke sederhana digambar manual (activity, heart, target, bandage, pill, clipboard, info) — tanpa library eksternal.

## Non-goals

- Tidak ada perubahan logika, id elemen, alur, atau teks medis. Kelas `paused` pada ring dan lebar progress bar adalah satu-satunya tambahan JS.
- Tetap pure vanilla/offline: tanpa webfont, framework, atau library ikon. Kontras teks ≥4.5:1 dipertahankan di atas hero navy maupun kartu terang; fokus keyboard tetap terlihat di hero.

## Verifikasi

Unit test Node, harness smoke DOM klik Latihan, screenshot Firefox headless (tampilan awal + tab Latihan), grep emoji piktograf tetap bersih, dan 21st check pada `style.css`.
