# Naskah Video Safety1 — Algo-HC 2026 (Future Innovators)

> Cara pakai: baca dengan suara jelas, ikuti aksi tiap segmen, rekam pakai OBS/loom/HP dalam 1–5 menit.
> Ganti `[namamu]` dan `[kelas]` saat merekam. Arahkan kamera ke layar saat demo — wajah boleh, tidak wajib.
> Ini urutan yang **persis** diminta panduan: Masalah → Solusi → Demo → Cara kerja kode → Langkah berikutnya + AI.

---

## Pembukaan (10 detik)

"**Halo, aku [namamu], kelas [kelas].** Ini Safety1, aplikasi P3K untuk sekolah dan rumah — bantuan pertama untuk orang biasa yang tidak punya ilmu kedokteran."

---

## 1. Masalah & pengguna (30 detik)

"Di sekolah, kalau ada teman pingsan atau terluka, orang dewasa pun sering bingung: **kita harus mulai dari mana? Harus hubungi 112 atau tidak? Obat apa yang aman?** Padahal detik pertama sangat menentukan.

Penggunanya bukan dokter — tapi **petugas UKS, guru, dan siswa** yang sedang membantu. Masalahnya: mereka butuh panduan yang **pasti dan cepat**, bukan menebak atau googling."

---

## 2. Solusi (20 detik)

"Safety1 menyelesaikan itu dengan **5 modul yang deterministik dan jalan tanpa internet**: Triase untuk menilai kegawatan, metronom RJP 110 BPM, panduan luka dengan timer, ObatPedia untuk mengecek obat, dan form KOMPAK untuk menyerahkan data korban ke petugas."

---

## 3. Demo (sekarang layarnya) — ±90 detik

**a) Triase ASNT** — "Pilih respons korban. Misal 'Tidak Respon' → aplikasi minta cek napas → saya pilih 'Tidak bernapas normal' → hasilnya: *mulai kompresi dada 110 BPM dan hubungi 112 sekarang*." *(Klik. Tunjuk tombol 112.)* "Ini satu tap untuk tel-112."

**b) RJP** — "Tombol ke metronom → 'Mulai'. Ini berbunyi **110 ketukan per menit** — 60 detik dibagi 110 = 0,545 detik per ketukan. Bunyinya membantu penolong menjaga ritme kompresi tetap benar."

**c) ObatPedia + red flag** — "Ketik 'demam' → muncul info obat bebas: dosis, waspada, hindari bila. Sekarang coba '**nyeri dada**' → karena ini **tanda bahaya**, hasil obat dikunci dan muncul perintah hubungi 112. Jadi aplikasi tidak pernah menebak untuk gejala serius."

**d) Form KOMPAK** — "Terakhir, form serah terima. Enam pertanyaan pakai bahasa sehari-hari — *apa yang dirasakan? di mana? obat yang diminum? terakhir makan apa?* — jadi orang awam pun bisa mengisi. Setelah terisi semua, tombol **Cetak/PDF** aktif dan mencetak lembar serah terima untuk petugas."

---

## 4. Cara kerja kode (buka editor) — ±45 detik

"Kodenya sederhana dan dipisah jadi dua file. `js/logika.js` berisi **aturan murni** — bisa diuji tanpa browser. Contohnya `evaluateAsnt`: kalau korban tidak awas dan napasnya abnormal, hasilnya *cpr true, call112 true*.

`js/dom.js` menghubungkan tombol ke aturan itu. Dan data obat ada di `data/meds.json` — jadi menambah obat cukup edit data, tanpa mengubah kode.

Kenapa tanpa AI saat dipakai? **Karena aturan P3K harus sama setiap saat** — tidak bergantung internet atau jawaban model."

---

## 5. Langkah berikutnya + pemakaian AI (15 detik)

"Kedepannya saya ingin menguji Safety1 ke **guru UKS dan teman PMR** di sekolah, lalu menambahkan alur darurat khusus tiap sekolah.

Jujur soal AI: saya memakai **asisten coding AI** untuk membantu menulis dan menyederhanakan kode, dan saya **mempelajari serta bisa menjelaskan** cara kerja setiap fungsinya. Terima kasih sudah menonton — **Safety1, bantuan pertama tanpa menunggu.**"

---

## TIPS REKAM

- Rekam dalam 1–5 menit (panduan: batas 5 menit, potong bagian terpenting).
- Nyalakan suara & cek di jendela incognito sebelum submit.
- Sebutkan **nama depan + kelas** di awal (wajib).
- Demo/demo dengan benar, jangan langsung skip ke hasil.
- Kirim ke YouTube (boleh unlisted) / Instagram / Drive, lalu tempel link + isi formulir AI jujur.
