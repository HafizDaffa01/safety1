"use client";

import Link from "next/link";
import { HeartPulse, Info, Map, Pill } from "lucide-react";
import { useDemoMode } from "@/components/shell/DemoProvider";

const links = [
  {
    href: "/peta",
    label: "Peta",
    description: "Gempa BMKG & radius bahaya",
    icon: Map,
  },
  {
    href: "/p3k",
    label: "P3K",
    description: "Triase, RJP, KOMPAK",
    icon: HeartPulse,
  },
  {
    href: "/obat",
    label: "Obat",
    description: "Cari obat dari gejala",
    icon: Pill,
  },
  {
    href: "/info",
    label: "Info",
    description: "Sumber & disclaimer",
    icon: Info,
  },
] as const;

export function LandingNav() {
  const { isDemo } = useDemoMode();
  const suffix = isDemo ? "?demo=1" : "";

  return (
    <nav
      aria-label="Pilih halaman Safety1"
      className="mt-10 grid w-full max-w-sm grid-cols-2 gap-3"
    >
      {links.map(({ href, label, description, icon: Icon }) => (
        <Link
          key={href}
          href={`${href}${suffix}`}
          className="flex min-h-24 flex-col items-start justify-center rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-left transition-colors duration-200 hover:border-red-400/40 hover:bg-slate-900"
        >
          <Icon className="h-5 w-5 text-red-300" aria-hidden="true" />
          <span className="mt-2 text-sm font-bold text-white">{label}</span>
          <span className="mt-0.5 text-[11px] leading-snug text-slate-400">
            {description}
          </span>
        </Link>
      ))}
    </nav>
  );
}