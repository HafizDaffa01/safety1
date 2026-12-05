# Safety1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and verify the Safety1 Next.js app: deterministic P3K, BMKG map with demo mode, ObatPedia, guarded AI wound guide, and offline-capable shell.

**Architecture:** One App Router page with client-side tabs. Pure domain logic lives in `lib/`, UI in focused `components/` files, and server-only AI/BMKG access in Route Handlers. AI is never on the critical path; failures fall back to static P3K.

**Tech Stack:** Next.js 16 App Router, TypeScript, React 19, Tailwind CSS 4, Leaflet/React Leaflet, Turf, Zod, Vitest, Lucide React.

**Spec:** `docs/PRD.md` and `docs/superpowers/specs/2026-11-29-safety1-design.md`

## Global Constraints

- Deploy target: Vercel only; production and preview environments separate.
- No NASA FIRMS, weather layer, voice dispatcher, BYOK, or 100% offline claim.
- AI provider is provider-agnostic and server-only: `AI_BASE_URL`, `AI_API_KEY`, `AI_TEXT_MODEL`, `AI_VISION_MODEL`.
- AI never outputs diagnosis, medicine names, or dosages; invalid output is discarded.
- Emergency 112 is a user action (`tel:`), never auto-dial.
- P3K copy reviewed by PMR; `meds.json` limited to 8–10 label-cited entries.
- Touch targets ≥ 48×48 px; colors slate `#0f172a`, red `#ef4444`, amber `#f59e0b`, green `#10b981`.
- Demo Mode must label all synthetic data with **SIMULASI**.
- No `NEXT_PUBLIC_AI_*`; no secrets in client bundles.

## Review Focus

- Malformed or low-confidence AI response must never render as advice.
- A red-flag ObatPedia query must never show medicine cards.
- Unresponsive victim with normal breathing must get recovery position, not CPR; abnormal breathing gets CPR.
- Geolocation denial or BMKG failure must leave a usable manual/demo location and error state.
- Offline reload must keep P3K and ObatPedia usable while clearly disabling AI/map.

---

### Task 1: Scaffold and Test Harness

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `vitest.config.ts`
- Create: `app/layout.tsx`, `app/page.tsx`, `app/globals.css`
- Create: `lib/types.ts`
- Test: `lib/smoke.test.ts`

**Interfaces:**
- Produces: `npm run dev`, `npm run build`, `npm run lint`, `npm run test`; `@/*` path alias.

- [ ] **Step 1: Scaffold Next.js in a temp directory**

```bash
npx create-next-app@latest /tmp/opencode/safety1-scaffold \
  --ts --tailwind --eslint --app --no-src-dir \
  --import-alias "@/*" --use-npm --yes
```

- [ ] **Step 2: Copy scaffold files into the repo without touching `docs/` or `.git`**

Copy `app/`, `public/`, `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `.gitignore`, and `README.md` into the repo root.

- [ ] **Step 3: Install dependencies**

```bash
npm install leaflet react-leaflet @turf/distance @turf/bearing @turf/destination @turf/circle @turf/helpers zod lucide-react
npm install -D vitest
npm pkg set scripts.test="vitest run" scripts.test:watch="vitest"
```

- [ ] **Step 4: Add `lib/types.ts`**

```ts
export type LatLng = { lat: number; lng: number };

export type Earthquake = {
  dateTime: string;
  coordinates: [number, number]; // lat, lng
  magnitude: number;
  depthKm: number;
  region: string;
  potentialTsunami: string;
  shakemap?: string;
};

export type AsntLevel = "awas" | "suara" | "nyeri" | "tidak_respon";
export type BreathingStatus = "normal" | "abnormal";

export type AsntOutcome = {
  emergency: boolean;
  cpr: boolean;
  call112: boolean;
  recoveryPosition: boolean;
  needsBreathingCheck: boolean;
  message: string;
};

export type MedCategory = "bebas" | "bebas_terbatas";

export type Med = {
  id: string;
  name: string;
  genericName: string;
  category: MedCategory;
  forms: string[];
  indications: string[];
  symptomKeywords: string[];
  labelDose: string;
  warnings: string[];
  contraindications: string[];
  maxDurationDays?: number;
  source: string;
};

export type KompakData = {
  keluhan: string;
  obat: string;
  makanan: string;
  penyakit: string;
  alergi: string;
  kejadian: string;
};

export type WoundAssessment = {
  imageQuality: "poor" | "ok" | "good";
  confidence: "low" | "medium" | "high";
  observable: string[];
  severity: "minor" | "moderate" | "urgent";
  immediateActions: string[];
  avoid: string[];
  escalate: boolean;
  escalateReason?: string;
};

