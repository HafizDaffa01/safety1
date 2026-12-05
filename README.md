# Safety1

**AI-assisted, never AI-dependent.** Safety1 adalah web app P3K untuk sekolah dan rumah: triase ASNT, cek napas, metronom RJP 110 BPM, form serah terima KOMPAK, peta gempa BMKG, dan AI wound guide yang bisa menolak menjawab.

## Stack

- Next.js 16 App Router + TypeScript + React 19
- Tailwind CSS 4 + Lucide React
- Leaflet + React Leaflet + Turf
- Zod + Vitest
- Vercel (production & preview terpisah)

## Routes

- `/` — landing screen: logo Safety1 + empat kartu navigasi (Peta, P3K, Obat, Info), tanpa bottom bar.
- `/peta` — peta gempa BMKG, radius bahaya, lokasi, Demo Mode.
- `/p3k` — ASNT, cek napas, metronom, KOMPAK, Wound Guide.
- `/obat` — ObatPedia deterministik.
- `/info` — sumber, disclaimer, narasi pilot.

Halaman aplikasi memakai bottom nav `next/link`; landing `/` memakai kartu navigasi. Back/forward browser bekerja dan tab aktif mengikuti URL.

## Menjalankan

```bash
npm install
cp .env.example .env.local
npm run dev
```

Buka `http://localhost:3000`. Untuk mode presentasi, buka `/?demo=1` atau tekan tombol **Demo** di header. Semua data sintetis diberi badge **SIMULASI**.

## Environment

Hanya variabel server yang menyentuh API key:

```bash
AI_BASE_URL=https://api.example.com/v1
AI_API_KEY=...
AI_VISION_MODEL=gemini-3-1-flash-lite
AI_TEXT_MODEL=...
```

Opsional:

```bash
NEXT_PUBLIC_MAP_TILE_URL=
NEXT_PUBLIC_MAP_ATTRIBUTION=
NEXT_PUBLIC_RJP_VIDEO_URL=
```

Model vision wajib menerima input gambar. Model reasoning yang butuh lebih dari 20 detik akan dihentikan dan UI memakai panduan P3K statis. Tanpa env AI, `/api/ai` mengembalikan `503 AI_NOT_CONFIGURED`. Tidak ada `NEXT_PUBLIC_AI_*`.

## Scripts

```bash
npm run dev        # development
npm run build      # production build
npm start          # jalankan hasil build
npm run lint       # ESLint
npm run test       # Vitest
```

## Alur demo 3 menit

1. **0:00–0:20** — Bantuan datang 10+ menit; empat menit pertama milik orang awam.
2. **0:20–1:20** — Peta gempa SIMULASI → warning radius → korban tidak respon → 112 → metronom 110 BPM → panduan RJP → KOMPAK siap dikirim.
3. **1:20–2:10** — Foto luka → AI menolak diagnosis, memberi langkah P3K → timer bilas 20 menit. ObatPedia: “nyeri dada” → hasil obat dikunci → 112.
4. **2:10–2:40** — AudioContext scheduler, Route Handler, dynamic import Leaflet, Zod guardrail.
5. **2:40–3:00** — “AI boleh membantu, tapi nyawa tidak boleh menunggu AI.”

## Safety model

- Red flag dan pre-check luka adalah aturan deterministik, bukan AI.
- AI tidak memberi diagnosis, nama obat, atau dosis.
- Output AI divalidasi Zod; output invalid dibuang.
- AI timeout/error tidak memblokir P3K, metronom, atau panggilan darurat.
- Panggilan 112/119 hanya lewat aksi pengguna; tidak ada auto-dial.
- `meds.json` hanya 8–10 entri dengan kutipan label; bukan resep.
- P3K ditinjau PMR; review dokter/apoteker tetap diutamakan jika tersedia.

## Offline

PWA meng-cache app shell, aset statis, ikon, dan `meds.json`. P3K dan ObatPedia tetap terbuka setelah aplikasi pernah dimuat. Peta, tile, dan AI tetap butuh jaringan. Klaim yang dipakai: **“Mode P3K tetap berjalan setelah aplikasi pernah dimuat”**, bukan 100% offline.

## Deploy

1. Import repo ke Vercel.
2. Set env production dan preview secara terpisah.
3. Deploy. Pastikan `/api/earthquake` dan `/api/ai` berjalan di Node runtime.
4. Rekam demo dari preview/production; jangan mengandalkan gempa live.

## Struktur

```text
app/                  # layout, page, Route Handlers
components/           # shell, map, firstaid, meds, ai, info
lib/                  # domain logic, schema, demo data
public/data/meds.json # dataset obat lokal
public/sw.js          # service worker
docs/                 # PRD, design doc, implementation plan
```

## Disclaimer

Safety1 adalah alat bantu pertolongan pertama untuk orang awam, bukan pengganti diagnosis atau penanganan tenaga medis profesional.