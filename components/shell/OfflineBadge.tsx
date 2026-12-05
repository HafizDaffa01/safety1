"use client";

import { Wifi, WifiOff } from "lucide-react";
import { useOnlineStatus } from "@/lib/useOnlineStatus";

export function OfflineBadge() {
  const online = useOnlineStatus();

  if (online) {
    return (
      <span
        role="status"
        aria-live="polite"
        aria-label="Status koneksi: online"
        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-200"
      >
        <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Online</span>
      </span>
    );
  }

  return (
    <span
      role="status"
      aria-live="polite"
      aria-label="Status koneksi: offline, mode P3K aktif"
      className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/10 px-2.5 py-1 text-[11px] font-semibold text-amber-200"
    >
      <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
      <span className="hidden sm:inline">Offline — P3K aktif</span>
    </span>
  );
}