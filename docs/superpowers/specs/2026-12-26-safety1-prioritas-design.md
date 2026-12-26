# Safety1 — Desain Pengembangan Prioritas (Algo-HC 2026)

Tanggal: 2026-12-26
Status: disetujui (opsi A — Safety-first MVP+, offline sebagai stretch goal)

## 1. Tujuan dan alasan

Safety1 adalah web app P3K untuk sekolah dan rumah, dibuat untuk Algo-HC 2026
kategori Future Innovators. Review eksternal menegaskan bahwa konsepnya kuat,
tetapi ada celah keamanan medis (RJP belum dibedakan per usia, 112 belum
selalu tersedia, panduan kondisi sekolah kurang) dan homepage belum
berorientasi darurat.

Tujuan perubahan ini:

1. Menjadikan instruksi medis lebih aman dan tidak menyesatkan.
2. Membuat jalur darurat bisa ditemukan dalam satu layar pertama.
3. Menambah panduan kondisi yang relevan untuk sekolah.
4. Menjaga proyek tetap deterministik, tanpa AI saat runtime, pure
   HTML/CSS/JS tanpa build, dan bisa didemokan dalam video 1–5 menit.
5. Selesai dan terkirim sebelum 3 Januari 2027 (target internal 2 Januari).

## 2. Sasaran, non-sasaran, anti-sasaran

**Sasaran**
- 4 tab utama: Darurat, RJP, Panduan, Obat.
- Tombol 112 dan 119 yang benar-benar memanggil lewat `tel:`.
- RJP untuk dewasa, anak, dan bayi; tempo 100/110/120 BPM; panduan kapan
  berhenti dan informasi AED.
- Panduan kondisi: luka sayat, luka bakar, tersedak, kejang, pingsan, mimisan,
  keracunan, reaksi alergi berat, cedera kepala, patah tulang, sengatan listrik.
- ObatPedia menampilkan batas usia, peringatan, interaksi, dan kapan mencari
  tenaga medis; tidak membuat diagnosis.
- Sumber rujukan dan tanggal pembaruan terlihat jelas.
- Mode kontras tinggi.

**Non-sasaran**
- Kuis, video tutorial, pencari fasilitas kesehatan, kontak darurat keluarga,
  SOP sekolah.
- Autentikasi, backend, database, framework, atau build step.
- Rekomendasi obat berdasarkan keluhan tanpa konteks usia/berat badan.

**Anti-sasaran**
- Instruksi yang tampak seperti diagnosis otomatis.
- Dosis obat untuk anak tanpa panduan label/tenaga kesehatan.
- Mode offline yang membuat data atau panduan basi tanpa peringatan.
- Klaim "telah divalidasi dokter" tanpa bukti tertulis.

## 3. Batasan

- Pure HTML/CSS/JS; berjalan dengan `python3 -m http.server` atau GitHub Pages.
- Logika murni tetap di `js/logika.js` dan diuji dengan `node --test`.
- Semua konten panduan berbasis data JSON agar mudah diaudit.
- Tidak ada telepon otomatis; panggilan selalu lewat aksi pengguna.
- Teks bahasa Indonesia, nada tenang, singkat, untuk orang awam.
- Konten medis mengacu pada AHA, PMI, WHO, dan Kemenkes; status validasi
  ditulis jujur.

## 4. Pendekatan yang dipertimbangkan

- **A. Safety-first MVP+ (dipilih).** Perbaiki keamanan medis, RJP per usia,
  nomor darurat, homepage darurat, dan panduan kondisi; offline ditambahkan
  hanya jika fase awal stabil.
- **B. Seluruh backlog review.** Menambah offline, kuis, video, pencari faskes,
  SOP sekolah sekaligus. Ditolak: risiko waktu dan kualitas medis.
- **C. Patch minimal.** Hanya RJP, nomor darurat, dan inkonsistensi luka bakar.
  Ditolak: tidak menjawab masalah homepage dan kelengkapan panduan.

## 5. Keputusan desain

### 5.1 Navigasi dan homepage

Tab bawah menjadi:

| Tab | Isi |
|---|---|
| Darurat | Tombol 112 & 119, pesan cadangan, cek korban ASNT, pintasan kondisi |
| RJP | Metronom, pilihan usia, tempo, langkah, kapan berhenti, AED |
| Panduan | Daftar kondisi + red flag + timer luka bakar |
| Obat | ObatPedia |

- Tab default saat halaman dibuka adalah **Darurat**.
- Tombol 112/119 juga tetap ada di header.
- Merah hanya untuk tombol darurat dan penanda bahaya.
- Tema kontras tinggi mengganti token warna ke rasio tinggi dan bisa
  dinyalakan lewat tombol di header; preferensi disimpan di `localStorage`.

### 5.2 Nomor darurat

- Dua tombol `tel:112` dan `tel:119` dengan label jelas.
- Pesan di bawahnya: "Jika 112/119 tidak tersambung, hubungi nomor darurat
  rumah sakit atau ambulans setempat."
- Tidak ada klaim bahwa 112 tersedia di semua daerah.

### 5.3 RJP per usia

