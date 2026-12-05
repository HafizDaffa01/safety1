"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

const BPM = 110;
const BEAT_SECONDS = 60 / BPM;

export function RjpMetronome() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [beat, setBeat] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const contextRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const nextBeatRef = useRef(0);
  const visualTimersRef = useRef<number[]>([]);

  const tick = useCallback(function scheduleBeat() {
    const context = contextRef.current;
    if (!context) return;

    while (nextBeatRef.current < context.currentTime + 0.1) {
      const when = nextBeatRef.current;
      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(880, when);
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.exponentialRampToValueAtTime(0.22, when + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.08);

      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(when);
      oscillator.stop(when + 0.09);

      const visualDelay = Math.max(0, (when - context.currentTime) * 1000);
      visualTimersRef.current.push(
        window.setTimeout(() => setBeat((value) => value + 1), visualDelay),
      );

      nextBeatRef.current += BEAT_SECONDS;
    }

    timerRef.current = window.setTimeout(scheduleBeat, 25);
  }, []);

  const stop = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    for (const timer of visualTimersRef.current) {
      window.clearTimeout(timer);
    }
    visualTimersRef.current = [];
    setIsPlaying(false);
  }, []);

  const start = useCallback(async () => {
    if (isPlaying) return;

    const Context =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;

    if (!Context) {
      setError("Browser ini tidak mendukung Web Audio API.");
      return;
    }

    try {
      if (!contextRef.current) {
        contextRef.current = new Context();
      }
      const context = contextRef.current;
      await context.resume();
      setError(null);
      nextBeatRef.current = context.currentTime + 0.08;
      setIsPlaying(true);
      tick();
    } catch {
      setError("Audio tidak bisa dimulai. Coba tekan lagi setelah berinteraksi dengan halaman.");
    }
  }, [isPlaying, tick]);

  useEffect(() => {
    return () => {
      stop();
      if (contextRef.current) {
        void contextRef.current.close();
        contextRef.current = null;
      }
    };
  }, [stop]);

  return (
    <div className="rounded-2xl border border-red-400/30 bg-red-500/5 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wide text-red-100">
            Metronom RJP · 110 BPM
          </h3>
          <p className="mt-1 text-sm text-red-100/75">
            Ikuti irama beep untuk kompresi dada. Jangan berhenti sampai bantuan datang.
          </p>
        </div>
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-full border-2 text-sm font-black transition ${
            isPlaying
              ? "border-red-300 bg-red-500 text-white"
              : "border-red-400/30 bg-red-950/50 text-red-200"
          }`}
          style={{ transform: `scale(${isPlaying && beat % 2 === 0 ? 1.06 : 1})` }}
          aria-hidden="true"
        >
          ♥
        </div>
      </div>

      <button
        type="button"
        onClick={isPlaying ? stop : () => void start()}
        aria-pressed={isPlaying}
        className={`mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-black tracking-wide transition focus-visible:outline-2 focus-visible:outline-offset-2 ${
          isPlaying
            ? "bg-red-600 text-white hover:bg-red-500 focus-visible:outline-red-300"
            : "bg-amber-400 text-slate-950 hover:bg-amber-300 focus-visible:outline-amber-200"
        }`}
      >
        {isPlaying ? (
          <VolumeX className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Volume2 className="h-5 w-5" aria-hidden="true" />
        )}
        {isPlaying ? "STOP METRONOM" : "NYALAKAN RITME RJP"}
      </button>
      <p className="sr-only" aria-live="polite">
        {isPlaying ? "Metronom aktif pada 110 BPM" : "Metronom berhenti"}
      </p>
      {error && <p className="mt-2 text-sm text-amber-200">{error}</p>}
    </div>
  );
}