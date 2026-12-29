# Naskah Video Safety1 — Algo-HC 2026 (Future Innovators)

> Cara pakai: baca dengan suara jelas, ikuti aksi tiap segmen, rekam pakai OBS/loom/HP dalam 1–5 menit.
> Arahkan kamera ke layar saat demo — wajah boleh, tidak wajib.
> Urutan ini **persis** yang diminta panduan: Masalah → Solusi → Demo → Cara kerja kode → Langkah berikutnya + AI.

---

## Pembukaan (10 detik)

"**Halo, aku Hafiz, kelas 9.** Ini Safety1, aplikasi P3K untuk sekolah dan rumah — bantuan pertama untuk orang biasa yang tidak punya ilmu kedokteran."

---

## 1. Masalah & pengguna (30 detik)

"Di sekolah **maupun di rumah**, kalau ada teman atau anggota keluarga pingsan, terluka, atau sakit mendadak — orang dewasa pun sering bingung: **kita harus mulai dari mana? Harus hubungi 112 atau tidak? Obat apa yang aman?** Padahal detik pertama sangat menentukan.

Penggunanya bukan dokter — tapi **petugas UKS, guru, orang tua, siswa**, siapa pun yang sedang membantu. Mereka butuh panduan yang **pasti dan cepat**, bukan menebak atau googling."

---

## 2. Solusi (20 detik)

"Safety1 menyelesaikan itu dengan **5 modul yang deterministik dan jalan tanpa internet**: Triase untuk menilai kegawatan, metronom RJP 110 BPM, panduan luka dengan timer, ObatPedia untuk mengecek obat, dan form KOMPAK untuk menyerahkan data korban ke petugas."

---

## 3. Demo (sekarang layarnya) — ±100 detik

**a) Triase ASNT** — "Pilih respons korban. Misal 'Tidak Respon' → aplikasi minta cek napas → saya pilih 'Tidak bernapas normal' → hasilnya: *mulai kompresi dada 110 BPM dan hubungi 112 sekarang*." *(Klik. Tunjuk tombol 112.)* "Ini satu tap untuk tel-112."

**b) RJP** — "Tombol ke metronom → 'Mulai'. Ini berbunyi **110 ketukan per menit** — 60 detik dibagi 110 = 0,545 detik per ketukan. Bunyinya membantu penolong menjaga ritme kompresi tetap benar."

**c) ObatPedia** — "Sekarang ObatPedia — katalog obat bebas dari label kemasan. Ketik 'demam' *(ketik)* → muncul info lengkap: nama obat, kategori, dosis, waspada, dan apa yang harus dihindari. Ini penting karena banyak orang **menebak dosis** — di sini semuanya tertulis.

Fungsinya juga bisa mencari nama obat *(ketik 'paracetamol')*, jadi kalau kita ingat obatnya tapi lupa dosisnya, tetap bisa dicek.

Nah, sekarang saya ketik 'nyeri dada' *(ketik)* — karena ini **tanda bahaya (red flag)**, hasil obat **dikunci** dan muncul perintah *hubungi 112*. Jadi aplikasi tidak pernah menebak untuk gejala serius."

**d) Form KOMPAK** — "Terakhir, form serah terima. Enam pertanyaan pakai bahasa sehari-hari — *apa yang dirasakan? di mana? obat yang diminum? terakhir makan apa?* — jadi orang awam pun bisa mengisi. Setelah terisi semua, tombol **Cetak/PDF** aktif dan mencetak lembar serah terima untuk petugas."

---

## 4. Cara kerja kode (buka editor) — ±50 detik

"Kodenya sederhana dan dipisah jadi dua file. `js/logika.js` berisi **aturan murni** — bisa diuji tanpa browser. Contohnya `evaluateAsnt`: kalau korban tidak awas dan napasnya abnormal, hasilnya *cpr true, call112 true*.

`js/dom.js` menghubungkan tombol ke aturan itu. Pencarian ObatPedia pakai `searchMeds`: kata-kata yang diketik dipecah satu-satu, lalu **semua** harus cocok di nama + kata kunci obat — makin detail ketikan, makin spesifik hasilnya. Dan data obat ada di `data/meds.json` — menambah obat cukup edit data, tanpa mengubah kode.

Kenapa tanpa AI saat dipakai? **Karena aturan P3K harus sama setiap saat** — tidak bergantung internet atau jawaban model."

---

## 5. Langkah berikutnya + pemakaian AI (15 detik)

"Kedepannya saya ingin menguji Safety1 ke **guru UKS dan teman PMR** di sekolah, serta keluarga di rumah, lalu menambahkan alur darurat khusus tiap sekolah.

Jujur soal AI: saya memakai **asisten coding AI** untuk membantu menulis dan menyederhanakan kode, dan saya **mempelajari serta bisa menjelaskan** cara kerja setiap fungsinya. Terima kasih sudah menonton — **Safety1, bantuan pertama tanpa menunggu.**"

---

## 5b. Klip penutup — Info (opsional, 10 detik)

*(Tunjuk tab Info.)* "Nomor peserta saya **HC26-0367**, dari **jalur umum**, SMP ABBS Surakarta. Aplikasi ini saya buat dengan **bantuan AI**, dan saya bisa menjelaskan cara kerjanya."

---

## TIPS REKAM

- Rekam dalam 1–5 menit (panduan: batas 5 menit, potong bagian terpenting).
- Nyalakan suara & cek di jendela incognito sebelum submit.
- Sebutkan **nama depan + kelas** di awal (wajib).
- Demo dengan benar, jangan langsung skip ke hasil — juri melihatnya.
- Kirim ke YouTube (boleh unlisted) / Instagram / Drive, lalu tempel link + isi formulir AI jujur.
