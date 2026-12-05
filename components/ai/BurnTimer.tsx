"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, TimerReset } from "lucide-react";

const TOTAL_SECONDS = 20 * 60;

function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function BurnTimer() {
  const [remaining, setRemaining] = useState(TOTAL_SECONDS);
  const [running, setRunning] = useState(false);
  const endAtRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const pause = useCallback(() => {
    clearTimer();
    setRunning(false);
  }, [clearTimer]);

  const start = useCallback(() => {
    if (running) return;

    const startFrom = remaining <= 0 ? TOTAL_SECONDS : remaining;
    if (remaining <= 0) setRemaining(TOTAL_SECONDS);
    endAtRef.current = Date.now() + startFrom * 1000;
    setRunning(true);

    clearTimer();
    intervalRef.current = window.setInterval(() => {
      if (endAtRef.current === null) return;
      const next = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setRemaining(next);
      if (next === 0) {
        pause();
      }
    }, 250);
  }, [clearTimer, pause, remaining, running]);

  const reset = () => {
    pause();
    endAtRef.current = null;
    setRemaining(TOTAL_SECONDS);
  };

  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  return (
    <div className="rounded-2xl border border-orange-400/30 bg-orange-500/10 p-4">
      <div className="flex items-center gap-2">
        <TimerReset className="h-5 w-5 text-orange-200" aria-hidden="true" />
        <h3 className="text-sm font-black uppercase tracking-wide text-orange-100">
          Bilas luka bakar · 20 menit
        </h3>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-orange-100/75">
        Alirkan air bersih suhu ruang ke area luka. Jangan pakai es, odol, atau mentega.
        Hentikan dan cari bantuan jika luka luas atau korban lemas.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div
          className="rounded-2xl border border-orange-300/30 bg-slate-950/60 px-4 py-3 font-mono text-3xl font-black tabular-nums text-orange-100"
          aria-live="polite"
          aria-label={`Sisa waktu bilas ${formatClock(remaining)}`}
        >
          {formatClock(remaining)}
        </div>
        <button
          type="button"
          onClick={running ? pause : start}
          className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-orange-400 px-4 py-2 text-sm font-black text-slate-950 transition hover:bg-orange-300"
        >
          {running ? (
            <Pause className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4" aria-hidden="true" />
          )}
          {running ? "Jeda" : remaining === TOTAL_SECONDS ? "Mulai" : "Lanjutkan"}
        </button>
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-orange-300/30 bg-slate-950/60 px-4 py-2 text-sm font-semibold text-orange-100 transition hover:bg-slate-900"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset
        </button>
      </div>
    </div>
  );
}