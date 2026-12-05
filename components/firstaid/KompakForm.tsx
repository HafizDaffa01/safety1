"use client";

import { useEffect, useMemo, useState } from "react";
import { Clipboard, ClipboardCheck, FileText, Share2 } from "lucide-react";
import { formatKompak } from "@/lib/kompak";
import type { KompakData } from "@/lib/types";

const EMPTY: KompakData = {
  keluhan: "",
  obat: "",
  makanan: "",
  penyakit: "",
  alergi: "",
  kejadian: "",
};

const fields: Array<{
  key: keyof KompakData;
  label: string;
  placeholder: string;
}> = [
  { key: "keluhan", label: "Keluhan", placeholder: "Contoh: sesak napas sejak 10 menit lalu" },
  { key: "obat", label: "Obat", placeholder: "Obat yang sedang diminum" },
  { key: "makanan", label: "Makanan", placeholder: "Makanan/minuman terakhir" },
  { key: "penyakit", label: "Penyakit", placeholder: "Riwayat penyakit" },
  { key: "alergi", label: "Alergi", placeholder: "Alergi obat/makanan" },
  { key: "kejadian", label: "Kejadian", placeholder: "Apa yang terjadi sebelum korban kolaps" },
];

const STORAGE_KEY = "safety1.kompak.v1";

export function KompakForm() {
  const [data, setData] = useState<KompakData>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const text = useMemo(() => formatKompak(data), [data]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as Partial<KompakData>;
          setData({ ...EMPTY, ...parsed });
        }
      } catch {
        // Ignore malformed drafts; the form still works from an empty state.
      } finally {
        setLoaded(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage can be unavailable in private mode; do not block the form.
    }
  }, [data, loaded]);

  const update = (key: keyof KompakData, value: string) => {
    setData((previous) => ({ ...previous, [key]: value }));
    setCopied(false);
  };

  const copy = async () => {
    setError(null);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setError("Clipboard tidak tersedia. Blok teks di bawah lalu salin manual.");
    }
  };

  const share = async () => {
    if (!navigator.share) {
      setError("Browser ini tidak mendukung Web Share. Gunakan tombol salin.");
      return;
    }
    try {
      await navigator.share({ title: "Riwayat KOMPAK — Safety1", text });
    } catch {
      // The user cancelled the share sheet; no action needed.
    }
  };

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
      <div className="flex items-center gap-2">
        <FileText className="h-5 w-5 text-sky-300" aria-hidden="true" />
        <h2 className="text-sm font-black uppercase tracking-wide text-white">
          Form KOMPAK
        </h2>
      </div>
      <p className="mt-1 text-sm text-slate-400">
        Ringkasan serah terima untuk tim medis: Keluhan, Obat, Makanan, Penyakit,
        Alergi, Kejadian.
      </p>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {fields.map((field) => (
          <label key={field.key} className="block text-sm font-semibold text-slate-300">
            {field.label}
            <textarea
              value={data[field.key]}
              onChange={(event) => update(field.key, event.target.value)}
              placeholder={field.placeholder}
              rows={2}
              className="mt-1 w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-base font-normal text-slate-100 placeholder:text-slate-500 focus:border-red-400/60 focus:outline-none focus:ring-2 focus:ring-red-400/40"
            />
          </label>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
          Pratinjau
        </p>
        <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-sm leading-relaxed text-slate-300">
          {text}
        </pre>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => void copy()}
          className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-sky-500 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-sky-400"
        >
          {copied ? (
            <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Clipboard className="h-4 w-4" aria-hidden="true" />
          )}
          {copied ? "Tersalin" : "Salin ringkasan"}
        </button>
        <button
          type="button"
          onClick={() => void share()}
          className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-sky-400/40 hover:text-sky-100"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
          Bagikan
        </button>
      </div>

      <div aria-live="polite" className="min-h-5">
        {copied && <p className="mt-2 text-xs text-emerald-300">Ringkasan disalin.</p>}
        {error && <p className="mt-2 text-xs text-amber-200">{error}</p>}
      </div>
    </section>
  );
}