# Product Requirement Document (PRD): Safety1

**Nama Proyek:** Safety1  
**Kategori:** Future Innovators — Algonova Holiday Challenge 2026  
**Pengembang:** Hafiz Daffa Wahyutama  
**Versi:** 2.1 (Revised after brainstorming)  
**Tanggal:** 30 November 2026  
**Status:** Revisi arah produk; menunggu approval sebelum implementasi  
**Target deploy:** Vercel, environment production dan preview terpisah

---

## 0. Ringkasan Perubahan dari PRD 2.0

| Area | PRD 2.0 | PRD 2.1 |
|---|---|---|
| Model AI | Gemini 2.0 Flash | Provider-agnostic; provider milik pengembang; model vision sudah tersedia |
| Deploy | Vercel / GitHub Pages | Vercel saja; GitHub Pages tidak kompatibel dengan Route Handler |
| NASA FIRMS | Layer karhutla live | Dihapus dari scope |
| Klaim offline | 100% offline | Mode P3K tetap berjalan setelah aplikasi pernah dimuat; bukan 100% offline |
| Voice dispatcher | Fitur utama | Dihapus dari MVP |
| BYOK | Fitur utama | Dihapus dari MVP; key hanya di env Vercel |
| Persona | Keluarga dan sekolah | Sekolah sebagai persona demo utama; keluarga sebagai persona sekunder |
| Hero produk | Peta + AI | P3K deterministik; peta sebagai konteks; AI sebagai pendukung |
| ObatPedia | AI parser | Pencarian deterministik; AI matching stretch, bukan MVP |
| ASNT | “Tidak Respon” memicu RJP | “Nyeri” dan “Tidak Respon” masuk evaluasi darurat; RJP setelah cek napas |
| Demo | Bergantung data live | Demo Mode dengan badge SIMULASI |

---

## 1. Latar Belakang & Masalah

Indonesia berada di wilayah Ring of Fire dan sering dilanda gempa, banjir, serta kebakaran. Di sekolah dan rumah, masalah utamanya bukan kurangnya informasi, tetapi:

1. **Panik dan tidak tahu urutan tindakan.** Orang awam sering terlambat memberikan pertolongan pertama.
2. **Jendela emas 4–6 menit.** Bantuan medis profesional sering datang lebih lambat daripada waktu yang tersedia pada henti jantung.
3. **AI medis yang terlalu percaya diri.** Jawaban AI yang salah bisa lebih berbahaya daripada tidak ada jawaban.
4. **Informasi bencana terpisah dari panduan P3K.** Peta BMKG tidak memberi instruksi apa yang harus dilakukan pada korban.

Safety1 menjawabnya dengan satu prinsip:

> **AI-assisted, never AI-dependent.** AI membantu setelah jalur kritis aman; nyawa tidak pernah menunggu AI.

---

## 2. Tesis Produk

Safety1 adalah web app P3K untuk orang awam. Alur darurat — triase ASNT, cek napas, metronom RJP, panggilan 112, dan form serah terima KOMPAK — berjalan deterministik, tanpa AI.

AI hanya muncul untuk hal yang tidak kritikal:
- panduan luka lewat provider vision yang sudah dikonfirmasi;
- pencocokan obat sebagai fitur stretch, bukan jalur MVP.

Pembeda untuk lomba bukan “AI paling pintar”, tetapi **AI yang tahu kapan harus menolak menjawab**.

---

## 3. Pengguna & Momen Utama

### 3.1 Persona

**Persona utama (demo):** guru, anggota PMR, atau murid terlatih di sekolah.  
**Persona sekunder:** anggota keluarga di rumah.

Keduanya memakai engine P3K yang sama. Dashboard tetap satu; konteks dan konten pendukung yang berbeda.

### 3.2 Momen yang dijual

Bukan peta, bukan AI Vision. Momen utamanya adalah **P3K yang tetap bekerja saat jaringan dan AI gagal**.

### 3.3 Alur cerita demo

Seorang murid kolaps saat gempa. Guru/PMR membuka Safety1, menstabilkan korban, lalu menyerahkan riwayat medis ke tim bantuan.

---

