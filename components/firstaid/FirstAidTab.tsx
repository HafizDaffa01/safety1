import { HeartPulse, ShieldAlert } from "lucide-react";
import { WoundGuide } from "@/components/ai/WoundGuide";
import { EmergencyCall } from "@/components/common/EmergencyCall";
import { AsntTriage } from "@/components/firstaid/AsntTriage";
import { KompakForm } from "@/components/firstaid/KompakForm";

export function FirstAidTab() {
  return (
    <div className="space-y-4">
      <header className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="flex items-center gap-2">
          <HeartPulse className="h-5 w-5 text-red-300" aria-hidden="true" />
          <h1 className="text-xl font-black tracking-tight text-white">P3K Darurat</h1>
        </div>
        <p className="mt-1 text-sm text-slate-400">
          Mulai dari respons korban. Jalur ini tidak menunggu AI atau jaringan.
        </p>
        <div className="mt-4">
          <EmergencyCall />
        </div>
      </header>

      <div className="flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-400/5 px-3 py-2 text-sm text-amber-100/85">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
        <p>
          Jika ragu, perlakukan sebagai darurat. Jangan beri makan/minum pada korban yang
          tidak sadar.
        </p>
      </div>

      <AsntTriage />
      <KompakForm />
      <WoundGuide />
    </div>
  );
}