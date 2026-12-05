"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HeartPulse, Info, Map, Pill } from "lucide-react";
import { useDemoMode } from "@/components/shell/DemoProvider";

const TABS = [
  { href: "/peta", label: "Peta", icon: Map },
  { href: "/p3k", label: "P3K", icon: HeartPulse },
  { href: "/obat", label: "Obat", icon: Pill },
  { href: "/info", label: "Info", icon: Info },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const { isDemo } = useDemoMode();
  const suffix = isDemo ? "?demo=1" : "";

  // The landing page has its own in-page navigation cards.
  if (pathname === "/") return null;

  return (
    <nav
      className="app-nav fixed inset-x-0 bottom-0 z-[1000] border-t border-slate-800/90 bg-slate-950/95 shadow-[0_-12px_40px_rgba(2,6,23,0.55)] backdrop-blur-xl"
      aria-label="Navigasi utama"
    >
      <div className="mx-auto grid max-w-3xl grid-cols-4 gap-2 px-3 pt-2">
        {TABS.map(({ href, label, icon: Icon }) => {
          const selected = pathname === href;
          return (
            <Link
              key={href}
              href={`${href}${suffix}`}
              aria-current={selected ? "page" : undefined}
              className={`relative flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[13px] font-semibold transition-colors duration-200 ${
                selected
                  ? "bg-red-500/15 text-red-100"
                  : "text-slate-400 hover:bg-slate-900 hover:text-slate-100"
              }`}
            >
              <span
                className={`absolute top-0 h-0.5 w-8 rounded-full transition-colors ${
                  selected ? "bg-red-400" : "bg-transparent"
                }`}
                aria-hidden="true"
              />
              <Icon
                className={`h-[22px] w-[22px] transition-transform duration-200 ${
                  selected ? "scale-110" : ""
                }`}
                aria-hidden="true"
              />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}