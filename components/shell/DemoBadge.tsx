import { FlaskConical } from "lucide-react";

export function DemoBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/10 px-2.5 py-1 text-[11px] font-bold tracking-wide text-amber-200">
      <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
      SIMULASI
    </span>
  );
}