## 4. Goals, Non-Goals, Anti-Goals

### Goals

1. Satu alur demo 3 menit yang bisa diulang tanpa bergantung pada gempa asli.
2. ASNT, metronom 110 BPM, panggilan darurat, dan KOMPAK berfungsi tanpa AI.
3. AI hanya memberi panduan konservatif, dengan jalur menolak saat ragu.
4. Peta BMKG memberi konteks bencana dan peringatan radius, bukan sekadar marker.
5. Build lolos, deploy Vercel, dan nyaman dipakai di ponsel.

### Non-Goals (MVP)

- NASA FIRMS / hotspot karhutla.
- Layer cuaca/hujan BMKG.
- Voice dispatcher.
- BYOK / input API key oleh pengguna.
- Klaim 100% offline.
- Diagnosis medis, resep, atau perhitungan dosis.
- Akun pengguna, database, push notification.
- Routing evakuasi jalan raya.
- Dukungan multi-bahasa.

### Anti-Goals

- AI menulis prosedur P3K dari nol.
- AI memberi nama obat atau dosis yang tidak ada di dataset.
- Auto-dial 112 tanpa aksi pengguna.
- Menampilkan peta/AI sebagai “offline” padahal butuh jaringan.
- Demo yang menyamar memakai data simulasi sebagai data live.
- Menjejalkan empat modul ke dalam 3 menit tanpa cerita.

---

## 5. Scope & Prioritas

| Prioritas | Fitur | Status |
|---|---|---|
| P0 | Dashboard route-based: `/` landing logo, `/peta`, `/p3k`, `/obat`, `/info` | Wajib |
| P0 | Peta BMKG + geolocation + radius 50 km untuk M ≥ 6.0 | Wajib |
| P0 | ASNT + cek napas + tombol 112 | Wajib |
| P0 | Metronom RJP 110 BPM + panduan hands-only | Wajib |
| P0 | Form KOMPAK + copy/share | Wajib |
| P0 | ObatPedia deterministik + red flag filter | Wajib |
| P0 | PWA shell + mode P3K setelah aplikasi dimuat | Wajib |
| P0 | Demo Mode dengan badge SIMULASI | Wajib |
| P1 | AI Wound Guide + Burn Timer | Wajib jika model vision stabil |
| P2 | AI matching ObatPedia | Stretch |
| Dihapus | NASA, cuaca, voice, BYOK | Tidak dikerjakan |

---

## 6. Functional Requirements

### FR-1 Dashboard & Navigasi

- Route nyata: `/` (landing logo Safety1 + empat kartu navigasi, tanpa bottom bar), `/peta`, `/p3k`, `/obat`, `/info`.
- Halaman aplikasi memakai bottom nav `next/link`; tab aktif mengikuti URL, dan back/forward browser bekerja.
- P3K berisi ASNT, cek napas, RJP/metronom, KOMPAK, dan Wound Guide/Burn Timer.
- Info berisi sumber P3K, disclaimer, penjelasan demo, dan narasi pilot sekolah.
- Header menampilkan status online/offline dan badge **SIMULASI** saat Demo Mode aktif.
- Touch area minimal 48×48 px.

**Acceptance:** semua tab bisa dibuka di 360 px tanpa horizontal scroll; alur darurat tidak pernah tertutup modal.

### FR-2 Peta Bencana

- Fetch data gempa terbaru BMKG lewat Route Handler dengan cache 60 detik.
- Tampilkan marker, magnitudo, kedalaman, wilayah, dan potensi tsunami.
- Geolocation pengguna; jika ditolak, sediakan pilihan lokasi manual.
- Jika M ≥ 6.0 dan jarak pengguna ≤ 50 km: tampilkan warning overlay, lingkaran radius, dan arah menjauh dari episentrum.
- Arah evakuasi adalah bearing kasar, bukan routing jalan; beri disclaimer.
- Tile OpenStreetMap dengan atribusi; fallback CARTO/MapTiler lewat env jika perlu.
- Saat offline, tampilkan kartu data gempa terakhir; jangan tampilkan peta kosong.

