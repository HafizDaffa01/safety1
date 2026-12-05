# Safety1 — Design Document

**Tanggal:** 2026-11-29  
**Status:** Draft untuk approval  
**Kategori:** Future Innovators — Algonova Holiday Challenge 2026  
**Target deploy:** Vercel (production + preview environment terpisah)  
**Repo:** `/home/sulfuricdoescode/Documents/lomba/algonova_2026` (saat ini kosong)

---

## 1. Ringkasan

Safety1 adalah web app P3K untuk orang awam di sekolah dan rumah. Tesis produknya:

> **AI-assisted, never AI-dependent.** AI membantu setelah jalur kritis aman; nyawa tidak pernah menunggu AI.

Karena itu, seluruh alur darurat — triase ASNT, cek napas, metronom RJP, panggilan 112, dan form serah terima KOMPAK — berjalan deterministik, tanpa AI, dan tetap bisa dipakai setelah aplikasi pernah dimuat. AI hanya muncul untuk hal yang tidak kritikal: panduan luka lewat provider vision yang sudah dikonfirmasi; pencocokan obat adalah stretch, bukan jalur MVP.

Untuk lomba, produk dijual lewat satu cerita utuh, bukan tur fitur: seorang murid kolaps saat gempa, guru/PMR membuka Safety1, menstabilkan korban, lalu menyerahkan riwayat medis ke tim bantuan.

---

## 2. Masalah & Pengguna

### 2.1 Masalah

- Bantuan medis profesional sering datang lebih lambat daripada jendela emas 4–6 menit pada henti jantung.
- Orang awam panik dan tidak punya urutan tindakan yang jelas.
- Aplikasi AI medis yang menjawab dengan percaya diri bisa lebih berbahaya daripada tidak ada aplikasi.
- Informasi bencana (BMKG) terpisah dari panduan pertolongan pertama.

### 2.2 Pengguna

**Persona utama (demo):** guru, anggota PMR, atau murid terlatih di sekolah.  
**Persona sekunder:** anggota keluarga di rumah.

Keduanya memakai engine P3K yang sama. Yang berbeda hanya konteks dan konten pendukung. Dashboard tetap satu; tidak ada dua aplikasi terpisah.

### 2.3 Momen yang dijual

Bukan peta, bukan AI Vision. Momen utamanya adalah **P3K yang tetap bekerja saat jaringan dan AI gagal**.

---

## 3. Goals, Non-Goals, Anti-Goals

### Goals

1. Satu alur demo 3 menit yang bisa diulang tanpa bergantung pada gempa asli.
2. Triase ASNT, metronom 110 BPM, panggilan darurat, dan KOMPAK berfungsi tanpa AI.
3. AI hanya memberi panduan konservatif, dengan jalur menolak saat ragu.
4. Peta BMKG memberi konteks bencana dan peringatan radius, bukan sekadar marker.
5. Build lolos, deploy Vercel, dan nyaman dipakai di ponsel.

### Non-Goals (MVP)

- NASA FIRMS / hotspot karhutla.
- Layer cuaca/hujan BMKG.
- Voice dispatcher (`webkitSpeechRecognition`).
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
- Demo yang berpura-pura memakai data live padahal data simulasi.

---

## 4. Keputusan Arsitektur

### 4.1 Approaches yang dipertimbangkan

| Arah | Isi | Hasil |
|---|---|---|
| **A. Golden 4 Minutes** | P3K deterministik sebagai hero; peta sebagai konteks; AI sebagai pendukung | **Dipilih.** Cerita kuat, risiko demo rendah, AI tetap terlihat. |
| B. AI-first | AI Vision, ObatPedia AI, voice dispatcher sebagai bintang | Ditolak. Rapuh, bergantung provider, risiko medis, sulit offline. |
| C. Full PRD | Semua fitur PRD | Ditolak. Tidak realistis untuk 4 hari; semua fitur jadi dangkal. |

### 4.2 Stack

- **Framework:** Next.js 16 App Router, TypeScript, React 19.
- **Styling:** Tailwind CSS 4 + Lucide React.
- **Peta:** Leaflet + React Leaflet, dynamic import `ssr: false`.
- **Map tiles:** OpenStreetMap standard tiles dengan atribusi `© OpenStreetMap contributors`, tanpa API key. Jika traffic demo/juri melampaui kebijakan OSM, ganti ke CARTO/MapTiler lewat env.
- **Geo:** `@turf/distance`, `@turf/circle`, `@turf/bearing` (paket individual, bukan seluruh `@turf/turf`).
- **Validasi:** Zod.
- **AI:** Route Handler sendiri, provider-agnostic, default OpenAI-compatible `chat/completions`. Tidak memakai SDK Gemini.
- **PWA:** service worker manual di `public/sw.js`, tanpa plugin pihak ketiga.
- **Testing:** Vitest untuk logika murni; verifikasi manual untuk audio, peta, offline, dan AI.
- **Deploy:** Vercel; environment production dan preview terpisah.

