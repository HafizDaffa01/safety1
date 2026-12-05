import { ExternalLink, PlayCircle } from "lucide-react";
import { Disclaimer } from "@/components/common/Disclaimer";

const steps = [
  "Pastikan area aman untuk penolong dan korban.",
  "Cek respons dan napas. Jika tidak bernapas normal, mulai RJP.",
  "Hubungi 112 atau minta orang lain menghubungi.",
  "Letakkan tumit tangan di tengah dada. Tekan kuat dan cepat, sekitar 5–6 cm.",
  "Ikuti metronom 110 BPM. Lanjutkan sampai bantuan datang atau korban bernapas normal.",
];

export function RjpGuide() {
  const videoUrl = process.env.NEXT_PUBLIC_RJP_VIDEO_URL;

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
      <div className="flex items-center gap-2">
        <PlayCircle className="h-5 w-5 text-red-300" aria-hidden="true" />
        <h2 className="text-sm font-black uppercase tracking-wide text-white">
          Panduan RJP hands-only
        </h2>
      </div>
      <ol className="mt-3 space-y-2 text-sm leading-relaxed text-slate-300">
        {steps.map((step, index) => (
          <li key={step} className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-500/15 text-xs font-black text-red-200">
              {index + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>

      {videoUrl ? (
        <div className="mt-4 aspect-video overflow-hidden rounded-xl border border-slate-800 bg-black">
          <iframe
            src={videoUrl}
            title="Video panduan RJP"
            className="h-full w-full"
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      ) : (
        <a
          href="https://www.youtube.com/results?search_query=hands+only+cpr+bahasa+indonesia"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-red-400/40 hover:text-red-100"
        >
          Cari video RJP berbahasa Indonesia
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
      )}

      <div className="mt-4">
        <Disclaimer>
          Ini panduan awam, bukan pelatihan resmi. Prioritaskan menghubungi 112 dan
          ikuti instruksi operator.
        </Disclaimer>
      </div>
    </section>
  );
}