**Acceptance:** Demo Mode menghasilkan gempa M6.5 di dekat lokasi demo dan menampilkan warning; tanpa Demo Mode, data live BMKG tetap tampil.

### FR-3 ASNT & Cek Napas

- Empat tombol: Awas, Suara, Nyeri, Tidak Respon.
- Awas: korban sadar/responsif; tampilkan observasi.
- Suara: respons tidak normal; buka evaluasi darurat jika bingung atau napas abnormal.
- Nyeri: hanya merespons nyeri; **bukan kondisi normal**; buka evaluasi darurat dan tombol 112.
- Tidak Respon: buka evaluasi darurat dan tombol 112.
- Untuk Nyeri/Tidak Respon: cek napas sebelum RJP.
  - Napas normal → posisi pemulihan, pantau, tetap hubungi 112.
  - Tidak bernapas normal → panduan RJP + metronom.
- Tidak ada auto-dial. Panggilan 112 hanya lewat aksi pengguna.
- Copy P3K ditinjau oleh PMR; review dokter/pembina medis tambahan diutamakan jika ada.

**Acceptance:** Nyeri tidak pernah berhenti di layar “observasi”; RJP tidak muncul tanpa cek napas.

### FR-4 Metronom RJP

- 110 BPM, beep 880 Hz, visual pulse.
- Penjadwalan memakai Web Audio lookahead scheduler, bukan `setInterval` per beat.
- Audio dimulai setelah gesture pengguna.
- Default panduan: hands-only CPR untuk awam; 30:2 hanya catatan untuk yang terlatih.
- Panduan teks RJP selalu tersedia offline.
- Video YouTube hanya online; iframe lazy-load, rasio 16:9, fallback tautan.

**Acceptance:** metronom start/stop tanpa drift yang terasa selama 60 detik; audio tidak autoplay.

### FR-5 KOMPAK

- Form: Keluhan, Obat, Makanan, Penyakit, Alergi, Kejadian.
- Menghasilkan teks terstruktur, tombol copy, dan Web Share API bila tersedia.
- Draft disimpan di `localStorage`.
- Tidak memakai AI.

**Acceptance:** teks bisa disalin dalam satu klik; draft bertahan setelah reload.

### FR-6 ObatPedia

- Dataset lokal 8–10 obat bebas/bebas terbatas inti dengan kutipan label dan sumber.
- Pencarian deterministik berbasis kata kunci gejala + kategori.
- Kartu obat: nama generik, contoh merek, indikasi, peringatan, kontraindikasi, teks dosis dari label, sumber.
- Red flag filter deterministik sebelum pencarian: muntah darah, nyeri dada, sesak napas, pingsan, kejang, pendarahan hebat, dll.
- Jika red flag match: kunci hasil obat dan tampilkan kartu darurat 112.
- AI matching bukan MVP; jika diaktifkan sebagai stretch, AI hanya boleh memilih `id` dari dataset.
- Tanpa AI, ObatPedia tetap berfungsi penuh offline.
- Disclaimer permanen: bukan resep, bukan pengganti apoteker/dokter.

**Acceptance:** red flag tidak pernah menampilkan kartu obat; data obat hanya mengutip label, bukan rekomendasi farmasi.

### FR-7 AI Wound Guide

- Provider vision sudah dikonfirmasi; endpoint dan nama model lewat env, dikunci akhir Hari 1.
- Input foto kamera/file, kompres ke maksimal 1024 px, JPEG.
- Pre-check deterministik: pendarahan hebat, luka bakar luas, korban tidak sadar, luka di mata/leher → langsung darurat; AI dilewati.
- Route Handler `/api/ai` memanggil provider, timeout 20 detik, validasi Zod.
- Output hanya: kualitas gambar, confidence, observasi, severity, tindakan P3K, hal yang harus dihindari, eskalasi.
- Tidak ada diagnosis, nama obat, atau dosis.
- Jika gambar buruk/confidence rendah: minta foto ulang dan tampilkan P3K statis.
- Jika eskalasi: tampilkan 112/119.
- Luka bakar: AI hanya menyarankan; timer 20 menit menyala setelah pengguna mengonfirmasi.
- Jika AI gagal/timeout: checklist luka manual + panduan P3K statis.
- Tombol “Coba contoh foto” memakai gambar contoh bawaan; tetap memanggil AI asli.

