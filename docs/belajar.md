# Belajar Kode Safety1

Dokumen ini menjelaskan cara kerja Safety1 supaya kamu bisa mempresentasikannya di final Algo-HC 2026 (Future Innovators) dan menjawab pertanyaan juri.

## 1. Gambaran besar

Safety1 punya **4 tab**:

| Tab | Masalah yang dibantu | Kode utamanya |
|---|---|---|
| Triase | Menentukan langkah pertama saat ada korban | `evaluateAsnt()` + `renderTriage()` |
| RJP | Menjaga ritme kompresi 110 BPM | `ketuk()` + `setInterval` |
| Luka | Panduan luka + timer bilas 20 menit | `renderWound()` + burn timer |
| Obat | Cari info obat bebas tanpa menebak | `searchMeds()` + `cariObat()` |

Alurnya:

```
index.html  →  js/logika.js  →  js/dom.js  →  data/meds.json & data/wound.json
(tampilan)     (aturan murni)   (tombol/UI)     (isi data)
```

- `index.html` hanya kerangka: tombol, teks, dan id.
- `js/logika.js` tidak menyentuh halaman sama sekali. Isinya aturan murni supaya bisa diuji otomatis lewat `node --test`.
- `js/dom.js` menghubungkan tombol HTML ke aturan di `logika.js`, dan mengambil data JSON dengan `fetch`.

## 2. Bagian penting di `js/logika.js`

### `evaluateAsnt(level, breathing)`
Menerima respons korban (`awas` / `suara` / `nyeri` / `tidak_respon`) dan kondisi napas.
Mengembalikan objek berisi keputusan:

- `awas` → tidak darurat.
- napas `abnormal` → `cpr: true` (mulai RJP) dan `call112: true`.
- napas `normal` (tapi tidak awas) → `call112: true` dan `recoveryPosition: true` (posisi pemulihan).

### `detectRedFlag(teks)`
Mencari kata bahaya (contoh: "nyeri dada", "tidak sadar") di teks yang diketik pengguna.
Teks dinormalisasi dulu oleh `norm()` (huruf kecil, tanda baca dibuang) supaya "Nyeri Dada!" tetap cocok.

### `searchMeds(meds, query)`
Mencocokkan kata kunci pencarian dengan nama obat + daftar `kw` di `data/meds.json`.
Semua kata di query harus ada di data obat. Query kosong mengembalikan `[]`.
Fungsi ini murni (hasil hanya tergantung input), jadi gampang diuji.

### `formatKompak(d)` (Form Serah Terima)
Memakai tabel `KOMPAK_LABELS` (K-O-M-P-A-K) dan mengubah data form menjadi teks tercetak, contoh:

```
KELUHAN: perut terasa sakit
OBAT: paracetamol
MAKANAN: nasi
PENYAKIT: -
ALERGI: -
KEJADIAN: jatuh dari tangga
```

Jika sebuah field kosong, diubah jadi `-`. Fungsi ini murni dan dipakai tombol Cetak/PDF.

## 3. Bagian penting di `js/dom.js`

- **Tab**: setiap tombol `data-tab` menyembunyikan semua `data-panel` kecuali yang namanya sama.
- **Triase**: `level` dan `breathing` disimpan di variabel. Setelah lengkap, `renderTriage()` memanggil `evaluateAsnt()` lalu menampilkan pesan, tombol 112, dan tombol ke RJP.
- **RJP**: `setInterval(ketuk, 545)` karena 60000 ms ÷ 110 BPM ≈ 545 ms. Tiap ketukan memanggil `beep()` (Web Audio oscillator) dan menyalakan `#beatDot`.
- **Luka**: checkbox `.redflag` menampilkan peringatan. Tombol luka memilih daftar langkah dari `data/wound.json`. Burn Timer menghitung sisa waktu pakai `Date.now()` supaya tetap akurat walau timer browser tersendat.
- **ObatPedia**: event `input` memakai `setTimeout` 300 ms (debounce) supaya pencarian tidak jalan tiap huruf. Jika `detectRedFlag` menemukan tanda bahaya, hasil dikunci dan menyuruh hubungi 112.

