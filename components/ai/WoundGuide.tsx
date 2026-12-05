"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  Camera,
  CircleAlert,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  ShieldAlert,
  TimerReset,
  Upload,
} from "lucide-react";
import { BurnTimer } from "@/components/ai/BurnTimer";
import { Disclaimer } from "@/components/common/Disclaimer";
import { EmergencyCall } from "@/components/common/EmergencyCall";
import type { WoundAssessment } from "@/lib/types";

const prechecks = [
  { key: "bleeding", label: "Pendarahan hebat yang tidak berhenti" },
  { key: "burn", label: "Luka bakar luas atau di wajah" },
  { key: "unconscious", label: "Korban tidak sadar atau lemas berat" },
  { key: "eye", label: "Luka di mata, leher, atau sendi" },
] as const;

type PrecheckKey = (typeof prechecks)[number]["key"];

async function compressImage(file: File): Promise<{ base64: string; mimeType: string }> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);

    image.onload = () => {
      const maxSide = 1024;
      const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext("2d");

      if (!context) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Canvas tidak tersedia"));
        return;
      }

      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(objectUrl);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Gambar tidak bisa dibaca"));
    };

    image.src = objectUrl;
  });

  const [, base64 = ""] = dataUrl.split(",");
  return { base64, mimeType: "image/jpeg" };
}

