"use client";

import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  HeartPulse,
  RotateCcw,
  UserX,
  Wind,
} from "lucide-react";
import { EmergencyCall } from "@/components/common/EmergencyCall";
import { RjpGuide } from "@/components/firstaid/RjpGuide";
import { RjpMetronome } from "@/components/firstaid/RjpMetronome";
import { evaluateAsnt } from "@/lib/triage";
import type { AsntLevel, BreathingStatus } from "@/lib/types";

const levels: Array<{
  id: AsntLevel;
  label: string;
  description: string;
  icon: typeof Activity;
}> = [
  {
    id: "awas",
    label: "Awas",
    description: "Sadar dan responsif",
    icon: Activity,
  },
  {
    id: "suara",
    label: "Suara",
    description: "Merespons suara",
    icon: Wind,
  },
  {
    id: "nyeri",
    label: "Nyeri",
    description: "Hanya merespons nyeri",
    icon: AlertTriangle,
  },
  {
    id: "tidak_respon",
    label: "Tidak Respon",
    description: "Tidak merespons",
    icon: UserX,
  },
];

export function AsntTriage() {
  const [level, setLevel] = useState<AsntLevel | null>(null);
  const [breathing, setBreathing] = useState<BreathingStatus | null>(null);

  const needsBreathingCheck = level !== null && level !== "awas" && breathing === null;
  const outcome = level
    ? level === "awas"
      ? evaluateAsnt(level, "normal")
      : breathing
        ? evaluateAsnt(level, breathing)
        : null
    : null;

  const reset = () => {
    setLevel(null);
    setBreathing(null);
  };

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <HeartPulse className="h-5 w-5 text-red-300" aria-hidden="true" />
            <h2 className="text-sm font-black uppercase tracking-wide text-white">
              Triase ASNT
            </h2>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Pilih respons korban. Ini bukan diagnosis; ini penentu langkah pertama.
          </p>
        </div>
        {level && (
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-slate-500"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Ulangi
          </button>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {levels.map(({ id, label, description, icon: Icon }) => {
          const selected = level === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setLevel(id);
                setBreathing(null);
              }}
              aria-pressed={selected}
              className={`min-h-24 rounded-2xl border p-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 ${
                selected
                  ? "border-red-400/60 bg-red-500/15"
                  : "border-slate-700 bg-slate-950 hover:border-slate-500"
              }`}
            >
              <Icon
                className={`h-5 w-5 ${selected ? "text-red-200" : "text-slate-400"}`}
                aria-hidden="true"
              />
              <span className="mt-2 block text-base font-bold text-white">{label}</span>
              <span className="mt-0.5 block text-xs leading-snug text-slate-400">
                {description}
              </span>
            </button>
          );
        })}
      </div>

      {needsBreathingCheck && (
        <div className="mt-4 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4">
          <h3 className="text-sm font-bold text-amber-100">Cek napas korban</h3>
          <p className="mt-1 text-sm text-amber-100/80">
            Amati dada selama 10 detik. Jangan beri napas buatan jika belum terlatih.
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setBreathing("normal")}
              className="min-h-12 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-sm font-bold text-emerald-100 transition hover:bg-emerald-400/15"
            >
              Napas normal
            </button>
            <button
              type="button"
              onClick={() => setBreathing("abnormal")}
              className="min-h-12 rounded-xl border border-red-400/40 bg-red-500/15 px-3 py-2 text-sm font-bold text-red-100 transition hover:bg-red-500/20"
            >
              Tidak bernapas normal / ragu
            </button>
          </div>
        </div>
      )}

      {outcome && (
        <div
          className={`mt-4 rounded-xl border p-4 ${
            outcome.cpr
              ? "border-red-500/50 bg-red-500/10"
              : outcome.emergency
                ? "border-amber-400/30 bg-amber-400/10"
                : "border-emerald-400/25 bg-emerald-400/5"
          }`}
          aria-live="polite"
        >
          <div className="flex items-start gap-2">
            {outcome.emergency ? (
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-300" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" aria-hidden="true" />
            )}
            <p className="text-sm font-semibold leading-relaxed text-white">{outcome.message}</p>
          </div>

          {outcome.recoveryPosition && (
            <div className="mt-3 rounded-xl border border-amber-400/20 bg-slate-950/40 p-3 text-xs leading-relaxed text-amber-50/80">
              <strong className="text-amber-100">Posisi pemulihan:</strong> baringkan
              miring, tekuk tungkai atas, sangga kepala, dan jangan tinggalkan korban.
              Pantau napas sampai bantuan datang.
            </div>
          )}

          {outcome.call112 && (
            <div className="mt-3">
              <EmergencyCall compact />
            </div>
          )}
        </div>
      )}

      {outcome?.cpr && (
        <div className="mt-4 space-y-3">
          <RjpMetronome />
          <RjpGuide />
        </div>
      )}

      {!level && (
        <p className="mt-3 text-xs leading-relaxed text-slate-400">
          Jika ragu, perlakukan sebagai darurat. RJP hanya dimulai jika korban tidak
          bernapas normal.
        </p>
      )}
    </section>
  );
}