Pilihan usia: Dewasa, Anak (1 tahun–pubertas), Bayi (<1 tahun).

| Usia | Kedalaman | Teknik | Rasio |
|---|---|---|---|
| Dewasa | 5–6 cm | Dua tangan di tengah dada | Hands-only boleh; 30:2 jika terlatih |
| Anak | ±5 cm (1/3 dada) | Satu atau dua tangan | 30:2 jika terlatih; hands-only jika tidak |
| Bayi | ±4 cm (1/3 dada) | Dua jari atau dua ibu jari | 30:2 |

- Tempo 100, 110, 120 BPM; default 110; interval dihitung dari BPM.
- Metronom tetap kompresi saja; teks menjelaskan napas buatan.
- Bagian "Kapan berhenti": bantuan datang, korban bernapas normal, penolong
  kelelahan, atau area tidak aman.
- Bagian AED: minta seseorang mengambil dan menyalakan AED, ikuti perintah
  suara, lanjutkan kompresi.
- Ilustrasi posisi tangan berupa SVG statis sederhana, bukan animasi berat.

### 5.4 Panduan kondisi

`data/guides.json` berisi daftar kondisi dengan bentuk:

```json
{
  "id": "tersedak",
  "nama": "Tersedak",
  "icu": "Orang tidak bisa bicara/batuk",
  "langkah": ["..."],
  "redFlag": ["..."],
  "kapan112": "..."
}
```

Kondisi: sayat, bakar, tersedak, kejang, pingsan, mimisan, keracunan, alergi
berat, cedera kepala, patah tulang, sengatan listrik.

- Halaman Panduan menampilkan tombol kondisi; memilih satu menampilkan
  langkah, red flag, dan kapan menghubungi 112/119.
- Red flag umum tetap ada dan memunculkan peringatan darurat.
- Luka bakar memakai timer 20 menit; teks di `meds.json` disamakan menjadi
  20 menit.

### 5.5 ObatPedia

- Tetap pencarian kata kunci, bukan diagnosis. Tidak ada input usia/berat
  badan pada ronde ini, sehingga ObatPedia tidak menghitung dosis.
- Tiap entri mendapat `usiaMin` (angka tahun; `null` bila tidak relevan),
  `interaksi`, `keDokter`. `usiaMin` berarti usia minimum agar blok dosis
  dewasa pada kartu boleh dipakai tanpa panduan tenaga kesehatan.
- Setiap kartu selalu menampilkan blok dosis dewasa berlabel "Dewasa — ikuti
  label kemasan" dan peringatan anak: "Di bawah usia ini (atau bila usia
  tidak yakin): ikuti petunjuk kemasan atau tanyakan apoteker/dokter; jangan
  hitung dosis sendiri." Blok dosis tidak pernah ditampilkan sebagai resep
  otomatis.
- Red flag tetap mengunci hasil dan mengarahkan ke 112/119.
- Jika data tidak ditemukan: jangan menebak.

### 5.6 Transparansi medis

- Footer dan halaman Panduan menampilkan sumber dan tanggal pembaruan.
- Disclaimer jujur: "Disusun dari referensi AHA/PMI/WHO/Kemenkes; bukan
  pengganti tenaga medis." Status validasi ditulis apa adanya.
- `README.md` dan `docs/belajar.md` diperbarui mengikuti struktur baru.

### 5.7 Offline (stretch goal)

- Service worker model app-shell: cache `index.html`, CSS, JS, JSON.
- Hanya dikerjakan setelah seluruh fase 1–2 lulus tes manual.
- Jika ada risiko cache basi atau gagal muat, lewati dan tulis sebagai
  langkah berikutnya di video.

## 6. Struktur file

| File | Peran |
|---|---|
| `index.html` | Kerangka 4 tab baru |
| `style.css` | Tema, kontras tinggi, komponen |
| `js/logika.js` | Aturan murni: ASNT, red flag, pencarian obat, RJP per usia, tempo |
| `js/dom.js` | Wiring tab, metronom, timer, panduan, obat, preferensi kontras |
| `data/guides.json` | Panduan 11 kondisi |
| `data/meds.json` | Katalog obat diperluas |
| `data/wound.json` | Dipindahkan/digabung ke `guides.json` bila memungkinkan |
| `test/logika.test.js` | Tes logika lama + RJP + tempo + data |
| `README.md`, `docs/belajar.md` | Dokumentasi dan bahan presentasi |

## 7. Verifikasi

- `node --test test/logika.test.js` lulus.
- Manual di Android Chrome dan iPhone Safari: tombol telepon, audio metronom,
  timer tetap akurat saat tab tidak aktif, pencarian obat, mode kontras.
- Uji 3 orang: menemukan tombol darurat <10 detik dan memahami langkah RJP.
- Video mengikuti rubrik: masalah → solusi → demo → kode → langkah berikutnya
  → pengungkapan AI.

## 8. Yang diserahkan ke pembangun

- Rincian teks langkah tiap kondisi dan verifikasinya ke sumber.
- Bentuk visual ilustrasi tangan dan ikon kondisi.
- Implementasi service worker dan strategi cache.
- Urutan commit dan pembagian tahap kerja.