- **Keamanan red flag di ObatPedia**: deteksi `redflag` lalu kunci hasil obat, tunjukkan peringatan 112. Contoh: ketik "nyeri dada" di search box.

## 4b. Form KOMPAK (Serah Terima)

KOMPAK = 6 pertanyaan bahasa sehari-hari: Keluhan, Obat, Makanan, Penyakit, Alergi, Kejadian. Tujuannya: orang awam tanpa ilmu medis tetap bisa mengisi data penting korban, lalu menyerahkannya ke petugas.

Alur kerjanya di `js/dom.js`:

- **Simpan otomatis**: setiap `input` membungkus nilai form ke `localStorage` (key `kompak`) — kalau laman ditutup, data tidak hilang.
- **Tombol Cetak/PDF**: aktif hanya jika semua 6 pertanyaan terisi (fungsi `kompakLengkap` di `dom.js`). Saat ditekan, `window.print()` memanggil dialog cetak browser; CSS `@media print` menyembunyikan seluruh halaman kecuali lembar KOMPAK. Kalau pencetakan gagal, ada fallback popup pakai `formatKompak()`.
- **Bersihkan**: reset form + hapus `localStorage`.

Kenapa 6 pertanyaan? Karena itu yang dibutuhkan petugas penerima untuk melanjutkan penanganan: apa yang dirasakan, obat yang diminum, makanan terakhir, penyakit, alergi, dan kronologi kejadian.

## 4. Cara menjelaskan di video (1–5 menit)

Ikuti urutan yang diminta panduan:

1. **Masalah & pengguna** — siswa/orang awam di sekolah bingung langkah P3K pertama.
2. **Solusi** — Safety1: 4 modul P3K yang deterministik, tanpa AI saat dipakai.
3. **Demo** — tunjukkan Triase (pilih "Tidak Respon" → cek napas → RJP), Luka + Burn Timer, lalu ObatPedia (cari "demam", lalu "nyeri dada" untuk menunjukkan red flag mengunci hasil).
4. **Cara kerja kode** — buka `js/logika.js`, jelaskan `evaluateAsnt` dan `detectRedFlag`; sebut `js/dom.js` menghubungkan tombol ke fungsi itu, dan data obat ada di `data/meds.json`.
5. **Langkah berikutnya** — uji ke teman/PMR/guru UKS, tambah modul lain, atau terjemahkan.
6. **Pemakaian AI** — sebutkan dengan jujur bahwa kode dibantu AI dan kamu mempelajari serta bisa menjelaskan cara kerjanya (isi formulir AI apa adanya).

## 5. Contoh pertanyaan juri & jawaban singkat

- **"Kenapa tanpa AI?"** — Supaya hasilnya pasti dan cepat: aturan P3K harus sama setiap saat, tidak tergantung internet atau jawaban model.
- **"Bagaimana aplikasi tahu harus mulai RJP?"** — `evaluateAsnt()` mengecek apakah korban tidak awas dan napasnya abnormal; kalau ya, `cpr: true` dan tombol RJP muncul.
- **"Kenapa red flag mengunci ObatPedia?"** — Gejala bahaya tidak boleh dijawab dengan saran obat bebas; pengguna diarahkan ke 112.
- **"Apa gunanya `logika.js` dipisah?"** — Aturannya bisa diuji otomatis tanpa membuka browser, dan lebih mudah dibaca.
- **"Kenapa 110 BPM?"** — Panduan RJP memakai ritme 100–120 kompresi per menit; 110 pas di tengah. Intervalnya 60000/110 ≈ 545 ms.
- **"Apa yang terjadi kalau data obat tidak ketemu?"** — Aplikasi menampilkan pesan untuk tidak menebak obat dan bertanya ke apoteker/dokter.
- **"Bagaimana kamu memakai AI?"** — Jawab jujur sesuai formulir: AI membantu menulis/menyederhanakan kode; kamu bisa menjelaskan alur dan fungsi utamanya.

## 6. Cara menjalankan & tes

```bash
python3 -m http.server 8000   # buka http://localhost:8000
node --test test/logika.test.js
```

Disarankan mencoba semua tombol sendiri sebelum merekam video, lalu baca ulang file `js/logika.js` (37 baris) sampai paham tiap barisnya.