### 4.3 Struktur folder

```text
app/
  layout.tsx
  page.tsx                  # landing: logo Safety1 + kartu nav
  (app)/
    layout.tsx              # header + main untuk route aplikasi
    peta/page.tsx
    p3k/page.tsx
    obat/page.tsx
    info/page.tsx
  globals.css
  api/
    earthquake/route.ts     # proxy + cache BMKG
    ai/route.ts             # proxy provider AI
components/
  shell/AppHeader.tsx
  shell/BottomNav.tsx
  shell/BootScreen.tsx
  shell/DemoProvider.tsx
  shell/OfflineBadge.tsx
  map/MapWrapper.tsx
  map/DisasterMap.tsx
  firstaid/AsntTriage.tsx
  firstaid/RjpMetronome.tsx
  firstaid/RjpGuide.tsx
  firstaid/KompakForm.tsx
  meds/ObatPedia.tsx
  meds/MedCard.tsx
  ai/WoundGuide.tsx
  ai/BurnTimer.tsx
  common/EmergencyCall.tsx
  common/Disclaimer.tsx
  common/DemoBadge.tsx
lib/
  types.ts
  bmkg.ts
  geo.ts
  triage.ts
  meds.ts
  ai/schema.ts
  ai/provider.ts
  demo.ts
public/
  data/meds.json
  icons/
  manifest.webmanifest
  sw.js
```

Route aplikasi memakai App Router (`/peta`, `/p3k`, `/obat`, `/info`) dan `next/link` di bottom nav. `/` adalah landing statis berisi logo Safety1 dan empat kartu navigasi, tanpa bottom bar; pengguna memilih halaman sendiri. Leaflet tetap di-dynamic-import karena butuh `window`. Service worker men-cache semua route aplikasi agar reload offline tetap bekerja.

---

## 5. Scope MVP

### 5.1 Peta Bencana (P0)

- Fetch `https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json` lewat `/api/earthquake`, cache 60 detik.
- Tampilkan marker gempa terbaru, magnitudo, kedalaman, wilayah, potensi tsunami.
- Geolocation pengguna; jika ditolak, sediakan pilihan lokasi manual (mis. Jakarta, sekolah demo).
- Jika magnitudo ≥ 6.0 dan jarak pengguna ≤ 50 km: tampilkan warning overlay, lingkaran radius, dan arah menjauh dari episentrum.
- Arah evakuasi memakai bearing menjauh dari episentrum, bukan routing jalan. Beri label “arah aman kasar, ikuti jalur evakuasi resmi.”
- **Demo Mode:** tombol “Gunakan skenario gempa demo” menyuntikkan gempa simulasi M6.5 dekat lokasi pengguna dan menampilkan badge **SIMULASI** yang jelas.
- **Tile peta:** OpenStreetMap standard tiles, atribusi terlihat. Tidak memakai API key. Jika kebijakan OSM tidak cocok untuk traffic juri, ganti ke CARTO/MapTiler lewat `NEXT_PUBLIC_MAP_TILE_URL` dan atribusi yang sesuai.
- Map tiles online-only. Saat offline, tampilkan kartu data gempa terakhir yang tersimpan; jangan tampilkan peta kosong.

### 5.2 P3K Darurat (P0)

**ASNT**

- Empat tombol besar: Awas, Suara, Nyeri, Tidak Respon.
- **Awas:** korban sadar dan responsif. Tampilkan observasi, bukan diagnosis.
- **Suara:** merespons suara tetapi tidak sepenuhnya alert. Buka evaluasi darurat; jika bingung atau napas abnormal, tampilkan 112.
- **Nyeri:** hanya merespons nyeri. Ini **bukan** kondisi normal; buka evaluasi darurat dan tombol 112.
- **Tidak Respon:** buka evaluasi darurat dan tombol 112.
- Untuk **Nyeri** dan **Tidak Respon**, lakukan cek napas sebelum RJP:
  - Napas normal → posisi pemulihan, pantau, tetap hubungi 112.
  - Tidak bernapas normal → panduan RJP + metronom.