export function WoundGuide() {
  const [checks, setChecks] = useState<Record<PrecheckKey, boolean>>({
    bleeding: false,
    burn: false,
    unconscious: false,
    eye: false,
  });
  const [preview, setPreview] = useState<string | null>(null);
  const [image, setImage] = useState<{ base64: string; mimeType: string } | null>(null);
  const [assessment, setAssessment] = useState<WoundAssessment | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showTimer, setShowTimer] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasRedFlag = Object.values(checks).some(Boolean);
  const refused =
    assessment !== null &&
    (assessment.imageQuality === "poor" || assessment.confidence === "low");

  const reset = () => {
    setChecks({ bleeding: false, burn: false, unconscious: false, eye: false });
    setPreview(null);
    setImage(null);
    setAssessment(null);
    setError(null);
    setShowTimer(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Pilih file gambar (JPEG, PNG, atau WEBP).");
      return;
    }

    setError(null);
    setAssessment(null);
    setShowTimer(false);

    try {
      const compressed = await compressImage(file);
      setImage(compressed);
      setPreview(`data:${compressed.mimeType};base64,${compressed.base64}`);
    } catch {
      setError("Gambar tidak bisa diproses. Coba foto lain.");
    }
  };

  const analyze = async () => {
    if (!image || hasRedFlag) return;

    setLoading(true);
    setError(null);
    setAssessment(null);

    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: image.base64,
          mimeType: image.mimeType,
        }),
      });

      const data = (await response.json()) as {
        assessment?: WoundAssessment;
        error?: string;
        code?: string;
      };

      if (!response.ok || !data.assessment) {
        setError(data.error ?? "AI sedang tidak tersedia. Gunakan panduan P3K statis.");
        return;
      }

      setAssessment(data.assessment);
    } catch {
      setError("Koneksi ke AI gagal. Gunakan panduan P3K statis.");
    } finally {
      setLoading(false);
    }
  };

  const loadSample = async () => {
    try {
      const response = await fetch("/demo/wound-sample.jpg");
      if (!response.ok) throw new Error("Contoh tidak tersedia");
      const blob = await response.blob();
      const file = new File([blob], "wound-sample.jpg", {
        type: blob.type || "image/jpeg",
      });
      await handleFile(file);
    } catch {
      setError("Contoh foto tidak tersedia. Unggah foto sendiri.");
    }
  };

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-violet-300" aria-hidden="true" />
            <h2 className="text-sm font-black uppercase tracking-wide text-white">
              AI Wound Guide
            </h2>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-slate-400">
            Foto luka untuk panduan P3K. AI tidak mendiagnosis dan tidak memberi obat.
          </p>
        </div>
        <span className="rounded-full border border-violet-400/30 bg-violet-400/10 px-2 py-1 text-[10px] font-bold text-violet-200">
          BUKAN DIAGNOSIS
        </span>
      </div>

      {(preview || assessment) && (
        <button
          type="button"
          onClick={reset}
          className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-slate-500"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Mulai ulang
        </button>
      )}

      <div className="mt-3 space-y-2 rounded-xl border border-slate-800 bg-slate-950/50 p-3">
        {prechecks.map((item) => (
          <label
            key={item.key}
            className="flex min-h-12 cursor-pointer items-center gap-3 text-sm font-medium text-slate-300"
          >
            <input
              type="checkbox"
              checked={checks[item.key]}
              onChange={(event) =>
                setChecks((previous) => ({ ...previous, [item.key]: event.target.checked }))
              }
              className="h-5 w-5 accent-red-500"
            />
            {item.label}
          </label>
        ))}
      </div>

      {hasRedFlag && (
        <div className="mt-3 rounded-xl border border-red-500/40 bg-red-500/10 p-4">
          <div className="flex items-start gap-2">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-300" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-red-100">
                Jangan menunggu AI. Ini tanda darurat.
              </p>
              <p className="mt-1 text-sm text-red-100/80">
                Hentikan alur foto dan hubungi bantuan sekarang.
              </p>
              <div className="mt-3">
                <EmergencyCall compact />
              </div>
            </div>
          </div>
        </div>
      )}

      {!hasRedFlag && (
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(event) => void handleFile(event.target.files?.[0])}
            className="sr-only"
            aria-label="Unggah foto luka"
          />

          {preview ? (
            <div className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
              {/* User-selected local preview; not sent anywhere until analyze is pressed. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="Pratinjau foto luka" className="max-h-72 w-full object-contain" />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 flex min-h-32 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-700 bg-slate-950/50 px-4 py-6 text-slate-400 transition hover:border-violet-400/40 hover:text-violet-100"
            >
              <Upload className="h-6 w-6" aria-hidden="true" />
              <span className="text-sm font-semibold">Ambil atau unggah foto luka</span>
              <span className="text-[11px]">JPEG/PNG/WEBP · dikompres sebelum dikirim</span>
            </button>
          )}

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-violet-400/40 hover:text-violet-100"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              {preview ? "Ganti foto" : "Pilih foto"}
            </button>
            <button
              type="button"
              onClick={() => void loadSample()}
              disabled={loading}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-violet-400/40 hover:text-violet-100 disabled:opacity-40"
            >
              <ImageIcon className="h-4 w-4" aria-hidden="true" />
              Coba contoh
            </button>
            <button
              type="button"
              onClick={() => void analyze()}
              disabled={!image || loading}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-violet-500 px-4 py-2 text-xs font-bold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              )}
              {loading ? "Menganalisis…" : "Analisis dengan AI"}
            </button>
          </div>
          <p className="mt-2 text-[10px] text-slate-500">
            Contoh adalah ilustrasi sintetis, bukan foto medis. Gunakan foto asli untuk
            analisis yang bermakna.
          </p>

          {error && (
            <div className="mt-3 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-100">
              <p className="font-semibold">AI tidak dipakai.</p>
              <p className="mt-1 text-amber-100/80">{error}</p>
              <p className="mt-1 text-amber-100/70">
                Ikuti panduan P3K statis di bawah. Jangan menunggu AI.
              </p>
            </div>
          )}

          {assessment && (
            <div
              className={`mt-3 rounded-xl border p-4 ${
                refused
                  ? "border-amber-400/40 bg-amber-400/10"
                  : assessment.escalate
                    ? "border-red-500/40 bg-red-500/10"
                    : "border-slate-700 bg-slate-950/60"
              }`}
              aria-live="polite"
            >
              {refused && assessment.escalate && (
                <div className="mb-3 rounded-xl border border-red-400/40 bg-red-950/40 p-3">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" aria-hidden="true" />
                    <p className="text-xs text-red-100">
                      {assessment.escalateReason ??
                        "AI tidak yakin, tetapi ada tanda yang perlu dievaluasi segera."}
                    </p>
                  </div>
                  <div className="mt-2">
                    <EmergencyCall compact />
                  </div>
                </div>
              )}
              {refused ? (
                <div>
                  <div className="flex items-start gap-2">
                    <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-bold text-amber-100">
                        Foto belum cukup jelas. AI menolak menebak.
                      </p>
                      <p className="mt-1 text-sm text-amber-100/80">
                        Ambil foto ulang dengan cahaya cukup dan jarak dekat, atau ikuti
                        panduan P3K statis.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl border border-amber-300/30 bg-slate-950/40 px-3 py-2 text-xs font-semibold text-amber-100"
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    Ambil foto ulang
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-slate-800 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-200">
                      {assessment.severity}
                    </span>
                    <span className="rounded-full bg-slate-800 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-300">
                      Keyakinan: {assessment.confidence}
                    </span>
                    <span className="rounded-full bg-slate-800 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-300">
                      Foto: {assessment.imageQuality}
                    </span>
                  </div>

                  <div className="mt-3">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400">
                      Yang terlihat
                    </h3>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-sm text-slate-200">
                      {assessment.observable.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-3">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400">
                      Lakukan
                    </h3>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-sm text-emerald-100">
                      {assessment.immediateActions.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-3">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400">
                      Hindari
                    </h3>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-sm text-amber-100">
                      {assessment.avoid.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  {assessment.escalate && (
                    <div className="mt-3 rounded-xl border border-red-400/40 bg-red-950/40 p-3">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" aria-hidden="true" />
                        <p className="text-xs text-red-100">
                          {assessment.escalateReason ?? "Sebaiknya segera dievaluasi tenaga medis."}
                        </p>
                      </div>
                      <div className="mt-2">
                        <EmergencyCall compact />
                      </div>
                    </div>
                  )}

                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => setShowTimer((value) => !value)}
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-orange-300/30 bg-orange-400/10 px-3 py-2 text-xs font-bold text-orange-100"
                    >
                      <TimerReset className="h-4 w-4" aria-hidden="true" />
                      {showTimer ? "Sembunyikan timer" : "Jika ini luka bakar, mulai timer 20 menit"}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {showTimer && !refused && (
            <div className="mt-3">
              <BurnTimer />
            </div>
          )}
        </>
      )}

      <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400">
          P3K luka ringan (selalu tersedia)
        </h3>
        <ol className="mt-2 list-decimal space-y-1 pl-4 text-sm leading-relaxed text-slate-300">
          <li>Cuci tangan atau pakai sarung tangan bersih.</li>
          <li>Bersihkan luka dengan air bersih yang mengalir.</li>
          <li>Tekan perlahan jika berdarah, lalu tutup dengan kasa/plester bersih.</li>
          <li>Jangan beri odol, alkohol keras, atau ramuan tanpa petunjuk medis.</li>
          <li>Segera cari bantuan jika luka dalam, kotor, atau bertambah nyeri.</li>
        </ol>
      </div>

      <div className="mt-3">
        <Disclaimer>
          Foto diproses oleh provider AI dan tidak disimpan di server Safety1. Hasil AI
          bukan diagnosis; hentikan dan hubungi bantuan jika kondisi memburuk.
        </Disclaimer>
      </div>
    </section>
  );
}