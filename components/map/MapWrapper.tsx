"use client";

import dynamic from "next/dynamic";
import type { MapViewProps } from "./map-types";

const DisasterMap = dynamic(() => import("./DisasterMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[420px] w-full items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/60 text-sm text-slate-400">
      Memuat peta telemetri BMKG…
    </div>
  ),
});

export function MapWrapper(props: MapViewProps) {
  return <DisasterMap {...props} />;
}