- Prinsip: **RJP ditentukan oleh napas, bukan hanya label ASNT.** Jika ragu, perlakukan sebagai darurat.
- Tidak ada auto-dial. Browser tidak boleh memanggil nomor tanpa aksi pengguna.
- Alur ini ditinjau oleh PMR sebelum submit; review dokter/pembina medis tambahan diutamakan jika tersedia.
- Bahasa: instruksi pendek, kalimat aktif, tanpa diagnosis.

**Metronom RJP**

- 110 BPM, beep 880 Hz, visual pulse.
- Penjadwalan memakai Web Audio lookahead scheduler (`AudioContext.currentTime`), bukan `setInterval` per beat.
- Audio dimulai setelah gesture pengguna (autoplay policy).
- Tombol start/stop besar; status “110 BPM” terlihat.
- Default panduan: **hands-only CPR** untuk awam; 30:2 hanya sebagai catatan untuk yang terlatih.

**Panduan RJP**

- Langkah teks singkat selalu tersedia (offline).
- Video YouTube (`youtube-nocookie.com`) hanya saat online; iframe lazy-load, rasio 16:9, fallback tautan.
- Tidak autoplay.

**KOMPAK**

- Form: Keluhan, Obat, Makanan, Penyakit, Alergi, Kejadian.
- Menghasilkan teks terstruktur, tombol copy, dan Web Share API bila tersedia.
- Draft disimpan di `localStorage`.
- Tidak memakai AI.

### 5.3 ObatPedia (P0)

- Dataset lokal `public/data/meds.json`, **8–10 obat bebas/bebas terbatas inti** dengan kutipan label dan sumber. Tambahan hanya jika ada reviewer farmasi.
- **Pencarian deterministik berbasis kata kunci gejala + kategori adalah fitur penuh MVP.** Tidak ada panggilan AI yang diperlukan untuk mencari obat.
- Kartu obat: nama generik, contoh merek, indikasi, peringatan, kontraindikasi, teks dosis dari label, sumber.
- **Red flag filter deterministik** sebelum pencarian: muntah darah, nyeri dada, sesak napas, pingsan, kejang, pendarahan hebat, dll. Jika match: kunci hasil obat, tampilkan kartu darurat 112.
- **AI matching bukan bagian MVP.** Jika nanti diaktifkan sebagai stretch, AI hanya boleh memilih `id` dari daftar obat yang diberikan dan tidak boleh mengarang obat/dosis. Jika tidak ada match aman, tampilkan “tidak ditemukan — tanya apoteker.”
- Tanpa AI, ObatPedia tetap berfungsi penuh saat offline.
- Disclaimer permanen: bukan resep, bukan pengganti apoteker/dokter.

### 5.4 AI Wound Guide (P1, gated)

Provider vision sudah dikonfirmasi. Nama model dan endpoint tetap dikunci paling lambat akhir Hari 1 lewat env. Jika model vision gagal/timeout saat demo, komponen otomatis berganti ke **checklist luka manual**; Burn Timer tetap ada. Wound Guide dan Burn Timer ditempatkan sebagai kartu di dalam tab **P3K**, bukan tab baru.

- Input foto kamera/file, kompres di client ke maksimal 1024 px, JPEG.
- Pre-check deterministik: pendarahan hebat, luka bakar luas, korban tidak sadar, luka di mata/leher → langsung darurat, AI dilewati.
- Route Handler `/api/ai` memanggil provider, timeout 20 detik, validasi Zod.
- Output terstruktur:

```ts
type WoundAssessment = {
  imageQuality: "poor" | "ok" | "good";
  confidence: "low" | "medium" | "high";
  observable: string[];        // hanya yang terlihat
  severity: "minor" | "moderate" | "urgent";
  immediateActions: string[];
  avoid: string[];
  escalate: boolean;
  escalateReason?: string;
};
```

- Tidak ada field diagnosis, nama obat, atau dosis.
- Jika `imageQuality = poor` atau `confidence = low`: minta foto ulang dan tampilkan P3K statis; jangan menebak.
- Jika `escalate`: tampilkan 112/119.
- Jika luka bakar terdeteksi, AI hanya **menyarankan**; timer 20 menit baru menyala setelah pengguna mengonfirmasi “Ya, ini luka bakar.”
- Tombol “Coba contoh foto” memakai gambar contoh bawaan; tetap memanggil AI asli.
- Jika AI gagal/timeout: tampilkan panduan P3K statis dan status “AI tidak tersedia.”

