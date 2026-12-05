"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Loader2,
  Pill,
  RotateCcw,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";
import { Disclaimer } from "@/components/common/Disclaimer";
import { EmergencyCall } from "@/components/common/EmergencyCall";
import { MedCard } from "@/components/meds/MedCard";
import { medSchema, searchMeds } from "@/lib/meds";
import { detectRedFlag } from "@/lib/triage";
import type { Med } from "@/lib/types";

const quickQueries = ["demam", "maag", "diare", "alergi", "batuk", "luka"];

export function ObatPedia() {
  const [meds, setMeds] = useState<Med[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch("/data/meds.json");
        if (!response.ok) throw new Error("Data obat tidak bisa dimuat.");
        const parsed = medSchema.array().parse(await response.json());
        if (!cancelled) setMeds(parsed);
      } catch (caught) {
        if (!cancelled) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Data obat tidak bisa dimuat.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  const redFlag = detectRedFlag(query);
  const results = useMemo(
    () => (redFlag ? [] : searchMeds(meds, query)),
    [meds, query, redFlag],
  );

  const retry = useCallback(() => setReloadToken((value) => value + 1), []);

  return (
    <div className="space-y-4">
      <header className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="flex items-center gap-2">
          <Pill className="h-5 w-5 text-emerald-300" aria-hidden="true" />
          <h1 className="text-xl font-black tracking-tight text-white">ObatPedia</h1>
        </div>
        <p className="mt-1 text-sm text-slate-400">
          Cari berdasarkan gejala. Hasil hanya dari dataset lokal dan label kemasan;
          bukan resep.
        </p>

        <label className="mt-4 block">
          <span className="sr-only">Cari gejala</span>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Contoh: perut melilit, demam, gatal…"
              className="min-h-12 w-full rounded-xl border border-slate-700 bg-slate-950 pl-9 pr-11 text-base text-slate-100 placeholder:text-slate-500 focus:border-emerald-400/50 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Hapus pencarian"
                className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </label>

        <div className="mt-3 flex flex-wrap gap-2">
          {quickQueries.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setQuery(item)}
              className="min-h-11 rounded-full border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-300 transition hover:border-emerald-400/40 hover:text-emerald-100"
            >
              {item}
            </button>
          ))}
        </div>
      </header>

      {redFlag && (
        <section
          role="alert"
          className="rounded-2xl border border-red-500/40 bg-red-500/10 p-4"
        >
          <div className="flex items-start gap-2">
            <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-red-300" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-black uppercase tracking-wide text-red-100">
                Ini bukan pencarian obat
              </h2>
              <p className="mt-1 text-sm text-red-100/85">
                Kata kunci “{redFlag}” bisa menandakan kondisi darurat. Obat tidak
                ditampilkan. Hubungi bantuan sekarang.
              </p>
              <div className="mt-3">
                <EmergencyCall compact />
              </div>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-xl border border-red-300/30 bg-slate-950/40 px-3 py-2 text-xs font-semibold text-red-100"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Saya mengerti, mulai ulang
              </button>
            </div>
          </div>
        </section>
      )}

      {loading && (
        <div className="flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Memuat dataset obat lokal…
        </div>
      )}

      {error && !loading && (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-100">
          <p className="font-semibold">ObatPedia belum bisa memuat data.</p>
          <p className="mt-1 text-amber-100/75">{error}</p>
          <button
            type="button"
            onClick={retry}
            className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-xl border border-amber-300/30 bg-slate-950/40 px-3 py-2 text-xs font-semibold text-amber-100"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Coba lagi
          </button>
        </div>
      )}

      {!loading && !error && !redFlag && (
        <>
          {query.trim() === "" ? (
            <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 text-sm text-slate-300">
              <h2 className="text-sm font-bold text-white">Mulai dari gejala</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Contoh: “demam dan sakit kepala”, “perut perih”, “gatal dan bersin”.
                Jika muncul kata bahaya seperti muntah darah atau nyeri dada, pencarian
                akan dikunci dan diganti peringatan darurat.
              </p>
              <p className="mt-3 text-[11px] text-slate-500">
                {meds.length} obat dalam dataset lokal.
              </p>
            </section>
          ) : results.length === 0 ? (
            <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 text-sm text-slate-300">
              <p className="font-semibold text-white">Tidak ada obat yang cocok.</p>
              <p className="mt-1 text-sm text-slate-400">
                Jangan menebak. Tanyakan apoteker atau tenaga medis. Jika gejala berat,
                hubungi 112.
              </p>
            </section>
          ) : (
            <section className="space-y-3" aria-live="polite">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white">
                  {results.length} hasil untuk “{query}”
                </h2>
              </div>
              {results.map((med) => (
                <MedCard key={med.id} med={med} />
              ))}
            </section>
          )}
        </>
      )}

      <Disclaimer>
        ObatPedia bukan resep dan tidak menggantikan apoteker/dokter. Jangan menggabungkan
        obat tanpa membaca label. Untuk anak, ibu hamil/menyusui, atau penyakit kronis,
        tanyakan tenaga medis.
      </Disclaimer>
    </div>
  );
}