**Acceptance:** foto buram menghasilkan permintaan foto ulang, bukan tebakan; AI tidak pernah mengeluarkan nama obat/dosis.

### FR-8 PWA & Mode Offline

- `manifest.webmanifest`, ikon, theme color.
- Service worker cache: app shell `/`, aset `/_next/static/*`, `/data/meds.json`, ikon/manifest.
- Jangan cache `/api/ai`, `/api/earthquake`, tile peta, atau iframe YouTube.
- Banner offline; peta/AI menampilkan status tidak tersedia.
- Klaim yang boleh dipakai: **“Mode P3K tetap berjalan setelah aplikasi pernah dimuat.”**
- Verifikasi: muat app → offline → reload → P3K dan ObatPedia tetap terbuka.

**Acceptance:** P3K dan ObatPedia tidak memanggil AI/jaringan saat offline.

### FR-9 Demo Mode

- Query `?demo=1` atau toggle di header.
- Menyuntikkan gempa simulasi, lokasi demo, dan foto contoh.
- Semua elemen simulasi memakai badge **SIMULASI**.
- Jika AI gagal saat demo, akt 3 memakai checklist luka manual + Burn Timer + red flag ObatPedia.

**Acceptance:** video 3 menit tidak bergantung pada gempa asli, izin lokasi, atau satu panggilan AI yang belum diuji.

### FR-10 Info & Disclaimer

- Info berisi sumber P3K, disclaimer, penjelasan Demo Mode, dan narasi pilot sekolah.
- Disclaimer AI dan ObatPedia tidak boleh tersembunyi di footer.
- Tidak ada klaim “menggantikan tenaga medis”.

---

## 7. AI Safety Requirements

Ini bagian yang menjawab “minim kesalahan”.

| ID | Requirement |
|---|---|
| SR-1 | Red flag dan pre-check luka dicek kode deterministik; AI tidak menjadi gerbang pertama. |
| SR-2 | AI tidak menulis nama obat/dosis; jika AI matching stretch aktif, hanya memilih `id` dari dataset. |
| SR-3 | Output AI hanya observasi, tindakan P3K, hal yang dihindari, dan eskalasi; tidak ada diagnosis. |
| SR-4 | Confidence rendah/gambar buruk → minta ulang, bukan menebak. |
| SR-5 | Response divalidasi schema; invalid → fallback statis. |
| SR-6 | Timeout/error provider tidak menghentikan P3K, metronom, atau panggilan darurat. |
| SR-7 | Disclaimer dan label “bukan diagnosis” selalu terlihat. |
| SR-8 | Minimal 20 kasus uji: red flag, gambar buram, luka ringan, luka bakar, teks obat berbahaya. |
| SR-9 | Foto tidak disimpan di server Safety1; retensi provider harus dicek sebelum klaim privasi. |

---

## 8. UX & Non-Functional Requirements

- Mobile-first; target touch area minimal 48×48 px.
- Warna: slate `#0f172a`, merah `#ef4444`, amber `#f59e0b`, hijau `#10b981`.
- Kontras tinggi; fokus keyboard; teks alternatif; reduced motion dihormati.
- Build: `npm run build` dan `npm run lint` bersih.
- Performa: Leaflet dynamic import; app shell cepat; tidak menjanjikan FCP < 1 detik secara absolut.
- Privasi: tidak ada akun; foto hanya diteruskan ke provider; jangan klaim “tidak dilog” tanpa bukti.
- Keamanan: API key hanya di env Vercel; body limit 4 MB; timeout 20 detik; rate limit best-effort.
- Ketahanan: AI/peta gagal tidak memblokir P3K.
- Deploy: Vercel; production dan preview terpisah; tidak ada `NEXT_PUBLIC_AI_*`.

---

## 9. Demo Flow 3 Menit

