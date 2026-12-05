import {
  BookOpen,
  Database,
  HeartHandshake,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { Disclaimer } from "@/components/common/Disclaimer";

const cards = [
  {
    icon: ShieldCheck,
    title: "AI-assisted, never AI-dependent",
    body: "ASNT, cek napas, metronom RJP, panggilan 112, dan KOMPAK berjalan tanpa AI. AI hanya membantu untuk luka, dan harus menolak saat gambar atau keyakinannya kurang.",
    tone: "border-emerald-400/25 bg-emerald-400/5",
  },
  {
    icon: BookOpen,
    title: "Konten P3K",
    body: "Disusun dari prinsip pertolongan pertama PMI/Kemenkes dan ditinjau oleh PMR. Safety1 tidak menggantikan pelatihan resmi atau tenaga medis.",
    tone: "border-sky-400/25 bg-sky-400/5",
  },
  {
    icon: Database,
    title: "Data obat",
    body: "ObatPedia hanya memuat 8–10 obat bebas/bebas terbatas dengan kutipan label kemasan. Tidak ada perhitungan dosis atau resep dari AI.",
    tone: "border-violet-400/25 bg-violet-400/5",
  },
  {
    icon: TriangleAlert,
    title: "Mode SIMULASI",
    body: "Demo Mode memakai gempa, lokasi, dan foto contoh. Semua elemen sintetis diberi badge SIMULASI agar tidak disangka data live.",
    tone: "border-amber-400/25 bg-amber-400/5",
  },
];

export function InfoTab() {
  return (
    <div className="space-y-5">
      <header className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-300">
          Tentang Safety1
        </p>
        <h1 className="mt-2 text-2xl font-black tracking-tight text-white">
          Empat menit pertama milik orang awam.
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
          Safety1 adalah pendamping P3K untuk sekolah dan rumah. Fokusnya bukan
          menggantikan tenaga medis, tetapi membuat langkah pertama tetap jelas
          saat panik, jaringan lemah, atau AI tidak bisa diandalkan.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        {cards.map(({ icon: Icon, title, body, tone }) => (
          <section key={title} className={`rounded-2xl border p-4 ${tone}`}>
            <Icon className="h-5 w-5 text-slate-100" aria-hidden="true" />
            <h2 className="mt-3 text-sm font-bold text-white">{title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-300">{body}</p>
          </section>
        ))}
      </div>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="flex items-center gap-2">
          <HeartHandshake className="h-5 w-5 text-red-300" aria-hidden="true" />
          <h2 className="text-sm font-bold text-white">Rencana pilot sekolah</h2>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          Uji coba berikutnya: satu sekolah dengan tim PMR dan guru pendamping,
          menggunakan skenario simulasi gempa, pengukuran waktu sampai kompresi
          pertama, dan evaluasi serah terima KOMPAK ke tim bantuan.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <h2 className="text-sm font-bold text-white">Sumber & atribusi</h2>
        <ul className="mt-2 space-y-1.5 text-sm text-slate-300">
          <li>• Gempa: BMKG Open Data (`autogempa.json`).</li>
          <li>• Peta: OpenStreetMap contributors.</li>
          <li>• P3K: prinsip PMI/Kemenkes, ditinjau PMR.</li>
          <li>• Obat: kutipan label kemasan; verifikasi dengan apoteker.</li>
        </ul>
      </section>

      <Disclaimer />
    </div>
  );
}