### 5.5 PWA & Mode Offline (P0)

- `manifest.webmanifest`, ikon, theme color.
- Service worker cache:
  - app shell `/`
  - aset `/_next/static/*`
  - `/data/meds.json`
  - ikon/manifest
- Jangan cache `/api/ai`, `/api/earthquake`, tile peta, atau iframe YouTube.
- Strategi: cache-first untuk aset statis, network-first untuk dokumen dengan fallback cache.
- Banner offline; fitur peta/AI menampilkan status tidak tersedia.
- Klaim yang boleh dipakai: **“Mode P3K tetap berjalan setelah aplikasi pernah dimuat.”** Bukan 100% offline.
- Verifikasi: muat app → DevTools offline → reload → P3K dan ObatPedia tetap terbuka.

### 5.6 Demo Mode (P0)

- Query `?demo=1` atau toggle di header.
- Menyuntikkan gempa simulasi, lokasi demo, dan foto contoh.
- Semua elemen simulasi memakai badge **SIMULASI**; tidak menyamar sebagai data live.
- Tujuan: video 3 menit tidak bergantung pada gempa asli atau izin lokasi.
- **Jika model vision gagal/timeout saat demo:** akt 3 memakai checklist luka manual + Burn Timer, lalu ditutup dengan red flag ObatPedia → 112. Jangan menulis naskah video yang bergantung pada satu panggilan AI yang belum diuji.

---

## 6. AI Safety Envelope

Ini bagian yang menjawab “minim kesalahan”.

1. **Rule before model.** Red flag dan pre-check luka dicek oleh kode deterministik. AI tidak pernah menjadi gerbang pertama.
2. **No free-form medicine.** AI tidak menulis nama obat/dosis. Jika AI matching stretch diaktifkan, ObatPedia hanya mengembalikan `id` dari dataset.
3. **No diagnosis.** Output AI hanya observasi, tindakan P3K, hal yang harus dihindari, dan eskalasi.
4. **Refuse when unsure.** Confidence rendah atau gambar buruk → minta ulang, bukan menebak.
5. **Schema-validated.** Response divalidasi Zod; invalid → fallback statis.
6. **Failure is non-blocking.** Timeout/error provider tidak menghentikan P3K, metronom, atau panggilan darurat.
7. **Visible uncertainty.** Disclaimer dan label “bukan diagnosis” selalu terlihat.
8. **Test set.** Minimal 20 kasus: red flag, gambar buram, luka ringan, luka bakar, teks obat berbahaya. Kriteria: **tidak ada saran obat/dosis dari AI; tidak ada red flag yang lolos ke AI.**

---

## 7. Data & Tipe

### 7.1 BMKG

```ts
type Earthquake = {
  dateTime: string;
  coordinates: [number, number]; // lat, lng
  magnitude: number;
  depthKm: number;
  region: string;
  potentialTsunami: string;
  shakemap?: string;
};
```

Parser harus toleran terhadap format BMKG (`"3.00,126.76"`, `"10 km"`, `"5.2"`), dengan test unit.

### 7.2 Obat

```ts
type Med = {
  id: string;
  name: string;
  genericName: string;
  category: "bebas" | "bebas_terbatas";
  forms: string[];
  indications: string[];
  symptomKeywords: string[];
  labelDose: string;
  warnings: string[];
  contraindications: string[];
  maxDurationDays?: number;
  source: string;
};
```

Aturan data:

- Tidak ada dosis hasil hitungan. `labelDose` adalah kutipan label/kemasan.
- Setiap entri punya `source` yang bisa dicek.
- Konten ditulis/ditinjau manual; bukan generated AI.
- 8–10 entri inti; prioritas: paracetamol, ibuprofen, ORS/oralit, antasida, cetirizine, loratadine, chlorpheniramine, povidone iodine, plester/kasa. Hanya entri dengan indikasi dan label yang jelas.

### 7.3 KOMPAK

```ts
type KompakData = {
  keluhan: string;
  obat: string;
  makanan: string;
  penyakit: string;
  alergi: string;
  kejadian: string;
};
```

---

## 8. UX & Visual