1. **0:00–0:20 — Masalah.** “Bantuan datang 10+ menit; empat menit pertama milik orang awam.”
2. **0:20–1:20 — P3K.** Peta gempa demo → warning radius → korban tidak respon → 112 → metronom 110 BPM → panduan RJP → KOMPAK siap dikirim.
3. **1:20–2:10 — AI sebagai pendukung.** Foto luka bakar → AI menolak diagnosis, memberi langkah P3K → timer bilas 20 menit. ObatPedia: “nyeri dada” → hasil obat dikunci → 112.
4. **2:10–2:40 — Kode.** AudioContext scheduler, Route Handler, dynamic import Leaflet, Zod guardrail.
5. **2:40–3:00 — Penutup.** “AI boleh membantu, tapi nyawa tidak boleh menunggu AI.” Rencana pilot sekolah.

---

## 10. Success Metrics

- **Demo:** satu alur P3K selesai tanpa error; metronom mulai < 2 detik setelah tap.
- **Safety:** tidak ada red flag yang lolos ke AI; tidak ada saran obat/dosis dari AI.
- **Offline:** P3K dan ObatPedia tetap terbuka setelah reload offline.
- **Build:** `npm run build` dan `npm run lint` bersih di Vercel preview.
- **Narrative:** juri bisa menyebut ulang tesis “AI-assisted, never AI-dependent” setelah menonton.

---

## 11. Timeline & Cut Order

Dokumen ini mengasumsikan **4 hari kerja**; deadline riil masih perlu dikonfirmasi.

| Hari | Fokus |
|---|---|
| 1 | Scaffold, design tokens, types, `meds.json`, app shell, peta BMKG + Demo Mode. Kunci endpoint/nama model vision. |
| 2 | ASNT + cek napas, metronom, RJP, KOMPAK, PWA/offline. |
| 3 | ObatPedia deterministik, AI route + Wound Guide, Burn Timer, safety tests. |
| 4 | Testing, aksesibilitas, deploy Vercel, rekaman video 3 menit. |

Jika deadline kurang dari 4 hari, urutan potong: **AI Wound Guide → PWA → peta**. P3K tidak boleh dipotong.

---

## 12. Risiko & Mitigasi

| Risiko | Mitigasi |
|---|---|
| Model vision error/timeout saat demo | Fallback checklist manual + Burn Timer; akt 3 ditutup dengan red flag ObatPedia. |
| Gempa live tidak relevan | Demo Mode dengan badge SIMULASI. |
| Geolocation ditolak | Pilihan lokasi manual + lokasi demo. |
| Metronom drift | Web Audio lookahead scheduler. |
| Video YouTube tidak bisa di-embed | Fallback teks + tautan; konten RJP tetap offline. |
| Service worker cache basi | Versi cache, cleanup, network-first untuk dokumen. |
| AI lambat | Timeout 20 detik + fallback statis; rekam dengan koneksi stabil. |
| Konten medis salah | Copy P3K ditinjau PMR; data obat mengutip label; no AI-generated procedure. |
| Endpoint AI disalahgunakan | Body limit, timeout, rate limit best-effort; jangan promosikan endpoint. |
| Tile OSM melanggar kebijakan | Atribusi jelas; fallback CARTO/MapTiler via env. |
| Data BMKG berubah format | Parser toleran + unit test + fallback pesan error. |

---

## 13. Open Items

1. **Provider AI:** vision sudah dikonfirmasi; masih perlu base URL, nama model text/vision, dan kebijakan retensi. Dikunci akhir Hari 1.
2. **Deadline riil:** dokumen mengasumsikan 4 hari kerja.
3. **Review medis:** PMR meninjau copy P3K; dataset obat dibatasi 8–10 entri dengan kutipan label; review apoteker/dokter opsional.
4. **Video RJP:** URL YouTube yang stabil dan boleh di-embed.
5. **Lokasi/nama sekolah:** fiktif atau nyata dengan izin.
6. **Aturan lomba:** konfirmasi tidak ada provider/stack wajib.

---

## 14. Referensi

- Design doc teknis: [`docs/superpowers/specs/2026-11-29-safety1-design.md`](./superpowers/specs/2026-11-29-safety1-design.md)
- Data gempa: BMKG `autogempa.json`
- Peta: OpenStreetMap contributors
- Panduan P3K: PMI/Kemenkes/PMR (konten ditinjau manual)
