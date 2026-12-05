import { Info, Pill, TriangleAlert } from "lucide-react";
import type { Med } from "@/lib/types";

export function MedCard({ med }: { med: Med }) {
  const isLimited = med.category === "bebas_terbatas";

  return (
    <article className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-black text-white">{med.name}</h3>
          <p className="text-sm text-slate-400">{med.genericName}</p>
        </div>
        <span
          className={`rounded-full border px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${
            isLimited
              ? "border-sky-400/30 bg-sky-400/10 text-sky-200"
              : "border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
          }`}
        >
          {isLimited ? "Bebas terbatas" : "Bebas"}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {med.forms.map((form) => (
          <span
            key={form}
            className="rounded-full bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-300"
          >
            {form}
          </span>
        ))}
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-300">
        <span className="font-bold text-slate-200">Indikasi: </span>
        {med.indications.join(", ")}
      </p>

      <div className="mt-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
          Dosis dari label
        </p>
        <p className="mt-1 text-sm leading-relaxed text-slate-200">{med.labelDose}</p>
        {med.maxDurationDays && (
          <p className="mt-1 text-xs text-amber-200/80">
            Tidak untuk penggunaan rutin lebih dari {med.maxDurationDays} hari tanpa
            evaluasi tenaga medis.
          </p>
        )}
      </div>

      {isLimited && (
        <div className="mt-2 flex items-start gap-2 rounded-xl border border-sky-400/20 bg-sky-400/5 px-3 py-2 text-xs text-sky-100/80">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Obat bebas terbatas: baca aturan pakai dan tanyakan apoteker, terutama untuk
          anak, ibu hamil/menyusui, atau obat lain yang sedang diminum.
        </div>
      )}

      <details className="mt-2 rounded-xl border border-slate-800 bg-slate-950/40 px-3 py-2">
        <summary className="flex min-h-10 cursor-pointer items-center gap-2 text-sm font-semibold text-amber-100">
          <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" />
          Peringatan & kontraindikasi
        </summary>
        <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-relaxed text-slate-300">
          {med.warnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
          {med.contraindications.map((contraindication) => (
            <li key={contraindication} className="text-red-200/80">
              Jangan jika: {contraindication}
            </li>
          ))}
        </ul>
      </details>

      <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-slate-500">
        <Pill className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
        Sumber: {med.source}
      </p>
    </article>
  );
}