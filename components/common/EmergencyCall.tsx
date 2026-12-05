import { PhoneCall } from "lucide-react";

export function EmergencyCall({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={
        compact
          ? "flex flex-wrap gap-2"
          : "rounded-2xl border border-red-500/40 bg-red-500/10 p-4"
      }
    >
      {!compact && (
        <p className="mb-3 text-sm font-semibold text-red-200">
          Hubungi bantuan darurat sekarang. Tetap dampingi korban.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <a
          href="tel:112"
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 font-bold text-white transition hover:bg-red-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300"
          aria-label="Hubungi nomor darurat 112"
        >
          <PhoneCall className="h-5 w-5" aria-hidden="true" />
          Hubungi 112
        </a>
        <a
          href="tel:119"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-red-400/40 bg-red-950/40 px-4 py-3 font-semibold text-red-100 transition hover:bg-red-900/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300"
          aria-label="Hubungi ambulans 119"
        >
          119
        </a>
      </div>
    </div>
  );
}