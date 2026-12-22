# Safety1 — Latihan + Bukti Pengguna (Desain Pendek)

Tanggal: 2026-12-22 · Status: disetujui pengguna (opsi A, tanpa AI BYOK)

## Intent dan mengapa

Safety1 adalah web app P3K (triase ASNT, metronom RJP 110 BPM, panduan luka statis + Burn Timer, ObatPedia, form KOMPAK) untuk kategori Future Innovators Algo-HC 2026 (SMP kelas 9–SMA). Masalah yang diselesaikan: orang awam di sekolah/rumah panik saat kecelakaan dan tidak tahu langkah pertama yang benar.

Perubahan ini menjawab dua rasa kurang yang dinyatakan pengguna: belum ada bukti pengguna nyata (rubrik Masalah & Dampak 20%: "masukan dari pengguna nyata menjadi nilai tambah") dan fitur terasa tipis dibanding peserta SMK. Deadline kirim karya 3 Januari 2027, 23.59 WIB, jadi perubahan harus kecil, bisa didemo offline, dan bisa dijelaskan baris per baris di Q&A Final (50% nilai Final).

## Goals

- Tambah satu fitur visible: tab **Latihan** berisi 3 skenario — sadar (awas), pingsan bernapas normal (suara + napas normal), tidak respon bernapas abnormal (tidak_respon + napas abnormal). Urutan kasus diacak. Siswa memilih level ASNT, lalu napas (kecuali kasus awas), lalu tindakan; sistem menilai tiap langkah dengan skor dan penjelasan jawaban benar, lalu hasil akhir sesi.
- Bukti nyata: 3–5 pengguna dari lingkungan sendiri (teman, PMR, atau guru UKS) mencoba triase + latihan; hasil dicatat apa adanya (jumlah peserta, selesai/tidak, waktu, kesalahan terbanyak) untuk video dan README. Tidak ada klaim yang dikarang.
- Video 1–5 menit mengikuti struktur Future Innovators: masalah → solusi → demo → cara kerja kode (`evaluateAsnt` + lookahead scheduler) → langkah berikutnya, dengan pemakaian AI coding assistant disebutkan di formulir AI.

## Non-goals / anti-goals

- Tidak ada AI BYOK: panel foto AI, input base URL/API key/model, panggilan provider, dan `parseAssessment` dihapus dari produk. Panduan luka statis tetap jalan tanpa jaringan.
- Tidak ada peta BMKG, akun pengguna, server, atau database obat baru.
- Perilaku modul yang ada (triase, RJP 110 BPM, luka + Burn Timer 20 menit, ObatPedia dengan kunci red-flag, KOMPAK localStorage) tidak berubah.
- Anti-goal: fitur yang tidak bisa dijelaskan pengguna dalam Q&A, atau demo yang butuh jaringan/kunci.

## Constraints

- Tetap pure HTML/CSS/JS tanpa framework dan tanpa build; file inti `index.html`, `style.css`, `app.js`, `sw.js`.
- Slogan produk diganti dari "AI-assisted, never AI-dependent" menjadi: **"Deterministik & offline — jalan tanpa AI, jaringan, atau API key."**
- Materi medis tetap bantuan orang awam, bukan diagnosis; red flag tetap mengunci dan mengarahkan ke 112.

## Approaches (dipilih: A)

- **A (dipilih): bukti pengguna + satu fitur yang memakai ulang logika lama.** Latihan memakai ulang `evaluateAsnt`; skor per langkah (1 poin level, 1 poin napas bila relevan, 1 poin tindakan; maks 2 untuk kasus awas, 3 untuk kasus lain). Timer hanya menampilkan waktu total sesi, tanpa penalti timeout. Bukti pilot menaikkan Masalah & Dampak tanpa mengorbankan Q&A.
- B (ditolak): bukti saja tanpa fitur baru, AI BYOK dipotong dari jalur demo — paling aman tetapi terkesan paling tipis dan membuang fitur foto yang sudah ada.
- C (ditolak): fitur besar ala SMK (peta BMKG, server AI, akun) — risiko demo dan Q&A terbesar dalam ±12 hari.

## Bagian yang sudah diputuskan

- AI BYOK tidak dipakai sama sekali di produk; slogan baru seperti di atas; formulir AI tetap diisi jujur soal bantuan coding assistant.
- Tab baru **Latihan** sejajar tab yang ada; state sesi hanya di memori browser (tidak ada akun/persistensi baru).
- Skenario latihan persis tiga kasus di Goals; jawaban benar diambil dari `evaluateAsnt(level, breathing)`.

## Yang tersisa untuk builder

- Implementasi teknis pengacakan (Fisher–Yates dengan rng yang bisa diinjeksi untuk test), detail tampilan feedback per langkah, dan format catatan pilot — selama tidak mengubah keputusan di atas.
- Bump versi cache service worker karena app shell berubah.
