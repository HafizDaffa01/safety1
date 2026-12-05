"use client";

import Link from "next/link";
import { FlaskConical, ShieldPlus } from "lucide-react";
import { DemoBadge } from "@/components/shell/DemoBadge";
import { OfflineBadge } from "@/components/shell/OfflineBadge";
import { useDemoMode } from "@/components/shell/DemoProvider";

export function AppHeader() {
  const { isDemo, toggleDemo } = useDemoMode();

  return (
    <header className="sticky top-0 z-[1100] border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link
          href="/"
          aria-label="Safety1 — kembali ke awal"
          className="flex min-w-0 items-center gap-3 rounded-xl"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-300 ring-1 ring-red-400/30">
            <ShieldPlus className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-lg font-black tracking-tight text-white">Safety1</span>
            </div>
            <p className="hidden truncate text-[11px] font-medium text-slate-400 sm:block">
              P3K deterministik · AI sebagai pendukung
            </p>
          </div>
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          <OfflineBadge />
          <button
            type="button"
            onClick={toggleDemo}
            aria-pressed={isDemo}
            className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 py-2 text-[11px] font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 ${
              isDemo
                ? "border-amber-400/50 bg-amber-400/15 text-amber-100"
                : "border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-400/40 hover:text-amber-100"
            }`}
          >
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Mode demo</span>
            <span className="sm:hidden">Demo</span>
          </button>
        </div>
      </div>

      {isDemo && (
        <div className="border-t border-amber-400/15 bg-amber-400/5 px-4 py-2">
          <div className="mx-auto flex max-w-5xl items-center gap-2">
            <DemoBadge />
            <span className="text-xs text-amber-100/80">
              Data simulasi aktif — bukan gempa live.
            </span>
          </div>
        </div>
      )}
    </header>
  );
}