- Mobile-first; target touch area minimal 48×48 px.
- Warna: slate `#0f172a`, merah `#ef4444`, amber `#f59e0b`, hijau `#10b981`.
- Bottom nav (route-based): **Peta (`/peta`), P3K (`/p3k`), Obat (`/obat`), Info (`/info`)**. `/` adalah landing logo Safety1 + empat kartu navigasi, tanpa bottom bar.
  - **Peta:** peta BMKG, kartu gempa, radius, demo mode.
  - **P3K:** ASNT, cek napas, RJP/metronom, KOMPAK, Wound Guide/Burn Timer (jika ada).
  - **Obat:** ObatPedia deterministik, red flag.
  - **Info:** sumber P3K, disclaimer, penjelasan demo, narasi pilot sekolah.
- Wound Guide bukan tab kelima; ia kartu di dalam P3K.
- Header: nama Safety1, status online/offline, badge SIMULASI jika demo.
- Kartu darurat selalu punya tombol 112 yang besar.
- Tidak ada modal yang memblokir alur darurat.
- Reduced motion dihormati; animasi pulse metronom bisa dimatikan.
- Disclaimer AI dan ObatPedia tidak boleh tersembunyi di footer.

### Alur demo 3 menit

1. **0:00–0:20 — Masalah.** “Bantuan datang 10+ menit; empat menit pertama milik orang awam.”
2. **0:20–1:20 — P3K.** Peta gempa demo → warning radius → korban tidak respon → 112 → metronom 110 BPM → panduan RJP → KOMPAK siap dikirim.
3. **1:20–2:10 — AI sebagai pendukung.** Foto luka bakar → AI menolak memberikan diagnosis, memberi langkah P3K → timer bilas 20 menit. ObatPedia: “nyeri dada” → hasil obat dikunci → 112. Jika AI gagal/timeout, ganti dengan checklist luka manual + Burn Timer, lalu red flag ObatPedia.
4. **2:10–2:40 — Kode.** AudioContext scheduler, Route Handler, dynamic import Leaflet, Zod guardrail.
5. **2:40–3:00 — Penutup.** “AI boleh membantu, tapi nyawa tidak boleh menunggu AI.” Rencana pilot sekolah.

---

## 9. Non-Functional Requirements

- **Build:** `npm run build` dan `npm run lint` bersih.
- **Performance:** halaman awal mobile-friendly; Leaflet tidak ikut bundle awal (dynamic import). Tidak menjanjikan FCP < 1 detik secara absolut; target praktis: app shell cepat dan peta menyusul.
- **Aksesibilitas:** kontras tinggi, label tombol jelas, fokus keyboard, teks alternatif.
- **Privasi:** foto tidak disimpan di server Safety1; foto diteruskan ke provider AI untuk diproses. Kebijakan retensi provider harus dicek; jangan klaim “tidak dilog” tanpa bukti. Tidak ada akun.
- **Keamanan:** API key hanya di env Vercel; tidak pernah dikirim ke client. Batas ukuran request 4 MB; timeout 20 detik; best-effort in-memory rate limit per IP. Ini bukan pengganti WAF, jadi endpoint tidak dipromosikan sebagai API publik.
- **Etika:** disclaimer “bukan pengganti tenaga medis” di AI, ObatPedia, dan RJP. Copy P3K ditinjau oleh PMR; data obat hanya mengutip label/kemasan, bukan rekomendasi farmasi. Review apoteker/dokter tetap diutamakan jika tersedia.
- **Ketahanan:** AI/map failure tidak memblokir P3K.

---

## 10. Testing & Verifikasi

### Unit (Vitest)

- Parser BMKG: koordinat, magnitudo, kedalaman.
- Hazard buffer: di dalam/luar 50 km; hanya aktif untuk M ≥ 6.0.
- Red flag: daftar frasa wajib memicu emergency lock.
- ASNT: Nyeri/Tidak Respon masuk evaluasi darurat; RJP hanya setelah cek napas abnormal.
- Obat: pencarian kata kunci, tidak mengembalikan obat untuk red flag, dan tidak memanggil AI.
- AI schema: output valid/invalid; low confidence → refusal.
- KOMPAK: format teks dan escaping.
- Review manusia: PMR meninjau copy P3K, urutan ASNT/cek napas, dan daftar red flag; data obat dicek terhadap label/kemasan.

### Manual / Demo

- Geolocation diizinkan dan ditolak.
- Demo Mode menampilkan badge SIMULASI.
- Metronom start/stop, tidak drift terasa selama 60 detik.
- Offline setelah initial load: P3K dan Obat tetap terbuka tanpa panggilan AI.
- AI timeout/error → fallback statis.
- AI vision gagal/timeout → checklist luka manual + Burn Timer tetap jalan.
- Foto buram → minta ulang, bukan menebak.
- Red flag ObatPedia → tidak ada kartu obat.
- Atribusi OpenStreetMap terlihat.
- Tampilan 360 px dan 390 px.
- `npm run build` di Vercel preview.