export type TabId = "peta" | "p3k" | "obat" | "info";
```

- [ ] **Step 5: Add `vitest.config.ts`**

```ts
import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: { environment: "node", include: ["**/*.test.ts"] },
  resolve: { alias: { "@": path.resolve(__dirname, ".") } },
});
```

- [ ] **Step 6: Write a smoke test and verify it fails before implementation**

`lib/smoke.test.ts`:

```ts
import { describe, expect, it } from "vitest";

describe("smoke", () => {
  it("runs", () => {
    expect(1 + 1).toBe(2);
  });
});
```

Run: `npm run test`
Expected: PASS (harness works).

- [ ] **Step 7: Verify build**

Run: `npm run build`
Expected: successful production build.

---

### Task 2: BMKG, Geo, Triage, and KOMPAK Logic

**Files:**
- Create: `lib/bmkg.ts`, `lib/geo.ts`, `lib/triage.ts`, `lib/kompak.ts`
- Test: `lib/bmkg.test.ts`, `lib/geo.test.ts`, `lib/triage.test.ts`, `lib/kompak.test.ts`

**Interfaces:**
- `parseBmkgAutoGempa(raw: unknown): Earthquake`
- `distanceKm(a: LatLng, b: LatLng): number`
- `isHazardous(quake: Earthquake, user: LatLng): boolean`
- `hazardCircle(center: LatLng, radiusKm?: number): GeoJSON.Feature<GeoJSON.Polygon>`
- `evacuationDirection(user: LatLng, quake: Earthquake): { bearingDeg: number; compass: string; destination: LatLng }`
- `detectRedFlag(text: string): string | null`
- `evaluateAsnt(level: AsntLevel, breathing: BreathingStatus): AsntOutcome`
- `formatKompak(data: KompakData): string`

- [ ] **Step 1: Write failing tests for BMKG parsing**

Cover a valid fixture with `"Coordinates": "3.00,126.76"`, `"Magnitude": "5.2"`, `"Kedalaman": "10 km"`; invalid/missing data throws. Run `npm run test -- lib/bmkg.test.ts`; expect FAIL.

- [ ] **Step 2: Implement `parseBmkgAutoGempa`**

Read `raw.Infogempa.gempa`, parse coordinates/magnitude/depth, validate finite numbers and coordinate ranges. Throw `Error("Format BMKG tidak dikenal")` on failure.

- [ ] **Step 3: Write failing geo tests**

Known ~111 km per degree latitude; hazard true only for M ≥ 6.0 within 50 km; evacuation bearing points away from epicenter. Run and expect FAIL.

- [ ] **Step 4: Implement geo helpers with Turf**

Use `@turf/distance`, `@turf/bearing`, `@turf/destination`, `@turf/circle`, `@turf/helpers`. Compass labels in Indonesian: Utara, Timur Laut, Timur, Tenggara, Selatan, Barat Daya, Barat, Barat Laut.

- [ ] **Step 5: Write failing triage tests**

Cases:
- `detectRedFlag("saya muntah darah")` returns a flag.
- `detectRedFlag("demam biasa")` returns null.
- `evaluateAsnt("awas","normal").cpr === false`.
- `evaluateAsnt("nyeri","normal")` → emergency true, cpr false, recoveryPosition true.
- `evaluateAsnt("tidak_respon","abnormal")` → cpr true, call112 true.
- `evaluateAsnt("suara","abnormal")` → cpr true.

- [ ] **Step 6: Implement triage rules**

Red flags include: muntah darah, bab berdarah, nyeri dada, sesak napas, pingsan, kejang, pendarahan hebat, tidak sadar, luka bakar luas, nyeri kepala hebat mendadak, leher kaku. Normalize lowercase and punctuation.

ASNT rule: `awas` is non-emergency; `suara`/`nyeri`/`tidak_respon` require breathing check. Abnormal breathing → CPR + 112; normal → recovery position + 112.

- [ ] **Step 7: Write failing KOMPAK test**

`formatKompak` includes all six labels and outputs `-` for empty fields.

- [ ] **Step 8: Implement `formatKompak`**

Return a plain-text block with lines `KELUHAN:`, `OBAT:`, `MAKANAN:`, `PENYAKIT:`, `ALERGI:`, `KEJADIAN:`.

- [ ] **Step 9: Run all unit tests**

Run: `npm run test`
Expected: PASS.

---

### Task 3: Meds Data and AI Schema

**Files:**
- Create: `public/data/meds.json`
- Create: `lib/meds.ts`, `lib/ai/schema.ts`
- Test: `lib/meds.test.ts`, `lib/ai/schema.test.ts`

**Interfaces:**
- `medSchema` (Zod), `searchMeds(meds: Med[], query: string): Med[]`
- `woundAssessmentSchema`, `parseWoundAssessment(value: unknown): WoundAssessment | null`, `extractJson(text: string): unknown`

- [ ] **Step 1: Write failing meds tests**

Load `public/data/meds.json`, validate with `medSchema`, expect 8–10 entries. `searchMeds(meds, "demam")` includes paracetamol; `searchMeds(meds, "alergi gatal")` includes an antihistamine; empty query returns `[]`.

- [ ] **Step 2: Create `meds.json` with 8–10 entries**

Use only common OTC products with label-cited `labelDose` and `source`. Do not invent dosages. Include paracetamol, ibuprofen, ORS/oralit, antasida, cetirizine, loratadine, chlorpheniramine, povidone iodine, dextromethorphan (bebas terbatas).

- [ ] **Step 3: Implement `medSchema` and `searchMeds`**

Score exact keyword matches and name matches; return unique meds sorted by score then name.

- [ ] **Step 4: Write failing AI schema tests**

Valid object passes; missing field fails; `confidence: "low"` still parses but UI must refuse; `extractJson` handles a fenced JSON block.

- [ ] **Step 5: Implement Zod schema and helpers**

Use `.strict()` so unknown fields fail. `parseWoundAssessment` returns `null` instead of throwing.

- [ ] **Step 6: Run tests**

Run: `npm run test`
Expected: PASS.

---

### Task 4: App Shell, Tabs, and Info

**Files:**
- Create: `components/shell/AppShell.tsx`, `components/shell/TabNav.tsx`, `components/shell/OfflineBadge.tsx`, `components/shell/DemoBadge.tsx`, `components/shell/ServiceWorkerRegister.tsx`
- Create: `components/common/Disclaimer.tsx`, `components/common/EmergencyCall.tsx`, `components/info/InfoTab.tsx`
- Modify: `app/page.tsx`, `app/layout.tsx`, `app/globals.css`

**Interfaces:**
- `AppShell` owns `tab: TabId` and `isDemo: boolean`.
- `EmergencyCall` renders `tel:112` and `tel:119` links.
- `InfoTab` renders sources, disclaimer, demo explanation, pilot narrative.

- [ ] **Step 1: Replace the scaffold page with a server shell**

`app/page.tsx` renders `<AppShell />`; `AppShell` is `"use client"`.

- [ ] **Step 2: Build tabs and header**

Tabs: Peta (`Map`), P3K (`HeartPulse`), Obat (`Pill`), Info (`Info`). Bottom nav on mobile, max-width container on desktop.

- [ ] **Step 3: Add online/offline badge and demo badge**

`useEffect` listens to `online`/`offline`. Demo state initializes from `?demo=1` and toggles with `history.replaceState`.

- [ ] **Step 4: Add InfoTab and disclaimer**

List BMKG, PMI/Kemenkes/PMR, OpenStreetMap attribution; explain SIMULASI; state “bukan pengganti tenaga medis”.

- [ ] **Step 5: Run lint/build**

Run: `npm run lint && npm run build`
Expected: PASS.

---

### Task 5: BMKG API and Map Tab

**Files:**
- Create: `app/api/earthquake/route.ts`
- Create: `components/map/MapTab.tsx`, `components/map/MapWrapper.tsx`, `components/map/DisasterMap.tsx`
- Create: `lib/demo.ts`
- Modify: `components/shell/AppShell.tsx`

**Interfaces:**
- `GET /api/earthquake` → `{ earthquake: Earthquake; fetchedAt: string }`
- `MapTab({ isDemo }: { isDemo: boolean })`
- `DisasterMap({ quake, userLocation, hazardous }: { quake: Earthquake; userLocation: LatLng; hazardous: boolean })`

- [ ] **Step 1: Implement the BMKG Route Handler**

Fetch `https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json` with `next: { revalidate: 60 }`, parse with `parseBmkgAutoGempa`, return JSON with `Cache-Control: public, s-maxage=60, stale-while-revalidate=300`. Return 502 on upstream failure.

- [ ] **Step 2: Add demo data**

`DEMO_LOCATION = { lat: -6.2, lng: 106.816 }`; `DEMO_QUAKE` is M6.5 at `[-6.1, 106.9]` with region prefixed `SIMULASI —`.

- [ ] **Step 3: Build MapTab state**

Fetch `/api/earthquake` unless `isDemo`. Geolocation with `navigator.geolocation`; on denial show manual location buttons (Jakarta, Bandung, Surabaya, Demo). Show loading/error cards; never blank.

- [ ] **Step 4: Build dynamic Leaflet wrapper**

`MapWrapper` uses `dynamic(() => import("./DisasterMap"), { ssr: false, loading: ... })`. `DisasterMap` imports `leaflet/dist/leaflet.css`, uses OSM `TileLayer` with attribution, `Marker` with a `divIcon`, `Circle` for 50 km hazard, and a dashed `Polyline` for the evacuation direction.

- [ ] **Step 5: Add warning overlay**

If `isHazardous`, show red card with distance, magnitude, and “menjauh dari episentrum” compass. If not, show green/neutral status.

- [ ] **Step 6: Manual verification**

Run `npm run dev`, open `/`, allow and deny geolocation, toggle `?demo=1`. Expected: map renders, demo warning appears, no hydration error.

---

### Task 6: P3K Tab

**Files:**
- Create: `components/firstaid/FirstAidTab.tsx`, `AsntTriage.tsx`, `RjpMetronome.tsx`, `RjpGuide.tsx`, `KompakForm.tsx`
- Modify: `components/shell/AppShell.tsx`

**Interfaces:**
- `FirstAidTab` composes ASNT, metronome, RJP guide, KOMPAK, and Wound Guide.
- `AsntTriage` uses `evaluateAsnt`.
- `RjpMetronome` has start/stop and 110 BPM status.

- [ ] **Step 1: Build ASNT UI**

Four 48px+ buttons. After non-Awas selection, show breathing check: “Napas normal” / “Tidak bernapas normal atau ragu”. Render outcome: emergency banner, `EmergencyCall`, recovery instructions, or `RjpMetronome` + RJP guide. Add “Ulangi triase”.

- [ ] **Step 2: Build metronome with Web Audio lookahead**

Use `AudioContext`, 110 BPM, 880 Hz beep, 100 ms lookahead, 25 ms scheduler, cleanup on stop/unmount. Start on user gesture. Show a visual pulse and `aria-live` status.

- [ ] **Step 3: Build RJP guide**

Static hands-only steps always visible. If `NEXT_PUBLIC_RJP_VIDEO_URL` is set, lazy-load a 16:9 `youtube-nocookie.com` iframe; otherwise show a search link and text fallback.

- [ ] **Step 4: Build KOMPAK form**

Six fields, formatted preview, copy button, Web Share API if available, localStorage draft. Show copied confirmation.

- [ ] **Step 5: Verify audio and form**

Run `npm run dev`; tap start, listen for 110 BPM; stop; fill KOMPAK and copy. Expected: no console errors, no autoplay.

---

### Task 7: ObatPedia

**Files:**
- Create: `components/meds/ObatPedia.tsx`, `components/meds/MedCard.tsx`
- Modify: `components/shell/AppShell.tsx`

**Interfaces:**
- `ObatPedia` fetches `/data/meds.json`, validates with `medSchema`, uses `detectRedFlag` and `searchMeds`.

- [ ] **Step 1: Build data loading and states**

Loading skeleton, error state with retry, empty query hint, no-result message.

- [ ] **Step 2: Build red-flag gate**

If `detectRedFlag(query)` returns a flag, hide all medicine cards and show emergency card with 112. Include a “Saya mengerti, kembali” reset.

- [ ] **Step 3: Build result cards**

Show generic name, category badge (green/blue), indications, label dose, warnings, contraindications, source. Keep disclaimer visible.

- [ ] **Step 4: Verify offline and red flags**

Load app, search “demam”, then search “muntah darah”. Expected: paracetamol cards for first; zero medicine cards for second.

---

### Task 8: AI Route and Wound Guide

**Files:**
- Create: `app/api/ai/route.ts`, `lib/ai/provider.ts`, `lib/ai/prompt.ts`, `lib/ai/rateLimit.ts`
- Create: `components/ai/WoundGuide.tsx`, `components/ai/BurnTimer.tsx`
- Create: `.env.example`
- Test: `lib/ai/schema.test.ts` (extends Task 3)

**Interfaces:**
- `POST /api/ai` body `{ imageBase64: string; mimeType: string }` → `{ assessment: WoundAssessment }` or `{ error: string; code: string }`.
- `callVisionProvider(input): Promise<unknown>`
- `WoundGuide` handles pre-check, image compression, fetch, result, fallback.
- `BurnTimer` counts down 20:00.

- [ ] **Step 1: Write failing provider/route tests**

Test `extractJson` and `parseWoundAssessment`; test that low confidence is parseable but UI refusal logic is separate. Route test can be manual.

- [ ] **Step 2: Implement provider adapter**

`AI_BASE_URL`, `AI_API_KEY`, `AI_VISION_MODEL`; POST to `${base}/chat/completions` with a data URL image and JSON-only prompt. Abort after 20 s. Return parsed JSON or throw.

- [ ] **Step 3: Implement Route Handler guardrails**

Validate body with Zod; reject >4 MB; allow `image/jpeg|png|webp`; best-effort per-IP rate limit (10 per 10 min); return 503 `AI_NOT_CONFIGURED` if env missing; 422 `AI_INVALID_OUTPUT` if schema fails.

- [ ] **Step 4: Build WoundGuide UI**

Pre-check checkboxes for heavy bleeding, large burn, unconscious, eye/neck wound. Any checked → emergency card and no AI call. Then camera/file input, client compression to 1024 px JPEG, preview, analyze button, loading/error states.

- [ ] **Step 5: Render guarded result**

Show image quality, confidence, observables, severity, actions, avoid list, escalation. If poor/low confidence, show retake + static P3K. If escalate, show 112. Always show “bukan diagnosis”.

- [ ] **Step 6: Add BurnTimer**

AI only suggests; show “Jika ini luka bakar, mulai bilas 20 menit” button. Timer with start/pause/reset and instructions “air mengalir, jangan es/odol”.

- [ ] **Step 7: Add fallback**

If fetch fails/timeout, show manual wound checklist + static P3K. Never block the P3K tab.

- [ ] **Step 8: Verify with and without env**

Without env: 503 + fallback. With env: upload image; malformed response → fallback. Manual test only.

---

### Task 9: PWA, Demo Mode, and Docs

**Files:**
- Create: `public/manifest.webmanifest`, `public/sw.js`, `public/icons/icon.svg`
- Create: `README.md`, `.env.example`
- Modify: `app/layout.tsx`, `components/shell/ServiceWorkerRegister.tsx`, `components/shell/AppShell.tsx`

**Interfaces:**
- Service worker caches `/`, `/_next/static/*`, `/data/meds.json`, icons; excludes `/api/*`, tiles, YouTube.
- `ServiceWorkerRegister` registers only in production.

- [ ] **Step 1: Add manifest and icon**

Name Safety1, short_name Safety1, start_url `/`, display standalone, theme `#0f172a`, background `#0f172a`, SVG icon.

- [ ] **Step 2: Add service worker**

Versioned cache. Cache-first for static assets/data/icons. Network-first for navigations with cached `/` fallback. Delete old caches on activate. Do not cache `/api/*` or cross-origin.

- [ ] **Step 3: Register service worker**

Client component; skip in development; log registration errors only in console.

- [ ] **Step 4: Write README and `.env.example`**

Document scripts, env vars, demo mode, offline scope, Vercel deploy, and the “AI-assisted, never AI-dependent” safety model.

- [ ] **Step 5: Verify offline**

`npm run build && npm start`; load `/`, switch DevTools offline, reload. Expected: P3K and ObatPedia still work; map/AI show unavailable; no blank page.

---

### Task 10: Final Verification

**Files:**
- Modify as needed from failures.

- [ ] **Step 1: Run unit tests**

Run: `npm run test`
Expected: all pass.

- [ ] **Step 2: Run lint and build**

Run: `npm run lint && npm run build`
Expected: clean.

- [ ] **Step 3: Smoke test production**

Run: `npm start`; curl `/`, `/api/earthquake`, `/data/meds.json`, `/manifest.webmanifest`.
Expected: 200s; BMKG JSON parses; no server errors.

- [ ] **Step 4: Manual safety checklist**

- Red flag “muntah darah” → no med cards.
- Nyeri + normal breathing → recovery, no CPR.
- Tidak Respon + abnormal breathing → CPR + metronome.
- Demo Mode → SIMULASI badge.
- AI without env → fallback.
- Offline reload → P3K/Obat work.
- 360 px viewport → no horizontal scroll.

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: build Safety1 competition MVP"
```

If the directory is not a git repo, initialize it first only if the user wants version control.

---

## Execution Handoff

Native execution chosen because tasks share interfaces and one app. Implement tasks in order, run the listed checks after each task, and do not claim completion without command output.