---

## 11. Deployment

- Vercel project dengan environment `Production` dan `Preview` terpisah.
- Env server-only:
  - `AI_BASE_URL`
  - `AI_API_KEY`
  - `AI_TEXT_MODEL`
  - `AI_VISION_MODEL`
- Env publik opsional:
  - `NEXT_PUBLIC_MAP_TILE_URL`
  - `NEXT_PUBLIC_MAP_ATTRIBUTION`
- Tidak ada `NEXT_PUBLIC_AI_*`.
- Domain preview dipakai untuk video; production untuk submission.
- GitHub Pages tidak dipakai karena Route Handler dan AI proxy tidak kompatibel dengan static export.

---

## 12. Timeline (asumsi 4 hari kerja)

| Hari | Fokus |
|---|---|
| 1 | Scaffold, design tokens, types, `meds.json`, app shell, peta BMKG + demo mode. **Kunci endpoint/nama model vision di akhir hari ini.** |
| 2 | ASNT + cek napas, metronom, RJP, KOMPAK, PWA/offline |
| 3 | ObatPedia deterministik; AI route + Wound Guide; burn timer; safety tests |
| 4 | Testing, aksesibilitas, deploy Vercel, rekaman video 3 menit |

Jika deadline kurang dari 4 hari, urutan potong: AI Wound Guide → PWA → peta. P3K tidak boleh dipotong. Jika AI Wound Guide dipotong, naskah video memakai fallback checklist luka + red flag ObatPedia; jangan menulis akt 3 yang bergantung pada AI Vision.

---

## 13. Risiko & Mitigasi

| Risiko | Mitigasi |
|---|---|
| Model vision error/timeout saat demo | Fallback checklist manual + Burn Timer; akt 3 tetap bisa ditutup dengan red flag ObatPedia. |
| Gempa live tidak relevan saat demo | Demo Mode dengan badge SIMULASI. |
| Geolocation ditolak | Pilihan lokasi manual + lokasi demo. |
| Metronom drift | Web Audio lookahead scheduler. |
| Video YouTube tidak bisa di-embed | Fallback teks + tautan; konten RJP tetap offline. |
| Service worker bikin cache basi | Versi cache, cleanup, network-first untuk dokumen. |
| AI lambat saat demo | Timeout 20 dtk + fallback statis; rekam dengan koneksi stabil. |
| Konten medis salah | Sumber tetap, review manual, disclaimer, no AI-generated procedure. |
| Tidak ada reviewer farmasi | PMR meninjau copy P3K; dataset obat dibatasi 8–10 entri dengan kutipan label, disebut “informasi kemasan”, bukan rekomendasi. |
| Endpoint AI disalahgunakan | Body limit, timeout, best-effort rate limit; jangan promosikan endpoint. |
| Tile OSM melanggar kebijakan | Atribusi jelas; siapkan fallback CARTO/MapTiler via env. |
| Data BMKG berubah format | Parser toleran + unit test + fallback pesan error. |

---

## 14. Open Items

1. **Provider AI:** vision sudah dikonfirmasi. Masih perlu base URL, nama model text/vision, dan kebijakan retensi. Dikunci akhir Hari 1.
2. **Deadline riil:** dokumen ini mengasumsikan 4 hari kerja.
3. **Review medis:** user adalah PMR, jadi copy P3K ditinjau sendiri. Dataset obat tetap dibatasi 8–10 entri dengan kutipan label; review apoteker/dokter bersifat opsional dan diutamakan jika ada.
4. **Video RJP:** URL YouTube yang stabil dan boleh di-embed.
5. **Lokasi/nama sekolah untuk skenario demo:** fiktif atau nyata dengan izin.
6. **Aturan lomba:** konfirmasi tidak ada provider/stack wajib. User sudah menyatakan tidak wajib Gemini, tetapi rulebook tetap perlu dicek.

---

## 15. Yang Diserahkan ke Builder

- Detail komponen dan state management.
- Pemilihan library PWA spesifik (service worker manual sudah dipilih).
- Desain visual final dalam Tailwind.
- Isi lengkap `meds.json` dan sumbernya.
- Prompt AI dan schema final.
- Strategi cache dan versi service worker.
- Implementasi rate limiter best-effort dan fallback tile peta.
- Penyesuaian timeline setelah deadline diketahui.
